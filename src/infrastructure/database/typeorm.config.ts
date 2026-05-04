import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export function getTypeOrmConfig(
  configService: ConfigService,
): TypeOrmModuleOptions {
  const sslEnabled = configService.get<boolean>('database.ssl') ?? false;

  return {
    type: 'postgres',
    host: configService.get<string>('database.host'),
    port: configService.get<number>('database.port'),
    username: configService.get<string>('database.username'),
    password: configService.get<string>('database.password'),
    database: configService.get<string>('database.name'),
    ssl: sslEnabled ? { rejectUnauthorized: false } : false,
    logging: configService.get<boolean>('database.logging') ?? false,

    autoLoadEntities: true,
    synchronize: false,

    retryAttempts: 0,
    retryDelay: 0,
  };
}
