import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Query,
  UsePipes,
  ValidationPipe,
  HttpException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { WAHAValidationPipe } from '@waha/nestjs/pipes/WAHAValidationPipe';
import {
  GetChatMessagesFilter,
  ReadChatMessagesQuery,
  transformAck,
} from '@waha/structures/chats.dto';
import { SendButtonsRequest } from '@waha/structures/chatting.buttons.dto';
import { SendListRequest } from '@waha/structures/chatting.list.dto';

import { SessionManager } from '../core/abc/manager.abc';
import {
  ChatRequest,
  CheckNumberStatusQuery,
  GetMessageQuery,
  MessageButtonReply,
  MessageContactVcardRequest,
  MessageFileRequest,
  MessageForwardRequest,
  MessageImageRequest,
  MessageLinkCustomPreviewRequest,
  MessageLinkPreviewRequest,
  MessageLocationRequest,
  MessagePollRequest,
  MessagePollVoteRequest,
  MessageReactionRequest,
  MessageReplyRequest,
  MessageStarRequest,
  MessageTextQuery,
  MessageTextRequest,
  MessageVideoRequest,
  MessageVoiceRequest,
  SendSeenRequest,
  WANumberExistResult,
} from '../structures/chatting.dto';
import { WAMessage } from '../structures/responses.dto';
import {
  mentionsAll,
  validateRequestMentions,
} from '@waha/core/utils/mentions.all';

@ApiSecurity('api_key')
@Controller('api')
@ApiTags('📤 Chatting')
export class ChattingController {
  constructor(private manager: SessionManager) {}

  @Post('/sendText')
  @ApiOperation({ summary: 'Send a text message' })
  async sendText(@Body() request: MessageTextRequest): Promise<WAMessage> {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      if (mentionsAll(request)) {
        validateRequestMentions(request);
        request.mentions = await whatsapp.resolveMentionsAll(request.chatId);
      }
      return await whatsapp.sendText(request);
    } catch (error) {
      this.handleError(
        error,
        { session: request.session, chatId: request.chatId },
        'Failed to send text message',
      );
    }
  }

  @Post('/sendImage')
  @ApiOperation({
    summary: 'Send an image',
    description:
      'Either from an URL or base64 data - look at the request schemas for details.',
  })
  async sendImage(@Body() request: MessageImageRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      if (mentionsAll(request)) {
        validateRequestMentions(request);
        request.mentions = await whatsapp.resolveMentionsAll(request.chatId);
      }
      return whatsapp.sendImage(request);
    } catch (error) {
      this.handleError(
        error,
        { session: request.session, chatId: request.chatId },
        'Failed to send image',
      );
    }
  }

  @Post('/sendFile')
  @ApiOperation({
    summary: 'Send a file',
    description:
      'Either from an URL or base64 data - look at the request schemas for details.',
  })
  async sendFile(@Body() request: MessageFileRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      if (mentionsAll(request)) {
        validateRequestMentions(request);
        request.mentions = await whatsapp.resolveMentionsAll(request.chatId);
      }
      return whatsapp.sendFile(request);
    } catch (error) {
      this.handleError(
        error,
        { session: request.session, chatId: request.chatId },
        'Failed to send file',
      );
    }
  }

  @Post('/sendVoice')
  @ApiOperation({
    summary: 'Send an voice message',
    description:
      'Either from an URL or base64 data - look at the request schemas for details.',
  })
  async sendVoice(@Body() request: MessageVoiceRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      return whatsapp.sendVoice(request);
    } catch (error) {
      this.handleError(
        error,
        { session: request.session, chatId: request.chatId },
        'Failed to send voice message',
      );
    }
  }

  @Post('/sendVideo')
  @ApiOperation({
    summary: 'Send a video',
    description:
      'Either from an URL or base64 data - look at the request schemas for details.',
  })
  async sendVideo(@Body() request: MessageVideoRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      if (mentionsAll(request)) {
        validateRequestMentions(request);
        request.mentions = await whatsapp.resolveMentionsAll(request.chatId);
      }
      return whatsapp.sendVideo(request);
    } catch (error) {
      this.handleError(
        error,
        { session: request.session, chatId: request.chatId },
        'Failed to send video',
      );
    }
  }

  @Post('/send/link-custom-preview')
  @ApiOperation({
    summary: 'Send a text message with a CUSTOM link preview.',
    description:
      'You can use regular /api/sendText if you wanna send auto-generated link preview.',
  })
  @UsePipes(new WAHAValidationPipe())
  async sendLinkCustomPreview(
    @Body() request: MessageLinkCustomPreviewRequest,
  ): Promise<any> {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      if (!request.text.includes(request.preview.url)) {
        throw new Error(
          '"text" must include the URL provided in the "preview.url"',
        );
      }
      return whatsapp.sendLinkCustomPreview(request);
    } catch (error) {
      this.handleError(
        error,
        {
          session: request.session,
          chatId: request.chatId,
          url: request.preview?.url,
        },
        'Failed to send link with custom preview',
      );
    }
  }

  @Post('/sendButtons')
  @ApiOperation({
    summary: 'Send buttons message (interactive)',
    description: 'Send Buttons',
    deprecated: true,
  })
  @UsePipes(new WAHAValidationPipe())
  async sendButtons(@Body() request: SendButtonsRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      return whatsapp.sendButtons(request);
    } catch (error) {
      this.handleError(
        error,
        { session: request.session, chatId: request.chatId },
        'Failed to send buttons message',
      );
    }
  }

  @Post('/sendList')
  @ApiOperation({
    summary: 'Send a list message (interactive)',
    description: 'Send a List message with sections and rows',
  })
  @UsePipes(new WAHAValidationPipe())
  async sendList(@Body() request: SendListRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      return whatsapp.sendList(request);
    } catch (error) {
      this.handleError(
        error,
        { session: request.session, chatId: request.chatId },
        'Failed to send list message',
      );
    }
  }

  @Post('/forwardMessage')
  async forwardMessage(
    @Body() request: MessageForwardRequest,
  ): Promise<WAMessage> {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      return await whatsapp.forwardMessage(request);
    } catch (error) {
      this.handleError(
        error,
        {
          session: request.session,
          chatId: request.chatId,
          messageId: request.messageId,
        },
        'Failed to forward message',
      );
    }
  }

  @Post('/sendSeen')
  async sendSeen(@Body() chat: SendSeenRequest) {
    try {
      const hasMessageId =
        chat.messageIds?.length > 0 || Boolean(chat.messageId);
      if (!hasMessageId) {
        const whatsapp = await this.manager.getWorkingSession(chat.session);
        const query: ReadChatMessagesQuery = {
          messages: null,
          days: 7,
        };
        return whatsapp.readChatMessages(chat.chatId, query);
      }
      const whatsapp = await this.manager.getWorkingSession(chat.session);
      return whatsapp.sendSeen(chat);
    } catch (error) {
      this.handleError(
        error,
        {
          session: chat.session,
          chatId: chat.chatId,
          messageId: chat.messageId,
          messageIds: chat.messageIds,
        },
        'Failed to send seen',
      );
    }
  }

  @Post('/startTyping')
  async startTyping(@Body() chat: ChatRequest) {
    // It's infinitive action
    try {
      const whatsapp = await this.manager.getWorkingSession(chat.session);
      await whatsapp.startTyping(chat);
      return { result: true };
    } catch (error) {
      this.handleError(
        error,
        { session: chat.session, chatId: chat.chatId },
        'Failed to start typing',
      );
    }
  }

  @Post('/stopTyping')
  async stopTyping(@Body() chat: ChatRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(chat.session);
      await whatsapp.stopTyping(chat);
      return { result: true };
    } catch (error) {
      this.handleError(
        error,
        { session: chat.session, chatId: chat.chatId },
        'Failed to stop typing',
      );
    }
  }

  @Put('/reaction')
  @ApiOperation({ summary: 'React to a message with an emoji' })
  async setReaction(@Body() request: MessageReactionRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      return whatsapp.setReaction(request);
    } catch (error) {
      this.handleError(
        error,
        {
          session: request.session,
          messageId: request.messageId,
        },
        'Failed to set reaction',
      );
    }
  }

  @Put('/star')
  @ApiOperation({ summary: 'Star or unstar a message' })
  async setStar(@Body() request: MessageStarRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      await whatsapp.setStar(request);
      return;
    } catch (error) {
      this.handleError(
        error,
        {
          session: request.session,
          chatId: request.chatId,
          messageId: request.messageId,
        },
        'Failed to set star',
      );
    }
  }

  @Post('/sendPoll')
  @ApiOperation({
    summary: 'Send a poll with options',
    description: 'You can use it as buttons or list replacement',
  })
  async sendPoll(@Body() request: MessagePollRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      return whatsapp.sendPoll(request);
    } catch (error) {
      this.handleError(
        error,
        { session: request.session, chatId: request.chatId },
        'Failed to send poll',
      );
    }
  }

  @Post('/sendPollVote')
  @ApiOperation({
    summary: 'Vote on a poll',
    description: 'Cast vote(s) on an existing poll message',
  })
  @UsePipes(new WAHAValidationPipe())
  async sendPollVote(@Body() request: MessagePollVoteRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      return whatsapp.sendPollVote(request);
    } catch (error) {
      this.handleError(
        error,
        {
          session: request.session,
          chatId: request.chatId,
          pollMessageId: request.pollMessageId,
          pollServerId: request.pollServerId,
        },
        'Failed to send poll vote',
      );
    }
  }

  @Post('/sendLocation')
  async sendLocation(@Body() request: MessageLocationRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      return whatsapp.sendLocation(request);
    } catch (error) {
      this.handleError(
        error,
        { session: request.session, chatId: request.chatId },
        'Failed to send location',
      );
    }
  }

  @Post('/sendContactVcard')
  async sendContactVcard(@Body() request: MessageContactVcardRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      return whatsapp.sendContactVCard(request);
    } catch (error) {
      this.handleError(
        error,
        { session: request.session, chatId: request.chatId },
        'Failed to send contact vcard',
      );
    }
  }

  @Post('/send/buttons/reply')
  @ApiOperation({
    summary: 'Reply on a button message',
  })
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async sendButtonsReply(@Body() request: MessageButtonReply) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      return whatsapp.sendButtonsReply(request);
    } catch (error) {
      this.handleError(
        error,
        {
          session: request.session,
          chatId: request.chatId,
          replyTo: request.replyTo,
          selectedButtonID: request.selectedButtonID,
        },
        'Failed to send buttons reply',
      );
    }
  }

  @Get('/sendText')
  @ApiOperation({ summary: 'Send a text message', deprecated: true })
  async sendTextGet(@Query() query: MessageTextQuery) {
    try {
      const whatsapp = await this.manager.getWorkingSession(query.session);
      const msg = new MessageTextRequest();
      msg.chatId = query.phone;
      msg.text = query.text;
      return whatsapp.sendText(msg);
    } catch (error) {
      this.handleError(
        error,
        { session: query.session, chatId: query.phone },
        'Failed to send text message (deprecated GET)',
      );
    }
  }

  @Get('/messages')
  @ApiOperation({
    summary: 'Get messages in a chat',
    description: 'DEPRECATED. Use "GET /api/chats/{id}/messages" instead',
    deprecated: true,
  })
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getMessages(
    @Query() query: GetMessageQuery,
    @Query() filter: GetChatMessagesFilter,
  ) {
    try {
      filter = transformAck(filter);
      const whatsapp = await this.manager.getWorkingSession(query.session);
      return whatsapp.getChatMessages(query.chatId, query, filter);
    } catch (error) {
      this.handleError(
        error,
        { session: query.session, chatId: query.chatId },
        'Failed to get messages',
      );
    }
  }

  @Get('/checkNumberStatus')
  @ApiOperation({
    summary: 'Check number status',
    description: 'DEPRECATED. Use "POST /contacts/check-exists" instead',
    deprecated: true,
  })
  async DEPRECATED_checkNumberStatus(
    @Query() request: CheckNumberStatusQuery,
  ): Promise<WANumberExistResult> {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      return whatsapp.checkNumberStatus(request);
    } catch (error) {
      this.handleError(
        error,
        { session: request.session, phone: request.phone },
        'Failed to check number status',
      );
    }
  }

  @Post('/reply')
  @ApiOperation({
    summary:
      'DEPRECATED - you can set "reply_to" field when sending text, image, etc',
    deprecated: true,
  })
  async reply(@Body() request: MessageReplyRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      return whatsapp.reply(request);
    } catch (error) {
      this.handleError(
        error,
        {
          session: request.session,
          chatId: request.chatId,
        },
        'Failed to reply to message',
      );
    }
  }

  @Post('/sendLinkPreview')
  @ApiOperation({ deprecated: true })
  async sendLinkPreview_DEPRECATED(@Body() request: MessageLinkPreviewRequest) {
    try {
      const whatsapp = await this.manager.getWorkingSession(request.session);
      return whatsapp.sendLinkPreview(request);
    } catch (error) {
      this.handleError(
        error,
        { session: request.session, chatId: request.chatId },
        'Failed to send link preview',
      );
    }
  }

  private handleError(
    error: unknown,
    context: Record<string, unknown>,
    message: string,
  ): never {
    if (error instanceof HttpException) {
      throw error;
    }
    throw new UnprocessableEntityException({
      error: message,
      details: `${error}`,
      ...context,
    });
  }
}
