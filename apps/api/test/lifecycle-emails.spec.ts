import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { computeActivityUpdate, type UserActivityState } from '../src/modules/auth/user-activity';
import {
  createUnsubscribeToken,
  readUnsubscribeToken,
} from '../src/modules/email-preferences/unsubscribe-token';
import { N8nApiKeyGuard } from '../src/modules/partner/n8n-api-key.guard';
import { buildLifecycleWhere } from '../src/modules/partner/partner-lifecycle.service';

const at = (iso: string) => new Date(iso);

function signedUpAt(iso: string, overrides: Partial<UserActivityState> = {}): UserActivityState {
  return {
    createdAt: at(iso),
    emailVerifiedAt: null,
    lastActiveAt: at(iso),
    firstReturnAt: null,
    ...overrides,
  };
}

describe('computeActivityUpdate — has the user come back?', () => {
  it('does not count working on for 40 minutes right after signing up', () => {
    const user = signedUpAt('2026-12-01T10:00:00Z', { lastActiveAt: at('2026-12-01T10:30:00Z') });
    const update = computeActivityUpdate(user, 'refresh', at('2026-12-01T10:40:00Z'));
    expect(update.firstReturnAt).toBeUndefined();
  });

  it('counts a new session later the same day', () => {
    const user = signedUpAt('2026-12-01T10:00:00Z', { lastActiveAt: at('2026-12-01T10:40:00Z') });
    const update = computeActivityUpdate(user, 'refresh', at('2026-12-01T17:00:00Z'));
    expect(update.firstReturnAt).toEqual(at('2026-12-01T17:00:00Z'));
  });

  it('counts a login the next day', () => {
    const user = signedUpAt('2026-12-01T10:00:00Z');
    const update = computeActivityUpdate(user, 'login', at('2026-12-02T09:00:00Z'));
    expect(update.firstReturnAt).toEqual(at('2026-12-02T09:00:00Z'));
  });

  it('does not count the login right after verifying the email hours later', () => {
    const user = signedUpAt('2026-12-01T10:00:00Z', {
      emailVerifiedAt: at('2026-12-01T15:00:00Z'),
    });
    const update = computeActivityUpdate(user, 'login', at('2026-12-01T15:05:00Z'));
    expect(update.firstReturnAt).toBeUndefined();
  });

  it('does not count a long session that never had a one hour gap', () => {
    const user = signedUpAt('2026-12-01T10:00:00Z', { lastActiveAt: at('2026-12-01T11:50:00Z') });
    const update = computeActivityUpdate(user, 'refresh', at('2026-12-01T12:05:00Z'));
    expect(update.firstReturnAt).toBeUndefined();
    expect(update.lastActiveAt).toEqual(at('2026-12-01T12:05:00Z'));
  });

  it('keeps the first return date once it is set', () => {
    const user = signedUpAt('2026-11-01T10:00:00Z', { firstReturnAt: at('2026-11-02T10:00:00Z') });
    const update = computeActivityUpdate(user, 'login', at('2026-12-01T10:00:00Z'));
    expect(update).toEqual({ lastActiveAt: at('2026-12-01T10:00:00Z') });
  });
});

describe('unsubscribe token', () => {
  const secret = 'test-secret';
  const userId = '0b8f6c2e-3d1a-4f5b-9c7d-2a1e4b6c8d90';

  it('gives back the user it was issued for', () => {
    expect(readUnsubscribeToken(createUnsubscribeToken(userId, secret), secret)).toBe(userId);
  });

  it('rejects a token for another user built by changing the id', () => {
    const [, signature] = createUnsubscribeToken(userId, secret).split('.');
    const forged = `11111111-1111-1111-1111-111111111111.${signature}`;
    expect(readUnsubscribeToken(forged, secret)).toBeNull();
  });

  it('rejects tokens signed with another secret or malformed', () => {
    expect(readUnsubscribeToken(createUnsubscribeToken(userId, 'other'), secret)).toBeNull();
    expect(readUnsubscribeToken('no-separator', secret)).toBeNull();
    expect(readUnsubscribeToken(`${userId}.`, secret)).toBeNull();
  });
});

describe('N8nApiKeyGuard', () => {
  const contextWith = (headers: Record<string, string>) =>
    ({ switchToHttp: () => ({ getRequest: () => ({ headers }) }) }) as unknown as ExecutionContext;
  const guardWith = (key: string | undefined) =>
    new N8nApiKeyGuard({ get: () => key } as unknown as ConfigService);

  it('lets the right key through', () => {
    expect(guardWith('k3y').canActivate(contextWith({ 'x-api-key': 'k3y' }))).toBe(true);
  });

  it.each([
    ['a wrong key', 'k3y', { 'x-api-key': 'nope' }],
    ['no header', 'k3y', {}],
    ['the key in Authorization instead', 'k3y', { authorization: 'Bearer k3y' }],
    ['no key configured on the server', undefined, { 'x-api-key': '' }],
  ])('returns 401 with %s', (_case, configured, headers) => {
    expect(() => guardWith(configured).canActivate(contextWith(headers))).toThrow(
      UnauthorizedException
    );
  });
});

describe('buildLifecycleWhere', () => {
  it('asks for never-returned users 3–60 days old and returned users inactive 30–120 days', () => {
    const where = buildLifecycleWhere(at('2026-12-03T00:00:00Z'));
    expect(where.marketingOptOutAt).toBeNull();
    expect(where.OR).toEqual([
      {
        firstReturnAt: null,
        createdAt: { lte: at('2026-11-30T00:00:00Z'), gte: at('2026-10-04T00:00:00Z') },
      },
      {
        firstReturnAt: { not: null },
        lastActiveAt: { lte: at('2026-11-03T00:00:00Z'), gte: at('2026-08-05T00:00:00Z') },
      },
    ]);
  });
});
