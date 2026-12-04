import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { API_MESSAGES } from './common/messages/api-messages';
import configuration from './config/configuration';
import { validateEnv } from './config/env.validation';
import { HealthCheckModule } from './health-check/health-check.module';
import { MailCampaignModule } from './mail-campaign/mail-campaign.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [configuration],
      validate: validateEnv,
    }),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        errorMessage: API_MESSAGES.tooManyRequests,
        throttlers: [
          {
            name: 'default',
            ttl: configService.getOrThrow<number>('throttle.ttl'),
            limit: configService.getOrThrow<number>('throttle.limit'),
          },
          {
            name: 'mail',
            ttl: configService.getOrThrow<number>('throttle.mailTtl'),
            limit: configService.getOrThrow<number>('throttle.mailLimit'),
          },
        ],
      }),
    }),
    HealthCheckModule,
    MailCampaignModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
