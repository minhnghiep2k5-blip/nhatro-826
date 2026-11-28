import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import * as path from 'node:path';
import { AppModule } from './app.module';
import { AppValidationPipe } from './shared/pipes/validation.pipe';
import { HttpExceptionFilter } from './shared/filters/http-exception.filter';
import { LoggingInterceptor } from './shared/interceptors/logging.interceptor';
import { TransformInterceptor } from './shared/interceptors/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cookieParser());
  app.use(
    '/uploads',
    express.static(
      path.resolve(config.get<string>('storage.publicDir', './uploads/public')),
    ),
  );
  app.enableCors({
    origin: config
      .get<string>('app.corsOrigin', 'http://localhost:5173')
      .split(',')
      .map((s) => s.trim()),
    credentials: true,
  });

  app.setGlobalPrefix(config.get<string>('app.apiPrefix', 'api/v1'));

  app.useGlobalPipes(new AppValidationPipe());
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    new TransformInterceptor(),
  );

  if (config.get<string>('app.nodeEnv') !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Nhà trọ 826 API')
      .setDescription(
        'Hệ thống quản lý & tư vấn thuê phòng trọ tích hợp Chatbot AI',
      )
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const doc = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, doc);
  }

  const port = config.get<number>('app.port', 3000);
  await app.listen(port);
}

void bootstrap();
