import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import nodemailer from 'nodemailer';
import { MailService } from './mail.service';
jest.mock('nodemailer', () => ({
  __esModule: true,
  default: { createTransport: jest.fn() },
}));
describe('Password reset SMTP', () => {
  const sendMail = jest.fn();
  const make = (mail: object) =>
    new MailService(
      new ConfigService({
        mail,
        app: { corsOrigin: 'https://example.invalid' },
      }),
    );
  beforeEach(() => {
    jest.clearAllMocks();
    jest
      .mocked(nodemailer.createTransport)
      .mockReturnValue({ sendMail } as unknown as ReturnType<
        typeof nodemailer.createTransport
      >);
  });
  afterEach(() => jest.restoreAllMocks());
  it('submits a reset message with required TLS and bounded timeouts', async () => {
    sendMail.mockResolvedValue({
      accepted: ['demo@example.invalid'],
      rejected: [],
    });
    await make({
      host: 'smtp.example.invalid',
      port: 587,
      user: 'demo',
      pass: 'synthetic',
      from: 'demo@example.invalid',
    }).sendPasswordResetEmail(
      'demo@example.invalid',
      'Khách mô phỏng',
      'synthetic-token',
    );
    expect(nodemailer.createTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        secure: false,
        requireTLS: true,
        connectionTimeout: 15000,
      }),
    );
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'demo@example.invalid',
        text: expect.stringContaining(
          'https://example.invalid/reset-password?token=synthetic-token',
        ) as unknown,
      }),
    );
  });
  it('does not print recipient or reset token when credentials are missing', async () => {
    const log = jest
      .spyOn(Logger.prototype, 'log')
      .mockImplementation(() => undefined);
    const warn = jest
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => undefined);
    await make({
      host: 'smtp.example.invalid',
      user: '',
      pass: '',
    }).sendPasswordResetEmail(
      'private@example.invalid',
      'Khách',
      'secret-token',
    );
    expect(sendMail).not.toHaveBeenCalled();
    expect(JSON.stringify([...log.mock.calls, ...warn.mock.calls])).not.toMatch(
      /private@|secret-token|reset-password/,
    );
  });
  it('contains provider errors without logging credentials or revealing account existence', async () => {
    const error = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    sendMail.mockRejectedValue(
      new Error('SMTP failed secret-token private@example.invalid'),
    );
    await expect(
      make({
        host: 'smtp.example.invalid',
        port: 465,
        user: 'demo',
        pass: 'synthetic',
        from: 'demo@example.invalid',
      }).sendPasswordResetEmail(
        'private@example.invalid',
        'Khách',
        'secret-token',
      ),
    ).resolves.toBeUndefined();
    expect(JSON.stringify(error.mock.calls)).not.toMatch(
      /private@|secret-token/,
    );
    expect(nodemailer.createTransport).toHaveBeenCalledWith(
      expect.objectContaining({ secure: true }),
    );
  });
});
