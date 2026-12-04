import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadGatewayResponse,
  ApiBadRequestResponse,
  ApiBody,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { ApiErrorResponseDto } from '../common/dto/api-error-response.dto';
import { MailCampaignResponseDto } from './dto/mail-campaign-response.dto';
import { SendMailCampaignDto } from './dto/send-mail-campaign.dto';
import { MailCampaignService } from './mail-campaign.service';

const MAIL_CAMPAIGN_DESCRIPTION = [
  "Sends the Foodorq campaign as a separate message to each recipient. The greeting uses that recipient's firstname. Addresses are not shared in To, Cc, or Bcc.",
  'emailAddresses is a non-empty array of objects with firstname, lastname, and email. Values are trimmed. Email addresses are compared case-insensitively and de-duplicated, keeping the first object for each address.',
  'The unique list must contain at least one recipient and cannot exceed MAX_RECIPIENTS_PER_REQUEST.',
  'A failure for one recipient does not cancel the remaining sends. SMTP authentication failures and connection failures stop the batch.',
  'successful is the number of messages the SMTP server accepted. Acceptance does not confirm inbox delivery.',
].join(' ');

@ApiTags('Mail Campaign')
@SkipThrottle({ default: true })
@Controller('mail-campaign')
export class MailCampaignController {
  constructor(private readonly mailCampaignService: MailCampaignService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    operationId: 'sendMailCampaign',
    summary: 'Send the campaign to one or more recipients.',
    description: MAIL_CAMPAIGN_DESCRIPTION,
  })
  @ApiBody({ type: SendMailCampaignDto })
  @ApiOkResponse({
    description:
      'The batch finished. status is success when every unique recipient was accepted by SMTP, and partial when at least one was accepted and at least one was not.',
    type: MailCampaignResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      'The body is invalid, a recipient field is missing, the list is empty, or the unique recipient count exceeds MAX_RECIPIENTS_PER_REQUEST.',
    type: ApiErrorResponseDto,
  })
  @ApiTooManyRequestsResponse({
    description: 'The caller exceeded the mail-campaign rate limit.',
    type: ApiErrorResponseDto,
  })
  @ApiBadGatewayResponse({
    description:
      'SMTP rejected the configured credentials, or the server accepted none of the messages.',
    type: ApiErrorResponseDto,
  })
  @ApiServiceUnavailableResponse({
    description: 'The SMTP server could not be reached.',
    type: ApiErrorResponseDto,
  })
  @ApiInternalServerErrorResponse({
    description: 'An unexpected error occurred. No internal details are returned.',
    type: ApiErrorResponseDto,
  })
  send(@Body() dto: SendMailCampaignDto): Promise<MailCampaignResponseDto> {
    return this.mailCampaignService.sendCampaign(dto);
  }
}
