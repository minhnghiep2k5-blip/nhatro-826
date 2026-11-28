import { HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { Role } from '../../../shared/enums';
import { hashPassword } from '../../../shared/utils/hash.util';
import { MailService } from '../../../core/mail/mail.service';
import { PasswordResetTokenEntity } from '../entities/password-reset-token.entity';
import { RefreshTokenEntity } from '../entities/refresh-token.entity';
import { UserEntity } from '../entities/user.entity';
import { PasswordResetTokenRepository } from '../repositories/password-reset-token.repository';
import { RefreshTokenRepository } from '../repositories/refresh-token.repository';
import { RoleRepository } from '../repositories/role.repository';
import { UserRepository } from '../repositories/user.repository';
import { AuthService } from '../services/auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let userRepo: jest.Mocked<UserRepository>;
  let roleRepo: jest.Mocked<RoleRepository>;
  let refreshTokenSaveMock: jest.Mock;
  let refreshTokenRepo: jest.Mocked<RefreshTokenRepository>;
  let resetTokenRepo: jest.Mocked<PasswordResetTokenRepository>;
  let jwtService: jest.Mocked<JwtService>;
  let configService: jest.Mocked<ConfigService>;
  let mailService: jest.Mocked<MailService>;

  beforeEach(() => {
    userRepo = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findByPhone: jest.fn(),
      create: jest.fn((d: Partial<UserEntity>) => d as UserEntity),
      save: jest.fn((u: UserEntity) =>
        Promise.resolve({ ...u, id: u.id ?? 1 } as UserEntity),
      ),
      findAllAdmin: jest.fn(),
      getTenantStatusForUser: jest.fn().mockResolvedValue({
        isTenant: false,
        tenantId: null,
      }),
      findAdminUserIds: jest.fn(),
    } as unknown as jest.Mocked<UserRepository>;

    roleRepo = {
      findByName: jest.fn(),
    } as unknown as jest.Mocked<RoleRepository>;

    refreshTokenSaveMock = jest.fn((d: RefreshTokenEntity) =>
      Promise.resolve(d),
    );
    refreshTokenRepo = {
      create: jest.fn(
        (d: Partial<RefreshTokenEntity>) => d as RefreshTokenEntity,
      ),
      save: refreshTokenSaveMock,
      findByTokenHash: jest.fn(),
      findActiveByUser: jest.fn(),
      revokeById: jest.fn(),
      revokeByTokenHash: jest.fn(),
      revokeAllForUser: jest.fn(),
    } as unknown as jest.Mocked<RefreshTokenRepository>;

    resetTokenRepo = {
      create: jest.fn(
        (d: Partial<PasswordResetTokenEntity>) => d as PasswordResetTokenEntity,
      ),
      save: jest.fn((d: PasswordResetTokenEntity) => Promise.resolve(d)),
      findByTokenHash: jest.fn(),
    } as unknown as jest.Mocked<PasswordResetTokenRepository>;

    jwtService = {
      signAsync: jest.fn().mockResolvedValue('mock-access-token'),
    } as unknown as jest.Mocked<JwtService>;

    configService = {
      get: jest.fn(),
    } as unknown as jest.Mocked<ConfigService>;

    mailService = {
      sendPasswordResetEmail: jest.fn(),
    } as unknown as jest.Mocked<MailService>;

    service = new AuthService(
      userRepo,
      roleRepo,
      refreshTokenRepo,
      resetTokenRepo,
      jwtService,
      configService,
      mailService,
    );
  });

  describe('register', () => {
    it('should throw AUTH_005 when email already exists', async () => {
      userRepo.findByEmail.mockResolvedValue({ id: 1 } as UserEntity);

      await expect(
        service.register({
          email: 'taken@example.com',
          password: 'Password123',
          fullName: 'Nguyen Van A',
        }),
      ).rejects.toMatchObject({
        code: ERROR_CODES.AUTH_005,
        status: HttpStatus.CONFLICT,
      });
    });

    it('should register a new customer successfully', async () => {
      userRepo.findByEmail.mockResolvedValue(null);
      roleRepo.findByName.mockResolvedValue({
        id: 2,
        name: Role.CUSTOMER,
        description: null,
      });

      const result = await service.register({
        email: 'new@example.com',
        password: 'Password123',
        fullName: 'Nguyen Van A',
        phone: '0901234567',
      });

      expect(result.email).toBe('new@example.com');
      expect(result.role).toBe(Role.CUSTOMER);
    });
  });

  describe('login', () => {
    it('should throw AUTH_007 when account is locked', async () => {
      userRepo.findByEmail.mockResolvedValue({
        id: 1,
        email: 'locked@example.com',
        isActive: false,
      } as UserEntity);

      await expect(
        service.login(
          { email: 'locked@example.com', password: 'Password123' },
          {},
        ),
      ).rejects.toMatchObject({
        code: ERROR_CODES.AUTH_007,
        status: HttpStatus.FORBIDDEN,
      });
    });

    it('should return accessToken, refreshToken, and user on valid login', async () => {
      const passwordHash = await hashPassword('Password123');
      userRepo.findByEmail.mockResolvedValue({
        id: 10,
        email: 'user@example.com',
        fullName: 'Nguyen Van A',
        phone: '0901234567',
        passwordHash,
        avatarUrl: null,
        isActive: true,
        role: { id: 2, name: Role.CUSTOMER, description: null },
      } as UserEntity);

      const res = await service.login(
        { email: 'user@example.com', password: 'Password123' },
        { ipAddress: '127.0.0.1' },
      );

      expect(res.accessToken).toBe('mock-access-token');
      expect(res.refreshToken).toBeTruthy();
      expect(res.user.email).toBe('user@example.com');
      expect(refreshTokenSaveMock).toHaveBeenCalledTimes(1);
    });
  });
});
