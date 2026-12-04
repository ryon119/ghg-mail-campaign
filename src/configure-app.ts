import { INestApplication, Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded } from 'express';
import helmet from 'helmet';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { validationExceptionFactory } from './common/validation/validation-exception';

export const SWAGGER_PATH = 'api-docs';
export const JSON_BODY_LIMIT = '64kb';

const SWAGGER_DESCRIPTION = [
  'API for sending GH Generation email campaigns through Gmail SMTP.',
  'POST /mail-campaign requires the shared password in the JSON body. The password is compared with CAMPAIGN_API_PASSWORD and is never returned.',
  'Recipient counts report SMTP acceptance only. They do not confirm that a message reached an inbox.',
].join(' ');

export function configureApp(app: INestApplication): void {
  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
        },
      },
      crossOriginEmbedderPolicy: false,
    }),
  );
  app.use(json({ limit: JSON_BODY_LIMIT }));
  app.use(urlencoded({ extended: false, limit: JSON_BODY_LIMIT }));

  if (configService.get<boolean>('trustProxy') === true) {
    app.getHttpAdapter().getInstance().set('trust proxy', 1);
  }

  const origins = configService.get<string[]>('cors.origins') ?? [];
  if (origins.length > 0) {
    app.enableCors({
      origin: origins.includes('*') ? true : origins,
      methods: ['GET', 'HEAD', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Accept'],
      maxAge: 600,
    });
  }

  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
      exceptionFactory: validationExceptionFactory,
    }),
  );

  const documentConfig = new DocumentBuilder()
    .setTitle('GHG Mail Campaign API')
    .setDescription(SWAGGER_DESCRIPTION)
    .setVersion('1.0.0')
    .setContact('GH Generation', 'https://ghgeneration.com', 'info@ghgeneration.com')
    .addTag('Health', 'Process health. Does not probe SMTP.')
    .addTag('Mail Campaign', 'Password-protected campaign delivery.')
    .build();

  const document = SwaggerModule.createDocument(app, documentConfig);
  SwaggerModule.setup(SWAGGER_PATH, app, document, {
    customSiteTitle: 'GHG Mail Campaign API',
    swaggerOptions: {
      persistAuthorization: false,
      docExpansion: 'list',
      defaultModelsExpandDepth: 2,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  app.enableShutdownHooks();
  logger.log(`Swagger UI configured at /${SWAGGER_PATH}`);
}
