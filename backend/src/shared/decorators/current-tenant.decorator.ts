import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export interface ResolvedTenant {
  id: number;
  userId: number;
  fullName: string;
}

export const CurrentTenant = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): ResolvedTenant => {
    const req = ctx
      .switchToHttp()
      .getRequest<Request & { tenant?: ResolvedTenant }>();
    return req.tenant!;
  },
);
