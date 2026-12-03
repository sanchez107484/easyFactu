import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, timingSafeEqual } from 'crypto';
import type { IncomingMessage } from 'http';

/**
 * Read-only access for n8n. Kept apart from PARTNER_SECRET on purpose: that key
 * can also delete tenants, and n8n stores its credentials and execution logs.
 */
@Injectable()
export class N8nApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<IncomingMessage>();
    const givenKey = request.headers['x-api-key'];
    const expectedKey = this.config.get<string>('N8N_API_KEY');

    if (!expectedKey || typeof givenKey !== 'string' || !keysMatch(givenKey, expectedKey)) {
      throw new UnauthorizedException('Invalid API key');
    }
    return true;
  }
}

/** Hashing first gives equal lengths, so the comparison time reveals nothing. */
function keysMatch(given: string, expected: string): boolean {
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(given), digest(expected));
}
