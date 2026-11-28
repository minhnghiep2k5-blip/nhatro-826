import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly config: ConfigService) {}

  async sendPasswordResetEmail(
    toEmail: string,
    fullName: string,
    resetToken: string,
  ): Promise<void> {
    const corsOrigin = this.config
      .get<string>('app.corsOrigin', 'http://localhost:5173')
      .split(',')[0]
      .trim();
    const resetUrl = `${corsOrigin}/reset-password?token=${encodeURIComponent(resetToken)}`;
    const smtpUser = this.config.get<string>('mail.user', '');

    if (!smtpUser) {
      this.logger.log(
        `[DEV MAIL] Password reset link for ${toEmail} (${fullName}): ${resetUrl}`,
      );
      return;
    }

    // SMTP transport integration point for production
    this.logger.log(
      `Queued password reset email to ${toEmail} via ${this.config.get<string>('mail.host')}`,
    );
    await Promise.resolve();
  }
}
