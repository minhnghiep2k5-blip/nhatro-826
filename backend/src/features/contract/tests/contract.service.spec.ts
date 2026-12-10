import { HttpStatus } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DataSource } from 'typeorm';
import { PdfService } from '../../../core/pdf/pdf.service';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { ContractEntity } from '../entities/contract.entity';
import { ContractRepository } from '../repositories/contract.repository';
import { ContractService } from '../services/contract.service';

describe('ContractService', () => {
  let service: ContractService;
  let contractRepo: jest.Mocked<ContractRepository>;
  let dataSource: jest.Mocked<DataSource>;
  let pdfService: PdfService;
  let eventEmitter: jest.Mocked<EventEmitter2>;

  beforeEach(() => {
    contractRepo = {
      findById: jest.fn(),
      findActiveContracts: jest.fn(),
      findForTenant: jest.fn(),
      findAllAdmin: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<ContractRepository>;

    dataSource = {
      transaction: jest.fn(),
    } as unknown as jest.Mocked<DataSource>;

    pdfService = new PdfService();
    eventEmitter = {
      emit: jest.fn(),
    } as unknown as jest.Mocked<EventEmitter2>;

    service = new ContractService(
      contractRepo,
      dataSource,
      pdfService,
      eventEmitter,
    );
  });

  it('should throw CON_003 when endDate <= startDate (BR-05)', async () => {
    await expect(
      service.create(1, {
        roomId: 1,
        startDate: '2026-12-01',
        endDate: '2026-12-01',
        monthlyRent: 2000000,
        occupants: 1,
        tenants: [{ tenantId: 1, isRepresentative: true }],
      }),
    ).rejects.toMatchObject({
      code: ERROR_CODES.CON_003,
      status: HttpStatus.BAD_REQUEST,
    });
  });

  it('should throw CON_004 when representative count is not 1', async () => {
    await expect(
      service.create(1, {
        roomId: 1,
        startDate: '2026-12-01',
        endDate: '2027-06-01',
        monthlyRent: 2000000,
        occupants: 2,
        tenants: [
          { tenantId: 1, isRepresentative: false },
          { tenantId: 2, isRepresentative: false },
        ],
      }),
    ).rejects.toMatchObject({
      code: ERROR_CODES.CON_004,
      status: HttpStatus.BAD_REQUEST,
    });
  });

  it('should return 404 CON_001 when tenant accesses another tenant contract', async () => {
    contractRepo.findById.mockResolvedValue({
      id: 5,
      contractTenants: [{ tenantId: 99 }],
    } as unknown as ContractEntity);

    await expect(service.findMyContractDetail(7, 5)).rejects.toMatchObject({
      code: ERROR_CODES.CON_001,
      status: HttpStatus.NOT_FOUND,
    });
  });

  it('should build valid PDF buffer starting with %PDF-1.4', async () => {
    const buf = await pdfService.buildSimplePdf('HOP DONG THUE PHONG', [
      'Ma HD: HD-2026-0001',
      'Phong: P201',
    ]);
    expect(buf.subarray(0, 8).toString('utf8')).toBe('%PDF-1.4');
  });
});
