import { registerAs } from '@nestjs/config';

const smtpCofig = registerAs('smtp', () => ({
  host: process.env.SMTP_HOST ?? '',
  port: parseInt(process.env.SMTP_PORT ?? '587', 10),
  user: process.env.SMTP_USER ?? '',
  password: process.env.SMTP_PASS ?? '',
  from: process.env.SMTP_FROM ?? '',
  secure: process.env.SMTP_SECURE === 'true',
}));

export default smtpCofig;
