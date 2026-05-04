import { Module } from '@nestjs/common';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';

import appConfig from './config/app.config';
import smtpCofig from './config/sptp.config';
import dbaseConfig from './config/database.config';
import validationSchema from './config/validation.config';
import { SmtpStatusService } from './startup/smtp.service';
import { DatabaseStatusService } from './startup/database.service';
import { HttpCacheInterceptor } from './common/interceptors';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, smtpCofig, dbaseConfig],
      validationSchema: validationSchema,
    }),
    CacheModule.register({
      isGlobal: true,
      ttl: 60_000,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const db = config.getOrThrow<{
          host: string;
          port: number;
          username: string;
          password: string;
          name: string;
          ssl: boolean;
          logging: boolean;
        }>('database');
        return {
          type: 'postgres' as const,
          host: db.host,
          port: db.port,
          username: db.username,
          password: db.password,
          database: db.name,
          ssl: db.ssl,
          logging: db.logging,
          autoLoadEntities: true,
          synchronize: false,
        };
      },
    }),
  ],
  providers: [SmtpStatusService, DatabaseStatusService, HttpCacheInterceptor],
})
export class AppModule {}
