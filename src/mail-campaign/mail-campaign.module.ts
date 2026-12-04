import { Module } from '@nestjs/common';
import { MailCampaignController } from './mail-campaign.controller';
import { MailCampaignService } from './mail-campaign.service';
import { NodemailerFactory } from './nodemailer.factory';

@Module({
  controllers: [MailCampaignController],
  providers: [MailCampaignService, NodemailerFactory],
})
export class MailCampaignModule {}
