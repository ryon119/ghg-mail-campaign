import { Injectable } from '@nestjs/common';
import { API_MESSAGES } from '../common/messages/api-messages';
import { HealthCheckResponseDto } from './dto/health-check-response.dto';

@Injectable()
export class HealthCheckService {
  /**
   * Reports that this process is up. SMTP is intentionally not probed here,
   * so a mail-server outage does not fail the process health check.
   */
  getStatus(): HealthCheckResponseDto {
    return {
      status: 'success',
      message: API_MESSAGES.health,
      timestamp: new Date().toISOString(),
    };
  }
}
