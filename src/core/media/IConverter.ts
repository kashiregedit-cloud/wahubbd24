import { NotImplementedByEngineError } from '../exceptions';

export interface IMediaConverter {
  voice(content: Buffer): Promise<Buffer>;
  video(content: Buffer): Promise<Buffer>;
}

export class CoreMediaConverter implements IMediaConverter {
  video(content: Buffer): Promise<Buffer> {
    throw new NotImplementedByEngineError('Media conversion not available in Core');
  }

  voice(content: Buffer): Promise<Buffer> {
    throw new NotImplementedByEngineError('Media conversion not available in Core');
  }
}
