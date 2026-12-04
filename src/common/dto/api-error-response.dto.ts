import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApiErrorResponseDto {
  @ApiProperty({ example: 'error' })
  status!: 'error';

  @ApiProperty({
    example: 'Invalid authorization password.',
    description: 'A safe message for API consumers. Internal SMTP details are omitted.',
  })
  message!: string;

  @ApiProperty({ example: '2026-12-04T12:00:00.000Z' })
  timestamp!: string;

  @ApiPropertyOptional({
    type: [String],
    example: ['Each emailAddresses entry must be a valid email address.'],
    description: 'Present when request validation fails. Submitted values are not echoed.',
  })
  errors?: string[];

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: false,
    example: { totalRecipients: 3, successful: 0, failed: 3 },
    description:
      'Present when the campaign ran and every recipient was rejected by the mail server.',
  })
  data?: {
    totalRecipients: number;
    successful: number;
    failed: number;
  };
}
