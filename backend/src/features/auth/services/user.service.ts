import { HttpStatus, Injectable } from '@nestjs/common';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { AppException } from '../../../shared/exceptions/app.exception';
import { buildPaginatedResult } from '../../../shared/utils/pagination.util';
import { StorageService } from '../../../core/storage/storage.service';
import { RefreshTokenRepository } from '../repositories/refresh-token.repository';
import { UserRepository } from '../repositories/user.repository';
import { QueryUsersDto, UpdateProfileDto } from '../dto/update-profile.dto';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly refreshTokenRepo: RefreshTokenRepository,
    private readonly storageService: StorageService,
  ) {}

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new AppException(
        ERROR_CODES.USER_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy người dùng',
      );
    }

    if (dto.phone && dto.phone !== user.phone) {
      const existing = await this.userRepo.findByPhone(dto.phone);
      if (existing && Number(existing.id) !== Number(userId)) {
        throw new AppException(
          ERROR_CODES.AUTH_006,
          HttpStatus.CONFLICT,
          'Số điện thoại đã được sử dụng',
        );
      }
      user.phone = dto.phone;
    }

    if (dto.fullName !== undefined) {
      user.fullName = dto.fullName.trim();
    }

    const saved = await this.userRepo.save(user);
    return {
      id: Number(saved.id),
      email: saved.email,
      fullName: saved.fullName,
      phone: saved.phone,
      avatarUrl: saved.avatarUrl,
      role: saved.role.name,
    };
  }

  async uploadAvatar(userId: number, file: Express.Multer.File) {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new AppException(
        ERROR_CODES.USER_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy người dùng',
      );
    }

    const avatarUrl = await this.storageService.savePublicImage(
      file,
      'avatars',
      400,
    );
    user.avatarUrl = avatarUrl;
    await this.userRepo.save(user);

    return { avatarUrl };
  }

  async findAllAdmin(query: QueryUsersDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const [users, total] = await this.userRepo.findAllAdmin(query);
    const items = users.map((u) => ({
      id: Number(u.id),
      email: u.email,
      phone: u.phone,
      fullName: u.fullName,
      avatarUrl: u.avatarUrl,
      role: u.role.name,
      isActive: u.isActive,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
    }));
    return buildPaginatedResult(items, page, limit, total);
  }

  async findOneAdmin(id: number) {
    const user = await this.userRepo.findById(id);
    if (!user) {
      throw new AppException(
        ERROR_CODES.USER_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy người dùng',
      );
    }
    const tenantStatus = await this.userRepo.getTenantStatusForUser(
      Number(user.id),
    );
    return {
      id: Number(user.id),
      email: user.email,
      phone: user.phone,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      role: user.role.name,
      isActive: user.isActive,
      isTenant: tenantStatus.isTenant,
      tenantId: tenantStatus.tenantId,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
    };
  }

  async updateStatus(id: number, isActive: boolean, adminId: number) {
    if (Number(id) === Number(adminId)) {
      throw new AppException(
        ERROR_CODES.USER_002,
        HttpStatus.BAD_REQUEST,
        'Không thể tự khóa tài khoản của chính mình',
      );
    }

    const user = await this.userRepo.findById(id);
    if (!user) {
      throw new AppException(
        ERROR_CODES.USER_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy người dùng',
      );
    }

    user.isActive = isActive;
    await this.userRepo.save(user);

    if (!isActive) {
      await this.refreshTokenRepo.revokeAllForUser(Number(user.id));
    }

    return {
      id: Number(user.id),
      isActive: user.isActive,
    };
  }

  findAdminUserIds(): Promise<number[]> {
    return this.userRepo.findAdminUserIds();
  }
}
