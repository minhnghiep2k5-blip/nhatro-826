import { ContractEntity } from '../../contract/entities/contract.entity';
import { HttpStatus } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DataSource, Repository } from 'typeorm';
import { StorageService } from '../../../core/storage/storage.service';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import {
  InvoiceItemType,
  InvoiceStatus,
  PaymentMethod,
} from '../../../shared/enums';
import { InvoiceEntity } from '../entities/invoice.entity';
import { PaymentEntity } from '../entities/payment.entity';
import { MeterReadingEntity } from '../entities/meter-reading.entity';
import { InvoiceItemEntity } from '../entities/invoice-item.entity';
import {
  InvoiceService,
  computeProratedRent,
} from '../services/invoice.service';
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

  describe('rental interval boundaries TK-02', () => {
    it.each([
      ['2026-12', '2026-12-16', '2026-12-25', 3100000, 1000000],
      ['2028-02', '2028-02-20', '2028-02-29', 2900000, 1000000],
      ['2026-12', '2027-01-01', '2027-02-01', 3100000, 0],
      ['2026-12', '2026-10-01', '2026-11-30', 3100000, 0],
    ])(
      'calculates inclusive intersection %s %s %s',
      (period, start, end, rent, expected) => {
        expect(
          computeProratedRent(
            Number(rent),
            String(period),
            String(start),
            String(end),
          ).amount,
        ).toBe(expected);
      },
    );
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

describe('Monthly water charge', () => {
  it.each([
    { occupants: 1, waterOld: 0, waterNew: 0 },
    { occupants: 2, waterOld: 48, waterNew: 52 },
    { occupants: 4, waterOld: 100, waterNew: 150 },
  ])(
    'charges one room for a month with $occupants occupants',
    async (values) => {
      const query = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null),
      };
      const manager = {
        findOne: jest.fn((entity: unknown) =>
          Promise.resolve(
            entity === MeterReadingEntity
              ? {
                  id: 1,
                  contractId: 1,
                  electricOld: 120,
                  electricNew: 160,
                  ...values,
                }
              : entity === ContractEntity
                ? {
                    id: 1,
                    roomId: 1,
                    monthlyRent: 1500000,
                    startDate: '2026-10-01',
                  }
                : null,
          ),
        ),
        create: jest.fn((_entity: unknown, data: unknown) => data),
        save: jest.fn((_entity: unknown, data: Record<string, unknown>) =>
          Promise.resolve({ ...data, id: 99 }),
        ),
      };
      const dependencies = [
        { createQueryBuilder: () => query },
        {},
        {
          findOne: jest.fn().mockResolvedValue({
            id: 1,
            contractId: 1,
            electricOld: 120,
            electricNew: 160,
            ...values,
          }),
        },
        {
          find: jest.fn().mockResolvedValue([
            { id: 1, name: 'Wifi', unitPrice: 100000 },
            { id: 2, name: 'Rác', unitPrice: 20000 },
          ]),
        },
        {
          getEffectiveUtilityPrice: jest.fn((type: string) =>
            Promise.resolve({ unitPrice: type === 'water' ? 15000 : 3500 }),
          ),
        },
        {
          findBillableContracts: jest.fn().mockResolvedValue([
            {
              id: 1,
              roomId: 1,
              room: { code: 'P101' },
              monthlyRent: 1500000,
              startDate: '2026-10-01',
              occupants: values.occupants,
              contractServices: [
                { serviceId: 1, quantity: 1, unitPrice: null },
                { serviceId: 2, quantity: values.occupants, unitPrice: null },
              ],
            },
          ]),
        },
        {},
        {},
        {
          transaction: jest.fn((callback: (value: unknown) => unknown) =>
            callback(manager),
          ),
        },
        {},
        {
          charge: jest.fn().mockResolvedValue(undefined),
          isShared: jest.fn().mockResolvedValue(false),
        },
      ] as unknown as ConstructorParameters<typeof InvoiceService>;
      const service = new InvoiceService(...dependencies);
      const result = await service.generateMonthly(1, { period: '2026-10' });
      const savedItems = manager.save.mock.calls.find(
        ([entity]) => entity === InvoiceItemEntity,
      )?.[1] as unknown as InvoiceItemEntity[];
      const water = savedItems.filter(
        (item) => item.itemType === InvoiceItemType.WATER,
      );
      expect(water).toHaveLength(1);
      expect(water[0]).toMatchObject({
        quantity: 1,
        unitPrice: 15000,
        amount: 15000,
      });
      expect(result.generated[0].totalAmount).toBe(
        1755000 + values.occupants * 20000,
      );
      manager.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce({
        id: 1,
        roomId: 1,
        monthlyRent: 1500000,
        startDate: '2026-10-02',
      } as never);
      await expect(
        service.generateMonthly(1, { period: '2026-10' }),
      ).rejects.toMatchObject({ status: HttpStatus.CONFLICT });
      expect(manager.save).toHaveBeenCalledTimes(2);
      query.getOne.mockResolvedValue({ id: 99 });
      const repeated = await service.generateMonthly(1, { period: '2026-10' });
      expect(repeated.generated).toHaveLength(0);
      expect(repeated.skipped).toHaveLength(1);
      expect(manager.save).toHaveBeenCalledTimes(2);
    },
  );
});
