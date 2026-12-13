import { registerAs } from '@nestjs/config';

export const mailConfig = registerAs('mail', () => ({
  provider: process.env.MAIL_PROVIDER ?? 'smtp',
  apiKey: process.env.RESEND_API_KEY ?? '',
  host: process.env.SMTP_HOST ?? '',
  port: parseInt(process.env.SMTP_PORT ?? '587', 10),
  user: process.env.SMTP_USER ?? '',
  pass: process.env.SMTP_PASS ?? '',
  from: process.env.MAIL_FROM || process.env.SMTP_FROM || '',
}));
