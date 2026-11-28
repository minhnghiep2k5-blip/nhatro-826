import {
  CanActivate,
  ExecutionContext,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Request } from 'express';
import { ERROR_CODES } from '../constants/error-codes';
import { ResolvedTenant } from '../decorators/current-tenant.decorator';
import { AppException } from '../exceptions/app.exception';
import { JwtUser } from '../types';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private readonly dataSource: DataSource) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context
      .switchToHttp()
      .getRequest<Request & { user?: JwtUser; tenant?: ResolvedTenant }>();
    const user = req.user;
    if (!user) {
      throw new AppException(
        ERROR_CODES.AUTH_003,
        HttpStatus.UNAUTHORIZED,
        'Vui lòng đăng nhập',
      );
    }

    const rows: unknown = await this.dataSource.query(
      `SELECT id, user_id AS userId, full_name AS fullName FROM tenants WHERE user_id = ? AND is_active = TRUE LIMIT 1`,
      [user.id],
    );
    const tenant = (
      rows as Array<{
        id: number | string;
        userId: number | string;
        fullName: string;
      }>
    )[0];

    if (!tenant) {
      throw new AppException(
        ERROR_CODES.TEN_005,
        HttpStatus.NOT_FOUND,
        'Tài khoản chưa được liên kết với hồ sơ khách thuê',
      );
    }

    req.tenant = {
      id: Number(tenant.id),
      userId: Number(tenant.userId),
      fullName: tenant.fullName,
    };
    return true;
  }
}
