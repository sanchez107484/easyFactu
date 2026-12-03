/**
 * Session and "came back" tracking used by the lifecycle emails sent from n8n.
 *
 * A session starts with a login, or with any activity after a gap of at least
 * SESSION_GAP_MS. A user has "come back" the first time a session starts at
 * least SESSION_GAP_MS after signing up, except sessions that start within
 * SESSION_GAP_MS of verifying the email: activating the account is still part
 * of signing up.
 */
export const SESSION_GAP_MS = 60 * 60 * 1000;

export interface UserActivityState {
  createdAt: Date;
  emailVerifiedAt: Date | null;
  lastActiveAt: Date | null;
  firstReturnAt: Date | null;
}

export type ActivityKind = 'login' | 'refresh';

export interface UserActivityUpdate {
  lastActiveAt: Date;
  firstReturnAt?: Date;
}

function startsNewSession(state: UserActivityState, kind: ActivityKind, now: Date): boolean {
  if (kind === 'login' || !state.lastActiveAt) return true;
  return now.getTime() - state.lastActiveAt.getTime() >= SESSION_GAP_MS;
}

function isPartOfSignup(state: UserActivityState, now: Date): boolean {
  const sinceSignup = now.getTime() - state.createdAt.getTime();
  if (sinceSignup < SESSION_GAP_MS) return true;
  if (!state.emailVerifiedAt) return false;
  const sinceVerification = now.getTime() - state.emailVerifiedAt.getTime();
  return sinceVerification >= 0 && sinceVerification < SESSION_GAP_MS;
}

export function computeActivityUpdate(
  state: UserActivityState,
  kind: ActivityKind,
  now: Date = new Date()
): UserActivityUpdate {
  const hasComeBack =
    !state.firstReturnAt && startsNewSession(state, kind, now) && !isPartOfSignup(state, now);
  return hasComeBack ? { lastActiveAt: now, firstReturnAt: now } : { lastActiveAt: now };
}
