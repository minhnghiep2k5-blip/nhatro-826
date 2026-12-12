import { HttpStatus } from '@nestjs/common';
import { InvoiceStatus } from '../../../shared/enums';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { InvoiceEntity } from '../entities/invoice.entity';
import { InvoiceService } from '../services/invoice.service';

describe('Invoice cancellation transaction (TD-04)', () => {
  function setup(invoice: Partial<InvoiceEntity> | null) {
    const manager = {
      findOne: jest.fn().mockResolvedValue(invoice),
      save: jest.fn().mockResolvedValue(invoice),
    };
    const transaction = jest.fn((callback: (m: typeof manager) => unknown) =>
      callback(manager),
    );
    const dependencies = [
      { findOne: jest.fn().mockResolvedValue(invoice), save: jest.fn() },
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      { transaction },
      {},
      { releaseInvoice: jest.fn().mockResolvedValue(undefined) },
    ] as unknown as ConstructorParameters<typeof InvoiceService>;
    const service = new InvoiceService(...dependencies);
    jest
      .spyOn(service, 'findOneAdmin')
      .mockResolvedValue({ id: 1 } as Awaited<
        ReturnType<InvoiceService['findOneAdmin']>
      >);
    return { service, manager, transaction };
  }

  it.each([InvoiceStatus.DRAFT, InvoiceStatus.UNPAID])(
    'locks and cancels an unpaid %s invoice',
    async (status) => {
      const invoice = { id: 1, status, paidAmount: 0 };
      const { service, manager, transaction } = setup(invoice);
      await service.cancel(1, { cancelReason: ' Sai kỳ ' });
      expect(transaction).toHaveBeenCalledTimes(1);
      expect(manager.findOne).toHaveBeenCalledWith(InvoiceEntity, {
        where: { id: 1 },
        lock: { mode: 'pessimistic_write' },
      });
      expect(manager.save).toHaveBeenCalledWith(
        InvoiceEntity,
        expect.objectContaining({
          status: InvoiceStatus.CANCELLED,
          cancelReason: 'Sai kỳ',
        }),
      );
    },
  );

  it.each([
    InvoiceStatus.PARTIALLY_PAID,
    InvoiceStatus.PAID,
    InvoiceStatus.OVERDUE,
    InvoiceStatus.CANCELLED,
  ])('rejects cancellation after observing locked state %s', async (status) => {
    const { service, manager } = setup({ id: 1, status, paidAmount: 100 });
    await expect(
      service.cancel(1, { cancelReason: 'Sai kỳ' }),
    ).rejects.toMatchObject({
      code: ERROR_CODES.INV_005,
      status: HttpStatus.BAD_REQUEST,
    });
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('rejects a stale unpaid status when money has already been received', async () => {
    const { service, manager } = setup({
      id: 1,
      status: InvoiceStatus.UNPAID,
      paidAmount: 100,
    });
    await expect(
      service.cancel(1, { cancelReason: 'Sai kỳ' }),
    ).rejects.toMatchObject({ code: ERROR_CODES.INV_005 });
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('rejects blank cancellation reasons before opening a transaction', async () => {
    const { service, transaction } = setup({
      id: 1,
      status: InvoiceStatus.DRAFT,
      paidAmount: 0,
    });
    await expect(
      service.cancel(1, { cancelReason: '   ' }),
    ).rejects.toMatchObject({
      code: ERROR_CODES.SYS_002,
      status: HttpStatus.BAD_REQUEST,
    });
    expect(transaction).not.toHaveBeenCalled();
  });

  it('returns 404 for a missing invoice', async () => {
    const { service, manager } = setup(null);
    await expect(
      service.cancel(1, { cancelReason: 'Sai kỳ' }),
    ).rejects.toMatchObject({
      code: ERROR_CODES.INV_001,
      status: HttpStatus.NOT_FOUND,
    });
    expect(manager.save).not.toHaveBeenCalled();
  });
});
