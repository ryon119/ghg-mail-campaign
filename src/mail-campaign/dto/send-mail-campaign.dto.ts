import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

/** Hard ceiling independent of MAX_RECIPIENTS_PER_REQUEST, to bound payload size. */
export const ABSOLUTE_RECIPIENT_CAP = 1000;

export class SendMailCampaignDto {
  @ApiProperty({
    description:
      'Authorization password. Must match the CAMPAIGN_API_PASSWORD environment variable. The configured value is never logged or returned.',
    example: 'YOUR_CAMPAIGN_API_PASSWORD',
    minLength: 1,
    maxLength: 256,
  })
  @IsString()
  @IsNotEmpty({ message: 'password is required.' })
  @MaxLength(256)
  password!: string;

  @ApiProperty({
    description:
      'Recipient email addresses. Blank entries are rejected, duplicates are removed, and the unique list cannot exceed MAX_RECIPIENTS_PER_REQUEST (absolute cap 1000).',
    example: ['recipient1@example.com', 'recipient2@example.com', 'recipient3@example.com'],
    type: [String],
    minItems: 1,
    maxItems: ABSOLUTE_RECIPIENT_CAP,
  })
  @Transform(({ value }: { value: unknown }) => {
    if (!Array.isArray(value)) {
      return value;
    }
    return value.map((entry: unknown) => (typeof entry === 'string' ? entry.trim() : entry));
  })
  @IsArray({ message: 'emailAddresses must be an array of email addresses.' })
  @ArrayNotEmpty({ message: 'emailAddresses must contain at least one email address.' })
  @ArrayMaxSize(ABSOLUTE_RECIPIENT_CAP, {
    message: `emailAddresses exceeds the absolute limit of ${ABSOLUTE_RECIPIENT_CAP} entries.`,
  })
  @IsString({ each: true, message: 'Each emailAddresses entry must be a string.' })
  @MaxLength(320, {
    each: true,
    message: 'Each email address must be at most 320 characters.',
  })
  @IsEmail({}, { each: true, message: 'Each emailAddresses entry must be a valid email address.' })
  emailAddresses!: string[];
}
