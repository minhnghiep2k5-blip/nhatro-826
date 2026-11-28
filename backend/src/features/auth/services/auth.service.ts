import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { Role } from '../../../shared/enums';
import { AppException } from '../../../shared/exceptions/app.exception';
import {
  generateRandomToken,
  hashPassword,
  sha256,
  verifyPassword,
} from '../../../shared/utils/hash.util';
import { MailService } from '../../../core/mail/mail.service';
import { UserEntity } from '../entities/user.entity';
import { PasswordResetTokenRepository } from '../repositories/password-reset-token.repository';
import { RefreshTokenRepository } from '../repositories/refresh-token.repository';
import { RoleRepository } from '../repositories/role.repository';
import { UserRepository } from '../repositories/user.repository';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { ChangePasswordDto } from '../dto/change-password.dto';
import { ForgotPasswordDto, ResetPasswordDto } from '../dto/reset-password.dto';

export interface SessionMeta {
  ipAddress?: string;
  userAgent?: string;
}

export interface AuthUserResponse {
  id: number;
  email: string;
  fullName: string;
  phone: string | null;
  role: Role;
  avatarUrl: string | null;
  isTenant: boolean;
  tenantId: number | null;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly userRepo: UserRepository,
    private readonly roleRepo: RoleRepository,
    private readonly refreshTokenRepo: RefreshTokenRepository,
    private readonly resetTokenRepo: PasswordResetTokenRepository,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly mailService: MailService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const existingEmail = await this.userRepo.findByEmail(email);
    if (existingEmail) {
      throw new AppException(
        ERROR_CODES.AUTH_005,
        HttpStatus.CONFLICT,
        'Email đã được sử dụng',
      );
    }

    if (dto.phone) {
      const existingPhone = await this.userRepo.findByPhone(dto.phone);
      if (existingPhone) {
        throw new AppException(
          ERROR_CODES.AUTH_006,
          HttpStatus.CONFLICT,
          'Số điện thoại đã được sử dụng',
        );
      }
    }

    const customerRole = await this.roleRepo.findByName(Role.CUSTOMER);
    if (!customerRole) {
      throw new AppException(
        ERROR_CODES.SYS_001,
        HttpStatus.INTERNAL_SERVER_ERROR,
        'Chưa khởi tạo vai trò người dùng (customer)',
      );
    }

    const passwordHash = await hashPassword(dto.password);
    const user = this.userRepo.create({
      roleId: customerRole.id,
      role: customerRole,
      email,
      phone: dto.phone ?? null,
      passwordHash,
      fullName: dto.fullName.trim(),
      isActive: true,
    });
    const saved = await this.userRepo.save(user);

    return {
      id: Number(saved.id),
      email: saved.email,
      fullName: saved.fullName,
      phone: saved.phone,
      role: customerRole.name,
    };
  }

  async login(dto: LoginDto, meta: SessionMeta) {
    const user = await this.userRepo.findByEmail(
      dto.email.trim().toLowerCase(),
    );
    if (!user) {
      throw new AppException(
        ERROR_CODES.AUTH_001,
        HttpStatus.UNAUTHORIZED,
        'Email hoặc mật khẩu không đúng',
      );
    }

    if (!user.isActive) {
      throw new AppException(
        ERROR_CODES.AUTH_007,
        HttpStatus.FORBIDDEN,
        'Tài khoản đã bị khóa, vui lòng liên hệ chủ trọ',
      );
    }

    const valid = await verifyPassword(dto.password, user.passwordHash);
    if (!valid) {
      throw new AppException(
        ERROR_CODES.AUTH_001,
        HttpStatus.UNAUTHORIZED,
        'Email hoặc mật khẩu không đúng',
      );
    }

    user.lastLoginAt = new Date();
    await this.userRepo.save(user);

    const { accessToken, refreshToken } = await this.issueTokens(user, meta);
    const userPayload = await this.buildAuthUserResponse(user);

    return { accessToken, refreshToken, user: userPayload };
  }

  async refresh(rawRefreshToken: string | undefined, meta: SessionMeta) {
    if (!rawRefreshToken) {
      throw new AppException(
        ERROR_CODES.AUTH_003,
        HttpStatus.UNAUTHORIZED,
        'Không tìm thấy refresh token',
      );
    }

    const tokenHash = sha256(rawRefreshToken);
    const stored = await this.refreshTokenRepo.findByTokenHash(tokenHash);

    if (!stored || stored.isRevoked || stored.expiresAt <= new Date()) {
      throw new AppException(
        ERROR_CODES.AUTH_002,
        HttpStatus.UNAUTHORIZED,
        'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại',
      );
    }

    if (!stored.user.isActive) {
      throw new AppException(
        ERROR_CODES.AUTH_007,
        HttpStatus.FORBIDDEN,
        'Tài khoản đã bị khóa',
      );
    }

    // Rotate refresh token
    stored.isRevoked = true;
    await this.refreshTokenRepo.save(stored);

    const { accessToken, refreshToken } = await this.issueTokens(
      stored.user,
      meta,
    );
    const userPayload = await this.buildAuthUserResponse(stored.user);

    return { accessToken, refreshToken, user: userPayload };
  }

  async logout(
    rawRefreshToken: string | undefined,
  ): Promise<{ message: string }> {
    if (rawRefreshToken) {
      await this.refreshTokenRepo.revokeByTokenHash(sha256(rawRefreshToken));
    }
    return { message: 'Đăng xuất thành công' };
  }

  async logoutAll(userId: number): Promise<{ message: string }> {
    await this.refreshTokenRepo.revokeAllForUser(userId);
    return { message: 'Đã đăng xuất khỏi tất cả thiết bị' };
  }

  async getMe(userId: number): Promise<AuthUserResponse> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new AppException(
        ERROR_CODES.USER_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy người dùng',
      );
    }
    return this.buildAuthUserResponse(user);
  }

  async changePassword(
    userId: number,
    dto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new AppException(
        ERROR_CODES.USER_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy người dùng',
      );
    }

    const valid = await verifyPassword(dto.currentPassword, user.passwordHash);
    if (!valid) {
      throw new AppException(
        ERROR_CODES.AUTH_009,
        HttpStatus.BAD_REQUEST,
        'Mật khẩu hiện tại không đúng',
      );
    }

    user.passwordHash = await hashPassword(dto.newPassword);
    await this.userRepo.save(user);
    await this.refreshTokenRepo.revokeAllForUser(userId);

    return { message: 'Đổi mật khẩu thành công, vui lòng đăng nhập lại' };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    const user = await this.userRepo.findByEmail(
      dto.email.trim().toLowerCase(),
    );
    if (user && user.isActive) {
      const rawToken = generateRandomToken(32);
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
      const record = this.resetTokenRepo.create({
        userId: user.id,
        tokenHash: sha256(rawToken),
        expiresAt,
      });
      await this.resetTokenRepo.save(record);
      await this.mailService.sendPasswordResetEmail(
        user.email,
        user.fullName,
        rawToken,
      );
    }
    return {
      message:
        'Nếu email tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu đã được gửi',
    };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const tokenHash = sha256(dto.token);
    const record = await this.resetTokenRepo.findByTokenHash(tokenHash);

    if (!record || record.usedAt || record.expiresAt <= new Date()) {
      throw new AppException(
        ERROR_CODES.AUTH_008,
        HttpStatus.BAD_REQUEST,
        'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn',
      );
    }

    record.user.passwordHash = await hashPassword(dto.newPassword);
    await this.userRepo.save(record.user);

    record.usedAt = new Date();
    await this.resetTokenRepo.save(record);
    await this.refreshTokenRepo.revokeAllForUser(Number(record.userId));

    return { message: 'Đặt lại mật khẩu thành công' };
  }

  async getSessions(userId: number) {
    const sessions = await this.refreshTokenRepo.findActiveByUser(userId);
    return sessions.map((s) => ({
      id: Number(s.id),
      deviceName: s.deviceName,
      ipAddress: s.ipAddress,
      userAgent: s.userAgent,
      expiresAt: s.expiresAt,
      createdAt: s.createdAt,
    }));
  }

  async revokeSession(
    userId: number,
    sessionId: number,
  ): Promise<{ message: string }> {
    const revoked = await this.refreshTokenRepo.revokeById(sessionId, userId);
    if (!revoked) {
      throw new AppException(
        ERROR_CODES.SYS_003,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy phiên đăng nhập',
      );
    }
    return { message: 'Đã thu hồi phiên đăng nhập' };
  }

  private async issueTokens(user: UserEntity, meta: SessionMeta) {
    const payload = {
      sub: Number(user.id),
      email: user.email,
      role: user.role.name,
    };
    const accessToken = await this.jwtService.signAsync(payload);
    const rawRefreshToken = generateRandomToken(48);

    const refreshDays = 7;
    const expiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);
    const ua = meta.userAgent?.slice(0, 255) ?? null;

    const refreshRecord = this.refreshTokenRepo.create({
      userId: user.id,
      tokenHash: sha256(rawRefreshToken),
      deviceName: ua ? ua.slice(0, 100) : 'Web Browser',
      ipAddress: meta.ipAddress?.slice(0, 45) ?? null,
      userAgent: ua,
      expiresAt,
      isRevoked: false,
    });
    await this.refreshTokenRepo.save(refreshRecord);

    this.logger.log(`Issued tokens for userId=${user.id}`);
    return { accessToken, refreshToken: rawRefreshToken };
  }

  private async buildAuthUserResponse(
    user: UserEntity,
  ): Promise<AuthUserResponse> {
    const tenantStatus = await this.userRepo.getTenantStatusForUser(
      Number(user.id),
    );
    return {
      id: Number(user.id),
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role.name,
      avatarUrl: user.avatarUrl,
      isTenant: tenantStatus.isTenant,
      tenantId: tenantStatus.tenantId,
    };
  }
}
