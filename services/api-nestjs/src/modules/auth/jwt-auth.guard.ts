import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';
import jwt from 'jsonwebtoken';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing Bearer token');
    }

    const token = authHeader.slice('Bearer '.length);

    const secret = this.config.get<string>('JWT_ACCESS_SECRET');
    if (!secret || secret.trim().length === 0) {
      throw new UnauthorizedException('JWT access secret not configured');
    }


    try {
      const issuer = this.config.get<string>('JWT_ISSUER');
      const audience = this.config.get<string>('JWT_AUDIENCE');

      const payload = jwt.verify(token, secret, {
        issuer: issuer || undefined,
        audience: audience || undefined,
      }) as any;

      // Enforce exp claim present (jwt.verify will check exp only if present)
      if (!payload || typeof payload !== 'object' || !('exp' in payload)) {
        throw new UnauthorizedException('Invalid access token');
      }

      (req as any).user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Invalid/expired access token');
    }

  }
}

