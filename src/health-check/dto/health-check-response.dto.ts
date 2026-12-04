import { ApiProperty } from '@nestjs/swagger';

export class HealthCheckResponseDto {
  @ApiProperty({ example: 'success' })
  status!: 'success';

  @ApiProperty({ example: 'GHG Mail Campaign API is running.' })
  message!: string;

  @ApiProperty({
    example: '2026-12-04T12:00:00.000Z',
    description: 'UTC timestamp of the health response.',
  })
  timestamp!: string;
}
