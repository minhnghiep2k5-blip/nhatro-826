import { ContractEntity } from '../../contract/entities/contract.entity';
import { HttpStatus, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import * as fs from 'node:fs';
import { DataSource, Repository } from 'typeorm';
import { StorageService } from '../../../core/storage/storage.service';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import {
  ContractStatus,
  PaymentMethod,
  InvoiceStatus,
} from '../../../shared/enums';
import { AppException } from '../../../shared/exceptions/app.exception';
import { RecordPaymentDto } from '../dto/billing.dto';
import { InvoiceEntity } from '../entities/invoice.entity';
import { PaymentEntity } from '../entities/payment.entity';

const PAYABLE_STATUSES = new Set<InvoiceStatus>([
  InvoiceStatus.UNPAID,
  InvoiceStatus.PARTIALLY_PAID,
  InvoiceStatus.OVERDUE,
]);

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(PaymentEntity)
    private readonly paymentRepo: Repository<PaymentEntity>,
    private readonly dataSource: DataSource,
    private readonly storageService: StorageService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async recordPayment(
    invoiceId: number,
    dto: RecordPaymentDto,
    adminId: number,
    proofFile?: Express.Multer.File,
  ) {
    if (dto.method === PaymentMethod.DEPOSIT)
      throw new AppException(
        ERROR_CODES.PAY_002,
        HttpStatus.BAD_REQUEST,
        'Bù nợ từ cọc phải qua sổ cọc của hợp đồng',
      );
    let proofUrl: string | null = null;
    if (proofFile) {
      proofUrl = await this.storageService.savePrivateImage(
        proofFile,
        `payment-proofs/${invoiceId}`,
      );
    }

    const result = await this.dataSource.transaction(async (manager) => {
      const invoice = await manager.findOne(InvoiceEntity, {
        where: { id: invoiceId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!invoice) {
        throw new AppException(
          ERROR_CODES.INV_001,
          HttpStatus.NOT_FOUND,
          'Không tìm thấy hóa đơn',
        );
      }

      if (!PAYABLE_STATUSES.has(invoice.status)) {
        throw new AppException(
          ERROR_CODES.PAY_002,
          HttpStatus.BAD_REQUEST,
          'Hóa đơn hiện không ở trạng thái có thể thanh toán',
        );
      }

      const totalAmount = Number(invoice.totalAmount);
      const currentPaid = Number(invoice.paidAmount);
      const remaining = totalAmount - currentPaid;

      if (dto.amount > remaining) {
        throw new AppException(
          ERROR_CODES.PAY_001,
          HttpStatus.BAD_REQUEST,
          `Số tiền thanh toán (${dto.amount}) vượt quá công nợ còn lại (${remaining})`,
        );
      }

      const payment = manager.create(PaymentEntity, {
        invoiceId: invoice.id,
        amount: dto.amount,
        method: dto.method,
        paidAt: dto.paidAt ? new Date(dto.paidAt) : new Date(),
        referenceCode: dto.referenceCode ?? null,
        proofUrl,
        note: dto.note ?? null,
        recordedBy: adminId,
      });
      const savedPayment = await manager.save(PaymentEntity, payment);

      const newPaid = currentPaid + dto.amount;
      invoice.paidAmount = newPaid;
      invoice.status =
        newPaid >= totalAmount
          ? InvoiceStatus.PAID
          : InvoiceStatus.PARTIALLY_PAID;
      await manager.save(InvoiceEntity, invoice);

      return {
        payment: {
          id: Number(savedPayment.id),
          amount: Number(savedPayment.amount),
          method: savedPayment.method,
          paidAt: savedPayment.paidAt,
          referenceCode: savedPayment.referenceCode,
          hasProof: Boolean(savedPayment.proofUrl),
        },
        invoice: {
          id: Number(invoice.id),
          code: invoice.code,
          totalAmount,
          paidAmount: newPaid,
          remainingAmount: Math.max(0, totalAmount - newPaid),
          status: invoice.status,
        },
      };
    });

    this.eventEmitter.emit('payment.recorded', {
      invoiceId,
      paymentId: result.payment.id,
    });

    return result;
  }

  async deletePayment(paymentId: number) {
    return this.dataSource.transaction('READ COMMITTED', async (manager) => {
      const payment = await manager.findOne(PaymentEntity, {
        where: { id: paymentId },
      });
      if (!payment) {
        throw new AppException(
          ERROR_CODES.PAY_003,
          HttpStatus.NOT_FOUND,
          'Không tìm thấy giao dịch thanh toán',
        );
      }

      const invoice = await manager.findOne(InvoiceEntity, {
        where: { id: payment.invoiceId },
        lock: { mode: 'pessimistic_write' },
      });

      if (payment.method === PaymentMethod.DEPOSIT)
        throw new AppException(
          ERROR_CODES.PAY_002,
          HttpStatus.CONFLICT,
          'Khoản bù nợ từ cọc có đối soát, không được xóa trực tiếp',
        );
      const contract = invoice
        ? await manager.findOne(ContractEntity, {
            where: { id: invoice.contractId },
          })
        : null;
      if (contract?.status === ContractStatus.TERMINATED)
        throw new AppException(
          ERROR_CODES.PAY_002,
          HttpStatus.CONFLICT,
          'Hợp đồng đã quyết toán; cần nghiệp vụ hoàn tác có nhật ký',
        );
      await manager.delete(PaymentEntity, { id: payment.id });

      if (invoice) {
        const newPaid = Math.max(
          0,
          Number(invoice.paidAmount) - Number(payment.amount),
        );
        invoice.paidAmount = newPaid;
        if (newPaid === 0) {
          invoice.status = InvoiceStatus.UNPAID;
        } else if (newPaid < Number(invoice.totalAmount)) {
          invoice.status = InvoiceStatus.PARTIALLY_PAID;
        }
        await manager.save(InvoiceEntity, invoice);
      }

      return { deleted: true };
    });
  }

  async getProofFilePath(paymentId: number): Promise<string> {
    const payment = await this.paymentRepo.findOne({
      where: { id: paymentId },
    });
    if (!payment || !payment.proofUrl) {
      throw new AppException(
        ERROR_CODES.FILE_003,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy ảnh minh chứng thanh toán',
      );
    }
    const absPath = this.storageService.resolvePrivateFilePath(
      payment.proofUrl,
    );
    if (!fs.existsSync(absPath)) {
      throw new AppException(
        ERROR_CODES.FILE_003,
        HttpStatus.NOT_FOUND,
        'Tệp ảnh minh chứng không tồn tại',
      );
    }
    return absPath;
  }
}
