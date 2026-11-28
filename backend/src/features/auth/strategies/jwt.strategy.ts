import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Role } from '../../../shared/enums';
import { JwtUser } from '../../../shared/types';

interface JwtPayload {
  sub: number;
  email: string;
  role: Role;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>(
        'jwt.accessSecret',
        'change-me-access-secret',
      ),
    });
  }

  validate(payload: JwtPayload): JwtUser {
    return {
      id: Number(payload.sub),
      email: payload.email,
      role: payload.role,
    };
  }
}
