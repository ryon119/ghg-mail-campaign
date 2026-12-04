import { plainToInstance, Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  validateSync,
  ValidationError,
} from 'class-validator';

/**
 * Startup check for required configuration. Constraint text never includes
 * secret values; class-validator reports the property name and the rule.
 */
export class EnvironmentVariables {
  @IsOptional()
  @IsIn(['development', 'production', 'test'])
  NODE_ENV: string = 'development';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  @IsNotEmpty()
  SMTP_HOST!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  SMTP_PORT!: number;

  @Transform(({ value }) => {
    if (value === true || value === 'true') {
      return true;
    }
    if (value === false || value === 'false') {
      return false;
    }
    return value;
  })
  @IsBoolean()
  SMTP_SECURE!: boolean;

  @IsString()
  @IsNotEmpty()
  SMTP_USER!: string;

  @IsString()
  @IsNotEmpty()
  SMTP_PASSWORD!: string;

  @IsEmail()
  SMTP_FROM!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(12)
  CAMPAIGN_API_PASSWORD!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  MAX_RECIPIENTS_PER_REQUEST: number = 50;

  @IsOptional()
  @IsString()
  CORS_ORIGINS?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1000)
  THROTTLE_TTL: number = 60_000;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  THROTTLE_LIMIT: number = 60;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1000)
  MAIL_THROTTLE_TTL: number = 60_000;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  MAIL_THROTTLE_LIMIT: number = 5;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === '') {
      return false;
    }
    if (value === true || value === 'true') {
      return true;
    }
    if (value === false || value === 'false') {
      return false;
    }
    return value;
  })
  @IsBoolean()
  TRUST_PROXY: boolean = false;
}

export function validateEnv(config: Record<string, unknown>): Record<string, unknown> {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: false,
  });
  const errors = validateSync(validated, {
    skipMissingProperties: false,
    forbidUnknownValues: false,
  });

  if (errors.length > 0) {
    throw new Error(`Environment validation failed: ${formatValidationErrors(errors)}`);
  }

  const nodeEnv = typeof config.NODE_ENV === 'string' ? config.NODE_ENV : 'development';
  const origins =
    typeof config.CORS_ORIGINS === 'string'
      ? config.CORS_ORIGINS.split(',').map((origin) => origin.trim())
      : [];
  if (nodeEnv === 'production' && origins.includes('*')) {
    throw new Error(
      'Environment validation failed: CORS_ORIGINS=* is not allowed when NODE_ENV=production.',
    );
  }

  return config;
}

function formatValidationErrors(errors: ValidationError[]): string {
  return collectMessages(errors).join('; ');
}

function collectMessages(errors: ValidationError[]): string[] {
  const messages: string[] = [];
  for (const error of errors) {
    if (error.constraints) {
      messages.push(...Object.values(error.constraints));
    }
    if (error.children && error.children.length > 0) {
      messages.push(...collectMessages(error.children));
    }
  }
  return messages;
}
