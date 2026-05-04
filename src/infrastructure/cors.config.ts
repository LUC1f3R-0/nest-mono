import { ConfigService } from '@nestjs/config';
import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

const getCorsOptions = (configService: ConfigService): CorsOptions => {
  return {
    origin: configService.get<string[]>('app.corsOrigins') ?? [],
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
  };
};

export default getCorsOptions;
