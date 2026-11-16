import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';

@Injectable()
export class WriteKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const expectedKey = this.config.get<string>('CHINOOK_WRITE_KEY');
    const request = context.switchToHttp().getRequest<Request>();
    const authorization = request.header('authorization');
    const suppliedKey = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

    if (!expectedKey || !suppliedKey || !this.matches(suppliedKey, expectedKey)) {
      throw new UnauthorizedException('Se requiere una clave válida para modificar el catálogo.');
    }
    return true;
  }

  private matches(supplied: string, expected: string): boolean {
    const suppliedBuffer = Buffer.from(supplied);
    const expectedBuffer = Buffer.from(expected);
    return suppliedBuffer.length === expectedBuffer.length
      && timingSafeEqual(suppliedBuffer, expectedBuffer);
  }
}
