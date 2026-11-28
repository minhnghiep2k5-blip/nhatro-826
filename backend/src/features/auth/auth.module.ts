import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { StringValue } from 'ms';
import { AdminUsersController } from './controllers/admin-users.controller';
import { AuthController } from './controllers/auth.controller';
import { PasswordResetTokenEntity } from './entities/password-reset-token.entity';
import { RefreshTokenEntity } from './entities/refresh-token.entity';
import { RoleEntity } from './entities/role.entity';
import { UserEntity } from './entities/user.entity';
import { PasswordResetTokenRepository } from './repositories/password-reset-token.repository';
import { RefreshTokenRepository } from './repositories/refresh-token.repository';
import { RoleRepository } from './repositories/role.repository';
import { UserRepository } from './repositories/user.repository';
import { AuthService } from './services/auth.service';
import { UserService } from './services/user.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>(
          'jwt.accessSecret',
          'change-me-access-secret',
        ),
        signOptions: {
          expiresIn: config.get<string>(
            'jwt.accessExpiresIn',
            '15m',
          ) as StringValue,
        },
      }),
    }),
    TypeOrmModule.forFeature([
      RoleEntity,
      UserEntity,
      RefreshTokenEntity,
      PasswordResetTokenEntity,
    ]),
  ],
  controllers: [AuthController, AdminUsersController],
  providers: [
    RoleRepository,
    UserRepository,
    RefreshTokenRepository,
    PasswordResetTokenRepository,
    JwtStrategy,
    AuthService,
    UserService,
  ],
  exports: [UserService, AuthService],
})
export class AuthModule {}
