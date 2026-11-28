import { HttpStatus } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DataSource, Repository } from 'typeorm';
import { StorageService } from '../../../core/storage/storage.service';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { InvoiceStatus, PaymentMethod } from '../../../shared/enums';
import { InvoiceEntity } from '../entities/invoice.entity';
import { PaymentEntity } from '../entities/payment.entity';
import { computeProratedRent } from '../services/invoice.service';
import { PaymentService } from '../services/payment.service';

describe('Billing Business Rules', () => {
  describe('computeProratedRent (BR-09)', () => {
    it('should charge full month when contract started before period', () => {
      const res = computeProratedRent(3000000, '2026-12', '2026-11-01');
      expect(res.quantity).toBe(1);
      expect(res.amount).toBe(3000000);
    });

    it('should prorate rent when contract starts mid-month', () => {
      // December has 31 days; starting Dec 16 -> 16 days stayed (16..31)
      const res = computeProratedRent(3100000, '2026-12', '2026-12-16');
      expect(res.amount).toBe(1600000);
      expect(res.description).toContain('16/31');
    });
  });

  describe('PaymentService (BR-08)', () => {
    it('should throw PAY_001 when payment exceeds remaining balance', async () => {
      const fakeManager = {
        findOne: jest.fn().mockResolvedValue({
          id: 10,
          totalAmount: 2000000,
          paidAmount: 1500000,
          status: InvoiceStatus.PARTIALLY_PAID,
        } as InvoiceEntity),
      };
      const dataSource = {
        transaction: jest.fn((cb: (m: unknown) => unknown) => cb(fakeManager)),
      } as unknown as DataSource;

      const paymentService = new PaymentService(
        {} as Repository<PaymentEntity>,
        dataSource,
        {} as StorageService,
        { emit: jest.fn() } as unknown as EventEmitter2,
      );

      await expect(
        paymentService.recordPayment(
          10,
          { amount: 600000, method: PaymentMethod.CASH },
          1,
        ),
      ).rejects.toMatchObject({
        code: ERROR_CODES.PAY_001,
        status: HttpStatus.BAD_REQUEST,
      });
    });

    it('should mark invoice PAID when full remaining balance is paid', async () => {
      const invoice = {
        id: 10,
        code: 'HDN-2026-12-P101',
        totalAmount: 2000000,
        paidAmount: 1000000,
        status: InvoiceStatus.PARTIALLY_PAID,
      } as InvoiceEntity;

      const fakeManager = {
        findOne: jest.fn().mockResolvedValue(invoice),
        create: jest.fn((_e: unknown, d: Partial<PaymentEntity>) => d),
        save: jest.fn((_e: unknown, d: Record<string, unknown>) =>
          Promise.resolve({ ...d, id: d.id ?? 99 }),
        ),
      };
      const dataSource = {
        transaction: jest.fn((cb: (m: unknown) => unknown) => cb(fakeManager)),
      } as unknown as DataSource;

      const paymentService = new PaymentService(
        {} as Repository<PaymentEntity>,
        dataSource,
        {} as StorageService,
        { emit: jest.fn() } as unknown as EventEmitter2,
      );

      const res = await paymentService.recordPayment(
        10,
        { amount: 1000000, method: PaymentMethod.BANK_TRANSFER },
        1,
      );

      expect(res.invoice.status).toBe(InvoiceStatus.PAID);
      expect(res.invoice.remainingAmount).toBe(0);
    });
  });
});
