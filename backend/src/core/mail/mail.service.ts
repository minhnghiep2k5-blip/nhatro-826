import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  constructor(private readonly config: ConfigService) {}
  async sendPasswordResetEmail(
    toEmail: string,
    fullName: string,
    resetToken: string,
  ): Promise<void> {
    const host = this.config.get<string>('mail.host', '');
    const user = this.config.get<string>('mail.user', '');
    const pass = this.config.get<string>('mail.pass', '');
    const from = this.config.get<string>('mail.from', '');
    const provider = this.config.get<string>('mail.provider', 'smtp');
    const apiKey = this.config.get<string>('mail.apiKey', '');
    if (!from || (provider === 'resend' ? !apiKey : !host || !user || !pass)) {
      this.logger.warn('Mail is not configured; reset message was not sent');
      return;
    }
    const port = this.config.get<number>('mail.port', 587);
    try {
      const base = this.config
        .get<string>('app.corsOrigin', 'http://localhost:5173')
        .split(',')[0]
        .trim();
      const resetUrl = new URL('/reset-password', base);
      resetUrl.searchParams.set('token', resetToken);
      const subject = 'Nhà trọ 826 — Đặt lại mật khẩu';
      const text = `Xin chào ${fullName},\n\nBạn đã yêu cầu đặt lại mật khẩu. Mở liên kết sau trong vòng 15 phút:\n${resetUrl.toString()}\n\nNếu bạn không yêu cầu, hãy bỏ qua thư này. Không chia sẻ liên kết cho người khác.`;
      if (provider === 'resend') {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          redirect: 'error',
          signal: AbortSignal.timeout(20000),
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ from, to: [toEmail], subject, text }),
        });
        if (!response.ok) {
          this.logger.error('Resend did not accept reset message');
          return;
        }
        this.logger.log('Resend accepted reset message');
        return;
      }
      if (provider !== 'smtp') {
        this.logger.error('Unsupported mail provider');
        return;
      }
      const transport = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        requireTLS: true,
        auth: { user, pass },
        connectionTimeout: 15000,
        greetingTimeout: 10000,
        socketTimeout: 20000,
        disableFileAccess: true,
        disableUrlAccess: true,
        logger: false,
        debug: false,
      });
      const result = await transport.sendMail({
        from,
        to: toEmail,
        subject,
        text,
      });
      if (!result.accepted?.length) {
        this.logger.error('SMTP did not accept reset message');
        return;
      }
      this.logger.log('SMTP accepted reset message');
    } catch {
      // Keep the public forgot-password response uniform; never log token,
      // recipient, SMTP credentials, message content or raw provider errors.
      this.logger.error('Mail reset delivery failed');
    }
  }
}
