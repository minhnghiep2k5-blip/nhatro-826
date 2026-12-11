import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Role } from '../../../shared/enums';
import { JwtUser } from '../../../shared/types';
import { UserRepository } from '../repositories/user.repository';

interface JwtPayload {
  sub: number;
  email: string;
  role: Role;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly users: UserRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>(
        'jwt.accessSecret',
        'change-me-access-secret',
      ),
    });
  }

  async validate(payload: JwtPayload): Promise<JwtUser> {
    const user = await this.users.findById(Number(payload.sub));
    if (!user?.isActive) throw new UnauthorizedException();
    return {
      id: Number(user.id),
      email: user.email,
      role: user.role.name,
    };
  }
}
