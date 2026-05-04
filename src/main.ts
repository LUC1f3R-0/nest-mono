import { NestFactory, Reflector } from '@nestjs/core';
import {
  HttpCacheInterceptor,
  LoggingInterceptor,
  SerializationInterceptor,
  TimeoutInterceptor,
  TransformResponseInterceptor,
} from './common/interceptors';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import getCorsOptions from './infrastructure/cors.config';

const DEFAULT_REQUEST_TIMEOUT_MS = 30_000;

async function bootstrap() {
  const logger = new Logger('bootstrap');
  try {
    const app = await NestFactory.create(AppModule);
    const configService = app.get(ConfigService);

    app.enableCors(getCorsOptions(configService));
    app.setGlobalPrefix('api');

    const reflector = app.get(Reflector);
    app.useGlobalInterceptors(
      new LoggingInterceptor(),
      new TimeoutInterceptor(DEFAULT_REQUEST_TIMEOUT_MS),
      app.get(HttpCacheInterceptor),
      new TransformResponseInterceptor(),
      new SerializationInterceptor(reflector),
    );

    const port = configService.get<number>('app.port');

    await app.listen(port ?? 3000, '0.0.0.0');
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown startup error';

    Logger.error('server: false');
    logger.error(message);

    process.exit(1);
  }
}
bootstrap();
