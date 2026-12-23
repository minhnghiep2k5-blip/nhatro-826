import { createHash } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { StorageService } from '../../../core/storage/storage.service';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { PaymentMethod, InvoiceStatus } from '../../../shared/enums';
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
    const key = dto.idempotencyKey?.toLowerCase() ?? null;
    const requestHash = key
      ? createHash('sha256')
          .update(
            JSON.stringify({
              amount: dto.amount,
              method: dto.method,
              paidAt: dto.paidAt ? new Date(dto.paidAt).toISOString() : null,
              referenceCode: dto.referenceCode ?? null,
              note: dto.note ?? null,
              actor: adminId,
              proof: proofFile
                ? {
                    type: proofFile.mimetype,
                    digest: createHash('sha256')
                      .update(proofFile.buffer)
                      .digest('hex'),
                  }
                : null,
            }),
          )
          .digest('hex')
      : null;

    const result = await this.dataSource.transaction(
      'READ COMMITTED',
      async (manager) => {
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

        // Serialize receipts on the invoice, then replay before payable-state checks.
        // A fully paid, cancelled or reversed receipt must never be charged again.
        if (key) {
          const existing = await manager.findOne(PaymentEntity, {
            where: { invoiceId, idempotencyKey: key },
          });
          if (existing) {
            if (existing.requestHash !== requestHash)
              throw new AppException(
                ERROR_CODES.PAY_004,
                HttpStatus.CONFLICT,
                'Mã yêu cầu đã được dùng cho khoản thu có nội dung khác',
              );
            return this.receiptResult(existing, invoice, true);
          }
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

        // Replayed or invalid requests must not upload another proof file.
        const proofUrl = proofFile
          ? await this.storageService.savePrivateImage(
              proofFile,
              `payment-proofs/${invoiceId}`,
            )
          : null;
        const payment = manager.create(PaymentEntity, {
          idempotencyKey: key,
          requestHash,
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

        return this.receiptResult(savedPayment, invoice, false);
      },
    );

    if (!result.replayed)
      this.eventEmitter.emit('payment.recorded', {
        invoiceId,
        paymentId: result.payment.id,
      });

    return result;
  }

  private receiptResult(
    payment: PaymentEntity,
    invoice: InvoiceEntity,
    replayed: boolean,
  ) {
    return {
      replayed,
      payment: {
        id: Number(payment.id),
        amount: Number(payment.amount),
        method: payment.method,
        paidAt: payment.paidAt,
        referenceCode: payment.referenceCode,
        hasProof: Boolean(payment.proofUrl),
        reversedAt: payment.reversedAt ?? null,
      },
      invoice: {
        id: Number(invoice.id),
        code: invoice.code,
        totalAmount: Number(invoice.totalAmount),
        paidAmount: Number(invoice.paidAmount),
        remainingAmount:
          invoice.status === InvoiceStatus.CANCELLED
            ? 0
            : Math.max(
                0,
                Number(invoice.totalAmount) - Number(invoice.paidAmount),
              ),
        status: invoice.status,
      },
    };
  }

  deletePayment(paymentId: number) {
    void paymentId;
    throw new AppException(
      ERROR_CODES.PAY_002,
      HttpStatus.CONFLICT,
      'Không xóa khoản thu; dùng Hoàn tác khoản thu với lý do để giữ lịch sử',
    );
  }

  async getProofFilePath(paymentId: number): Promise<Buffer> {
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
    return this.storageService.readPrivateImage(payment.proofUrl);
  }
}
