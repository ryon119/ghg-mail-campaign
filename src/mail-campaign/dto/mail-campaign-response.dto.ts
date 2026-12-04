import { ApiProperty } from '@nestjs/swagger';

export class MailCampaignResultDto {
  @ApiProperty({
    example: 3,
    description: 'Unique recipients after trimming and duplicate email removal.',
  })
  totalRecipients!: number;

  @ApiProperty({
    example: 3,
    description:
      'Messages the SMTP server accepted for delivery. This does not confirm that a message reached the recipient inbox.',
  })
  successful!: number;

  @ApiProperty({
    example: 0,
    description:
      'Messages the SMTP server did not accept. If the connection fails mid-batch, recipients that were not attempted are included here.',
  })
  failed!: number;
}

export class MailCampaignResponseDto {
  @ApiProperty({
    enum: ['success', 'partial'],
    example: 'success',
    description: '`partial` means at least one message was accepted and at least one was not.',
  })
  status!: 'success' | 'partial';

  @ApiProperty({ example: 'Mail campaign processing completed.' })
  message!: string;

  @ApiProperty({ type: MailCampaignResultDto })
  data!: MailCampaignResultDto;
}
