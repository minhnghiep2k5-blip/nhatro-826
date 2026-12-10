import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Repository } from 'typeorm';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { UtilityPricingMethod, UtilityType } from '../../../shared/enums';
import { AppException } from '../../../shared/exceptions/app.exception';
import {
  CreateServiceDto,
  CreateUtilityPriceDto,
  UpdateServiceDto,
} from '../dto/billing.dto';
import { ServiceEntity } from '../entities/service.entity';
import { UtilityPriceEntity } from '../entities/utility-price.entity';

@Injectable()
export class PricingService {
  constructor(
    @InjectRepository(UtilityPriceEntity)
    private readonly utilityRepo: Repository<UtilityPriceEntity>,
    @InjectRepository(ServiceEntity)
    private readonly serviceRepo: Repository<ServiceEntity>,
  ) {}

  async getUtilityPriceHistory(type?: UtilityType) {
    const rows = await this.utilityRepo.find({
      where: type ? { type } : {},
      order: { effectiveFrom: 'DESC', id: 'DESC' },
    });
    return rows.map((r) => ({
      id: Number(r.id),
      type: r.type,
      pricingMethod: r.pricingMethod,
      unitPrice: Number(r.unitPrice),
      effectiveFrom: r.effectiveFrom,
      note: r.note,
      createdAt: r.createdAt,
    }));
  }

  async getEffectiveUtilityPrice(
    type: UtilityType,
    asOfDate: string,
  ): Promise<UtilityPriceEntity | null> {
    return this.utilityRepo.findOne({
      where: {
        type,
        effectiveFrom: LessThanOrEqual(asOfDate),
        ...(type === UtilityType.WATER && {
          pricingMethod: UtilityPricingMethod.PER_ROOM,
        }),
      },
      order: { effectiveFrom: 'DESC', id: 'DESC' },
    });
  }

  async getCurrentUtilityPrices(
    asOfDate = new Date().toISOString().slice(0, 10),
  ) {
    const [electric, water] = await Promise.all([
      this.getEffectiveUtilityPrice(UtilityType.ELECTRIC, asOfDate),
      this.getEffectiveUtilityPrice(UtilityType.WATER, asOfDate),
    ]);
    return {
      electric: electric
        ? {
            id: Number(electric.id),
            pricingMethod: electric.pricingMethod,
            unitPrice: Number(electric.unitPrice),
            effectiveFrom: electric.effectiveFrom,
          }
        : null,
      water: water
        ? {
            id: Number(water.id),
            pricingMethod: water.pricingMethod,
            unitPrice: Number(water.unitPrice),
            effectiveFrom: water.effectiveFrom,
          }
        : null,
    };
  }

  async createUtilityPrice(adminId: number, dto: CreateUtilityPriceDto) {
    const isWater = dto.type === UtilityType.WATER;
    if (
      (isWater &&
        (dto.pricingMethod !== UtilityPricingMethod.PER_ROOM ||
          dto.unitPrice !== 15000)) ||
      (!isWater && dto.pricingMethod !== UtilityPricingMethod.PER_UNIT)
    ) {
      throw new AppException(
        ERROR_CODES.SYS_002,
        HttpStatus.BAD_REQUEST,
        'Đơn giá điện tính theo kWh. Tiền nước cố định 15.000 đồng/phòng/tháng.',
      );
    }
    const existing = await this.utilityRepo.findOne({
      where: { type: dto.type, effectiveFrom: dto.effectiveFrom },
    });
    if (existing) {
      existing.pricingMethod = dto.pricingMethod;
      existing.unitPrice = dto.unitPrice;
      existing.note = dto.note ?? null;
      const saved = await this.utilityRepo.save(existing);
      return {
        id: Number(saved.id),
        type: saved.type,
        pricingMethod: saved.pricingMethod,
        unitPrice: Number(saved.unitPrice),
        effectiveFrom: saved.effectiveFrom,
        note: saved.note,
      };
    }

    const created = this.utilityRepo.create({
      type: dto.type,
      pricingMethod: dto.pricingMethod,
      unitPrice: dto.unitPrice,
      effectiveFrom: dto.effectiveFrom,
      note: dto.note ?? null,
      createdBy: adminId,
    });
    const saved = await this.utilityRepo.save(created);
    return {
      id: Number(saved.id),
      type: saved.type,
      pricingMethod: saved.pricingMethod,
      unitPrice: Number(saved.unitPrice),
      effectiveFrom: saved.effectiveFrom,
      note: saved.note,
    };
  }

  async getServices(activeOnly = false) {
    const rows = await this.serviceRepo.find({
      where: activeOnly ? { isActive: true } : {},
      order: { id: 'ASC' },
    });
    return rows.map((s) => ({
      id: Number(s.id),
      name: s.name,
      unitType: s.unitType,
      unitPrice: Number(s.unitPrice),
      description: s.description,
      isActive: s.isActive,
    }));
  }

  async getPublicPricing() {
    const [utilities, services] = await Promise.all([
      this.getCurrentUtilityPrices(),
      this.getServices(true),
    ]);
    return {
      ...utilities,
      services,
    };
  }

  async createService(dto: CreateServiceDto) {
    const existing = await this.serviceRepo.findOne({
      where: { name: dto.name.trim() },
    });
    if (existing) {
      throw new AppException(
        ERROR_CODES.SRV_002,
        HttpStatus.CONFLICT,
        'Tên dịch vụ đã tồn tại',
      );
    }
    const entity = this.serviceRepo.create({
      name: dto.name.trim(),
      unitType: dto.unitType,
      unitPrice: dto.unitPrice,
      description: dto.description ?? null,
      isActive: true,
    });
    const saved = await this.serviceRepo.save(entity);
    return {
      id: Number(saved.id),
      name: saved.name,
      unitType: saved.unitType,
      unitPrice: Number(saved.unitPrice),
      description: saved.description,
      isActive: saved.isActive,
    };
  }

  async updateService(id: number, dto: UpdateServiceDto) {
    const srv = await this.serviceRepo.findOne({ where: { id } });
    if (!srv) {
      throw new AppException(
        ERROR_CODES.SRV_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy dịch vụ',
      );
    }
    if (dto.name !== undefined) srv.name = dto.name.trim();
    if (dto.unitType !== undefined) srv.unitType = dto.unitType;
    if (dto.unitPrice !== undefined) srv.unitPrice = dto.unitPrice;
    if (dto.description !== undefined) srv.description = dto.description;
    const saved = await this.serviceRepo.save(srv);
    return {
      id: Number(saved.id),
      name: saved.name,
      unitType: saved.unitType,
      unitPrice: Number(saved.unitPrice),
      description: saved.description,
      isActive: saved.isActive,
    };
  }

  async deleteService(id: number) {
    const srv = await this.serviceRepo.findOne({ where: { id } });
    if (!srv) {
      throw new AppException(
        ERROR_CODES.SRV_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy dịch vụ',
      );
    }
    srv.isActive = false;
    await this.serviceRepo.save(srv);
    return { id: Number(srv.id), isActive: false };
  }
}
