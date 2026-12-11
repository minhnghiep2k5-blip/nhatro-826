import { HttpStatus, Injectable } from '@nestjs/common';
import * as fs from 'node:fs';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { AppException } from '../../../shared/exceptions/app.exception';
import { buildPaginatedResult } from '../../../shared/utils/pagination.util';
import { StorageService } from '../../../core/storage/storage.service';
import {
  CreateTenantDto,
  LinkTenantUserDto,
  QueryTenantsDto,
  UpdateTenantDto,
} from '../dto/tenant.dto';
import { TenantEntity } from '../entities/tenant.entity';
import { TenantRepository } from '../repositories/tenant.repository';

@Injectable()
export class TenantService {
  constructor(
    private readonly tenantRepo: TenantRepository,
    private readonly storageService: StorageService,
  ) {}

  findEntityById(id: number): Promise<TenantEntity | null> {
    return this.tenantRepo.findById(id);
  }

  findEntitiesByIds(ids: number[]): Promise<TenantEntity[]> {
    return this.tenantRepo.findByIds(ids);
  }

  async findMyProfile(tenantId: number) {
    const tenant = await this.tenantRepo.findById(tenantId);
    if (!tenant) {
      throw new AppException(
        ERROR_CODES.TEN_005,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy hồ sơ khách thuê',
      );
    }
    return this.toResponse(tenant);
  }

  async findAllAdmin(query: QueryTenantsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const [items, total] = await this.tenantRepo.findAllAdmin(query);
    return buildPaginatedResult(
      items.map((t) => this.toResponse(t)),
      page,
      limit,
      total,
    );
  }

  async findOneAdmin(id: number) {
    const tenant = await this.tenantRepo.findById(id);
    if (!tenant) {
      throw new AppException(
        ERROR_CODES.TEN_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy khách thuê',
      );
    }
    return this.toResponse(tenant);
  }

  async create(dto: CreateTenantDto) {
    const existingCard = await this.tenantRepo.findByIdCardNumber(
      dto.idCardNumber.trim(),
    );
    if (existingCard) {
      throw new AppException(
        ERROR_CODES.TEN_002,
        HttpStatus.CONFLICT,
        'Số CCCD đã tồn tại trong hệ thống',
      );
    }

    if (dto.userId) {
      await this.assertLinkableAccount(dto.userId);
      const existingLink = await this.tenantRepo.findByUserId(dto.userId);
      if (existingLink) {
        throw new AppException(
          ERROR_CODES.TEN_003,
          HttpStatus.CONFLICT,
          'Tài khoản này đã được liên kết với khách thuê khác',
        );
      }
    }

    const entity = this.tenantRepo.create({
      userId: dto.userId ?? null,
      fullName: dto.fullName.trim(),
      dateOfBirth: dto.dateOfBirth ?? null,
      gender: dto.gender ?? null,
      phone: dto.phone.trim(),
      email: dto.email?.trim().toLowerCase() ?? null,
      idCardNumber: dto.idCardNumber.trim(),
      idCardIssuedDate: dto.idCardIssuedDate ?? null,
      idCardIssuedPlace: dto.idCardIssuedPlace?.trim() ?? null,
      permanentAddress: dto.permanentAddress?.trim() ?? null,
      occupation: dto.occupation?.trim() ?? null,
      vehiclePlate: dto.vehiclePlate?.trim() ?? null,
      note: dto.note?.trim() ?? null,
      isActive: true,
    });

    const saved = await this.tenantRepo.save(entity);
    return this.toResponse(saved);
  }

  async update(id: number, dto: UpdateTenantDto) {
    const tenant = await this.tenantRepo.findById(id);
    if (!tenant) {
      throw new AppException(
        ERROR_CODES.TEN_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy khách thuê',
      );
    }

    if (dto.idCardNumber && dto.idCardNumber.trim() !== tenant.idCardNumber) {
      const existing = await this.tenantRepo.findByIdCardNumber(
        dto.idCardNumber.trim(),
      );
      if (existing && Number(existing.id) !== Number(id)) {
        throw new AppException(
          ERROR_CODES.TEN_002,
          HttpStatus.CONFLICT,
          'Số CCCD đã tồn tại',
        );
      }
      tenant.idCardNumber = dto.idCardNumber.trim();
    }

    if (dto.fullName !== undefined) tenant.fullName = dto.fullName.trim();
    if (dto.dateOfBirth !== undefined) tenant.dateOfBirth = dto.dateOfBirth;
    if (dto.gender !== undefined) tenant.gender = dto.gender;
    if (dto.phone !== undefined) tenant.phone = dto.phone.trim();
    if (dto.email !== undefined)
      tenant.email = dto.email?.trim().toLowerCase() || null;
    if (dto.idCardIssuedDate !== undefined)
      tenant.idCardIssuedDate = dto.idCardIssuedDate;
    if (dto.idCardIssuedPlace !== undefined)
      tenant.idCardIssuedPlace = dto.idCardIssuedPlace;
    if (dto.permanentAddress !== undefined)
      tenant.permanentAddress = dto.permanentAddress;
    if (dto.occupation !== undefined) tenant.occupation = dto.occupation;
    if (dto.vehiclePlate !== undefined) tenant.vehiclePlate = dto.vehiclePlate;
    if (dto.note !== undefined) tenant.note = dto.note;

    const saved = await this.tenantRepo.save(tenant);
    return this.toResponse(saved);
  }

  async softDelete(id: number) {
    const tenant = await this.tenantRepo.findById(id);
    if (!tenant) {
      throw new AppException(
        ERROR_CODES.TEN_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy khách thuê',
      );
    }
    const hasContracts = await this.tenantRepo.hasContracts(id);
    if (hasContracts) {
      throw new AppException(
        ERROR_CODES.TEN_004,
        HttpStatus.BAD_REQUEST,
        'Không thể xóa khách thuê đã có hợp đồng',
      );
    }

    tenant.isActive = false;
    tenant.userId = null;
    await this.tenantRepo.save(tenant);
    return { id: Number(tenant.id), isActive: false };
  }

  async uploadIdCards(
    id: number,
    files: {
      front?: Express.Multer.File[];
      back?: Express.Multer.File[];
    },
  ) {
    const tenant = await this.tenantRepo.findById(id);
    if (!tenant) {
      throw new AppException(
        ERROR_CODES.TEN_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy khách thuê',
      );
    }

    if (files.front?.[0]) {
      tenant.idCardFrontUrl = await this.storageService.savePrivateImage(
        files.front[0],
        `id-cards/${id}`,
      );
    }
    if (files.back?.[0]) {
      tenant.idCardBackUrl = await this.storageService.savePrivateImage(
        files.back[0],
        `id-cards/${id}`,
      );
    }

    const saved = await this.tenantRepo.save(tenant);
    return this.toResponse(saved);
  }

  async getIdCardFilePath(id: number, side: 'front' | 'back'): Promise<string> {
    const tenant = await this.tenantRepo.findById(id);
    if (!tenant) {
      throw new AppException(
        ERROR_CODES.TEN_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy khách thuê',
      );
    }

    const relPath =
      side === 'front' ? tenant.idCardFrontUrl : tenant.idCardBackUrl;
    if (!relPath) {
      throw new AppException(
        ERROR_CODES.FILE_003,
        HttpStatus.NOT_FOUND,
        'Chưa tải lên ảnh CCCD',
      );
    }

    const absPath = this.storageService.resolvePrivateFilePath(relPath);
    if (!fs.existsSync(absPath)) {
      throw new AppException(
        ERROR_CODES.FILE_003,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy tệp ảnh CCCD',
      );
    }
    return absPath;
  }

  async linkUser(id: number, dto: LinkTenantUserDto) {
    const tenant = await this.tenantRepo.findById(id);
    if (!tenant) {
      throw new AppException(
        ERROR_CODES.TEN_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy khách thuê',
      );
    }

    let userId = dto.userId ?? null;
    if (!userId && dto.email) {
      userId = await this.tenantRepo.findUserIdByEmail(dto.email);
    }
    if (!userId) {
      throw new AppException(
        ERROR_CODES.USER_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy tài khoản người dùng tương ứng',
      );
    }

    await this.assertLinkableAccount(userId);
    const existing = await this.tenantRepo.findByUserId(userId);
    if (existing && Number(existing.id) !== Number(id)) {
      throw new AppException(
        ERROR_CODES.TEN_003,
        HttpStatus.CONFLICT,
        'Tài khoản này đã được liên kết với khách thuê khác',
      );
    }

    tenant.userId = userId;
    const saved = await this.tenantRepo.save(tenant);
    return this.toResponse(saved);
  }

  async unlinkUser(id: number) {
    const tenant = await this.tenantRepo.findById(id);
    if (!tenant) {
      throw new AppException(
        ERROR_CODES.TEN_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy khách thuê',
      );
    }
    tenant.userId = null;
    const saved = await this.tenantRepo.save(tenant);
    return this.toResponse(saved);
  }

  private async assertLinkableAccount(userId: number) {
    const account = await this.tenantRepo.findAccountForLink(userId);
    if (!account) {
      throw new AppException(
        ERROR_CODES.USER_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy tài khoản người dùng tương ứng',
      );
    }
    if (account.role !== 'customer' || !account.isActive) {
      throw new AppException(
        ERROR_CODES.SYS_002,
        HttpStatus.BAD_REQUEST,
        'Chỉ liên kết tài khoản khách hàng đang hoạt động',
      );
    }
  }

  private toResponse(t: TenantEntity) {
    return {
      id: Number(t.id),
      userId: t.userId ? Number(t.userId) : null,
      fullName: t.fullName,
      dateOfBirth: t.dateOfBirth,
      gender: t.gender,
      phone: t.phone,
      email: t.email,
      idCardNumber: t.idCardNumber,
      idCardIssuedDate: t.idCardIssuedDate,
      idCardIssuedPlace: t.idCardIssuedPlace,
      hasIdCardFront: Boolean(t.idCardFrontUrl),
      hasIdCardBack: Boolean(t.idCardBackUrl),
      permanentAddress: t.permanentAddress,
      occupation: t.occupation,
      vehiclePlate: t.vehiclePlate,
      note: t.note,
      createdAt: t.createdAt,
    };
  }
}
