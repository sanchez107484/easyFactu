import { createHmac, timingSafeEqual } from 'crypto';

/**
 * Unsubscribe links never expire, so the token is a signature over the user id
 * instead of a stored random value: `<userId>.<base64url HMAC-SHA256>`.
 */
const TOKEN_PURPOSE = 'marketing-unsubscribe';

function sign(userId: string, secret: string): string {
  return createHmac('sha256', secret).update(`${TOKEN_PURPOSE}:${userId}`).digest('base64url');
}

export function createUnsubscribeToken(userId: string, secret: string): string {
  return `${userId}.${sign(userId, secret)}`;
}

/** Returns the user id the token was issued for, or null if it is not valid. */
export function readUnsubscribeToken(token: string, secret: string): string | null {
  const separator = token.lastIndexOf('.');
  if (separator <= 0) return null;
  const userId = token.slice(0, separator);
  const given = Buffer.from(token.slice(separator + 1));
  const expected = Buffer.from(sign(userId, secret));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return userId;
}
