import { Injectable } from '@nestjs/common';
import { HealthCheckResult } from '@nestjs/terminus';

import { WAHAHealthCheckService } from '../abc/WAHAHealthCheckService';
import { AvailableInPlusVersion } from '../exceptions';

@Injectable()
export class WAHAHealthCheckServiceCore extends WAHAHealthCheckService {
  async check(): Promise<HealthCheckResult> {
    return {
      status: 'ok',
      info: {
        'waha-core': {
          status: 'up',
        },
      },
      error: {},
      details: {
        'waha-core': {
          status: 'up',
        },
      },
    };
  }
}
