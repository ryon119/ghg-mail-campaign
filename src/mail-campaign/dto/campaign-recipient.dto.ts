import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

const NAME_MAX_LENGTH = 80;
const EMAIL_MAX_LENGTH = 320;

export class CampaignRecipientDto {
  @ApiProperty({
    description:
      'Given name inserted into the greeting. Leading and trailing whitespace is removed.',
    example: 'Ryon',
    maxLength: NAME_MAX_LENGTH,
  })
  @Transform(({ value }: { value: unknown }) => cleanName(value))
  @IsString({ message: 'firstname must be a string.' })
  @IsNotEmpty({ message: 'firstname is required.' })
  @MaxLength(NAME_MAX_LENGTH, {
    message: `firstname must be at most ${NAME_MAX_LENGTH} characters.`,
  })
  firstname!: string;

  @ApiProperty({
    description: 'Family name. Required on each recipient. The greeting uses firstname.',
    example: 'Carter',
    maxLength: NAME_MAX_LENGTH,
  })
  @Transform(({ value }: { value: unknown }) => cleanName(value))
  @IsString({ message: 'lastname must be a string.' })
  @IsNotEmpty({ message: 'lastname is required.' })
  @MaxLength(NAME_MAX_LENGTH, {
    message: `lastname must be at most ${NAME_MAX_LENGTH} characters.`,
  })
  lastname!: string;

  @ApiProperty({
    description: "Mailbox that receives this recipient's own copy of the campaign.",
    example: 'ryoncarter119@outlook.com',
    format: 'email',
    maxLength: EMAIL_MAX_LENGTH,
  })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'email must be a string.' })
  @IsNotEmpty({ message: 'email is required.' })
  @MaxLength(EMAIL_MAX_LENGTH, {
    message: `email must be at most ${EMAIL_MAX_LENGTH} characters.`,
  })
  @IsEmail({}, { message: 'email must be a valid email address.' })
  email!: string;
}

function cleanName(value: unknown): unknown {
  if (typeof value !== 'string') {
    return value;
  }
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\{\{firstname\}\}/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}
