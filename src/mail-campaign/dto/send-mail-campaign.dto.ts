import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayNotEmpty, IsArray, ValidateNested } from 'class-validator';
import { CampaignRecipientDto } from './campaign-recipient.dto';

/** Hard ceiling independent of MAX_RECIPIENTS_PER_REQUEST, to bound payload size. */
export const ABSOLUTE_RECIPIENT_CAP = 1000;

export class SendMailCampaignDto {
  @ApiProperty({
    description:
      'Recipients. Each person receives a separate message personalized with firstname. Addresses are trimmed, compared case-insensitively, and de-duplicated. The unique list cannot exceed MAX_RECIPIENTS_PER_REQUEST (absolute cap 1000).',
    type: [CampaignRecipientDto],
    minItems: 1,
    maxItems: ABSOLUTE_RECIPIENT_CAP,
    example: [
      { firstname: 'John', lastname: 'Smith', email: 'john@example.com' },
      { firstname: 'Jane', lastname: 'Doe', email: 'jane@example.com' },
    ],
  })
  @IsArray({ message: 'emailAddresses must be an array of recipients.' })
  @ArrayNotEmpty({ message: 'emailAddresses must contain at least one recipient.' })
  @ArrayMaxSize(ABSOLUTE_RECIPIENT_CAP, {
    message: `emailAddresses exceeds the absolute limit of ${ABSOLUTE_RECIPIENT_CAP} entries.`,
  })
  @ValidateNested({ each: true, message: 'Each emailAddresses entry must be a recipient object.' })
  @Type(() => CampaignRecipientDto)
  emailAddresses!: CampaignRecipientDto[];
}
