import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { EmailPreferencesService } from '../email-preferences/email-preferences.service';
import type { LifecycleQueryDto } from './dto/lifecycle-query.dto';
import type { NewSignupsQueryDto } from './dto/new-signups-query.dto';
import {
  partnerUserSelect,
  toPartnerUser,
  type PartnerUser,
  type PartnerUserRow,
} from './partner-user.mapper';

export const NEW_SIGNUPS_PAGE_SIZE = 50;

/**
 * Candidate windows. n8n decides which email each user gets (3/7/14 days without
 * coming back, 30/45 days inactive); these bounds only keep the list finite, with
 * room for the sequence to finish even if n8n stops for a few days.
 */
export const LIFECYCLE_WINDOWS = {
  neverReturned: { minDays: 3, maxDays: 60 },
  inactive: { minDays: 30, maxDays: 120 },
} as const;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Users who finished signing up themselves; agency invitations not yet accepted stay out. */
const ACTIVATED_USERS: Prisma.UserWhereInput = { isActive: true, passwordHash: { not: null } };

@Injectable()
export class PartnerLifecycleService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailPreferences: EmailPreferencesService
  ) {}

  async findNewSignups({ since, afterId }: NewSignupsQueryDto) {
    const sinceDate = new Date(since);
    const rows = await this.prisma.user.findMany({
      where: {
        ...ACTIVATED_USERS,
        OR: buildAfterCursor(sinceDate, afterId),
      },
      select: partnerUserSelect,
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: NEW_SIGNUPS_PAGE_SIZE + 1,
    });

    const hasMore = rows.length > NEW_SIGNUPS_PAGE_SIZE;
    const signups = this.toPartnerUsers(rows.slice(0, NEW_SIGNUPS_PAGE_SIZE));
    const last = signups.at(-1);
    return {
      signups,
      hasMore,
      next: last ? { since: last.createdAt, afterId: last.id } : null,
    };
  }

  async findLifecycleCandidates({ page, limit }: LifecycleQueryDto) {
    const where = buildLifecycleWhere(new Date());
    const [total, rows] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        select: partnerUserSelect,
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        take: limit,
        skip: (page - 1) * limit,
      }),
    ]);
    return { users: this.toPartnerUsers(rows), meta: { total, page, limit } };
  }

  private toPartnerUsers(rows: PartnerUserRow[]): PartnerUser[] {
    const now = new Date();
    return rows.map((row) =>
      toPartnerUser(row, this.emailPreferences.buildUnsubscribeUrl(row.id), now)
    );
  }
}

function buildAfterCursor(since: Date, afterId: string | undefined): Prisma.UserWhereInput[] {
  const strictlyAfter: Prisma.UserWhereInput = { createdAt: { gt: since } };
  return afterId ? [strictlyAfter, { createdAt: since, id: { gt: afterId } }] : [strictlyAfter];
}

function daysAgo(days: number, now: Date): Date {
  return new Date(now.getTime() - days * DAY_MS);
}

export function buildLifecycleWhere(now: Date): Prisma.UserWhereInput {
  const { neverReturned, inactive } = LIFECYCLE_WINDOWS;
  return {
    ...ACTIVATED_USERS,
    marketingOptOutAt: null,
    OR: [
      {
        firstReturnAt: null,
        createdAt: {
          lte: daysAgo(neverReturned.minDays, now),
          gte: daysAgo(neverReturned.maxDays, now),
        },
      },
      {
        firstReturnAt: { not: null },
        lastActiveAt: { lte: daysAgo(inactive.minDays, now), gte: daysAgo(inactive.maxDays, now) },
      },
    ],
  };
}
