import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter } from 'nodemailer';

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  from: string;
}

export function getSmtpConfig(configService: ConfigService): SmtpConfig {
  const logger = new Logger('test');
  return {
    host: configService.get<string>('smtp.host') ?? '',
    port: configService.get<number>('smtp.port') ?? 587,
    secure: configService.get<boolean>('smtp.secure') ?? false,
    user: configService.get<string>('smtp.user') ?? '',
    password: configService.get<string>('smtp.password') ?? '',
    from: configService.get<string>('smtp.from') ?? '',
  };
}

export function createSmtpTransporter(
  configService: ConfigService,
): Transporter {
  const smtpConfig = getSmtpConfig(configService);

  return nodemailer.createTransport({
    host: smtpConfig.host,
    port: smtpConfig.port,
    secure: smtpConfig.secure,
    auth: {
      user: smtpConfig.user,
      pass: smtpConfig.password,
    },
  });
}
