import { HttpStatus, ValidationError, ValidationPipe } from '@nestjs/common';
import { ERROR_CODES } from '../constants/error-codes';
import { AppException } from '../exceptions/app.exception';

function formatErrors(errors: ValidationError[]): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  for (const err of errors) {
    if (err.constraints) {
      details[err.property] = Object.values(err.constraints);
    }
    if (err.children && err.children.length > 0) {
      const nested = formatErrors(err.children);
      for (const [key, messages] of Object.entries(nested)) {
        details[`${err.property}.${key}`] = messages;
      }
    }
  }
  return details;
}

export class AppValidationPipe extends ValidationPipe {
  constructor() {
    super({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      exceptionFactory: (errors: ValidationError[]) => {
        const details = formatErrors(errors);
        return new AppException(
          ERROR_CODES.SYS_002,
          HttpStatus.BAD_REQUEST,
          'Dữ liệu đầu vào không hợp lệ',
          details,
        );
      },
    });
  }
}
