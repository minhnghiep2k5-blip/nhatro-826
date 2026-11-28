import { HttpStatus, Injectable } from '@nestjs/common';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { AppException } from '../../../shared/exceptions/app.exception';
import { CreateAmenityDto, UpdateAmenityDto } from '../dto/amenity.dto';
import { AmenityRepository } from '../repositories/amenity.repository';

@Injectable()
export class AmenityService {
  constructor(private readonly amenityRepo: AmenityRepository) {}

  async findAllPublic() {
    const items = await this.amenityRepo.findAllActive();
    return items.map((a) => ({
      id: Number(a.id),
      name: a.name,
      icon: a.icon,
    }));
  }

  async findAllAdmin() {
    const items = await this.amenityRepo.findAllAdmin();
    return items.map((a) => ({
      id: Number(a.id),
      name: a.name,
      icon: a.icon,
      isActive: a.isActive,
    }));
  }

  async create(dto: CreateAmenityDto) {
    const existing = await this.amenityRepo.findByName(dto.name.trim());
    if (existing) {
      if (!existing.isActive) {
        existing.isActive = true;
        existing.icon = dto.icon ?? existing.icon;
        const restored = await this.amenityRepo.save(existing);
        return {
          id: Number(restored.id),
          name: restored.name,
          icon: restored.icon,
          isActive: restored.isActive,
        };
      }
      throw new AppException(
        ERROR_CODES.SYS_002,
        HttpStatus.CONFLICT,
        'Tên tiện ích đã tồn tại',
      );
    }

    const created = this.amenityRepo.create({
      name: dto.name.trim(),
      icon: dto.icon ?? null,
      isActive: true,
    });
    const saved = await this.amenityRepo.save(created);
    return {
      id: Number(saved.id),
      name: saved.name,
      icon: saved.icon,
      isActive: saved.isActive,
    };
  }

  async update(id: number, dto: UpdateAmenityDto) {
    const amenity = await this.amenityRepo.findById(id);
    if (!amenity) {
      throw new AppException(
        ERROR_CODES.ROOM_007,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy tiện ích',
      );
    }

    if (dto.name !== undefined) amenity.name = dto.name.trim();
    if (dto.icon !== undefined) amenity.icon = dto.icon;
    if (dto.isActive !== undefined) amenity.isActive = dto.isActive;

    const saved = await this.amenityRepo.save(amenity);
    return {
      id: Number(saved.id),
      name: saved.name,
      icon: saved.icon,
      isActive: saved.isActive,
    };
  }

  async softDelete(id: number) {
    const amenity = await this.amenityRepo.findById(id);
    if (!amenity) {
      throw new AppException(
        ERROR_CODES.ROOM_007,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy tiện ích',
      );
    }
    amenity.isActive = false;
    await this.amenityRepo.save(amenity);
    return { id: Number(amenity.id), isActive: false };
  }
}
