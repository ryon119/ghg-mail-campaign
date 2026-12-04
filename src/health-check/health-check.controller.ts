import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { HealthCheckResponseDto } from './dto/health-check-response.dto';
import { HealthCheckService } from './health-check.service';

@ApiTags('Health')
@SkipThrottle({ mail: true })
@Controller('health-check')
export class HealthCheckController {
  constructor(private readonly healthCheckService: HealthCheckService) {}

  @Get()
  @ApiOperation({
    operationId: 'getHealth',
    summary: 'Check that the API process is running.',
    description:
      'Returns HTTP 200 when the application process is healthy. This check does not open an SMTP connection.',
  })
  @ApiOkResponse({ type: HealthCheckResponseDto })
  getHealth(): HealthCheckResponseDto {
    return this.healthCheckService.getStatus();
  }
}
