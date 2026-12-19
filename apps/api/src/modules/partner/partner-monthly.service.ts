import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { madridDate } from '../../common/utils/madrid-date';
import { PrismaService } from '../../prisma/prisma.service';
import {
  buildMonthlyHistory,
  compareToDate,
  type MonthlyActiveRow,
  type MonthlyInvoicesRow,
  type MonthlyUsersRow,
} from './partner-monthly';
import { ISSUED_INVOICE_STATUSES } from './partner-user.mapper';

/** Days a new company has to issue its first invoice to count as activated. */
const ACTIVATION_DAYS = 30;

interface ActivationRow {
  currentTotal: number;
  currentActivated: number;
  previousTotal: number;
  previousActivated: number;
}

/** Timestamps are stored in UTC without time zone. */
const inMadrid = (column: Prisma.Sql) =>
  Prisma.sql`(${column} AT TIME ZONE 'UTC' AT TIME ZONE 'Europe/Madrid')`;

/**
 * Invoices really issued with the platform (aliases: i = invoices, t = tenants).
 * Invoices dated before the signup month come from assisted data migrations.
 */
const PLATFORM_INVOICE = Prisma.sql`
  i.status::text IN (${Prisma.join(ISSUED_INVOICE_STATUSES)})
  AND i.issue_date >= date_trunc('month', ${inMadrid(Prisma.sql`t.created_at`)})::date`;

@Injectable()
export class PartnerMonthlyService {
  constructor(private readonly prisma: PrismaService) {}

  async getMonthlyStats(now: Date) {
    const today = madridDate(now);
    const currentMonth = today.slice(0, 7);
    const [users, invoices, active, activation] = await Promise.all([
      this.findNewUsers(today),
      this.findIssuedInvoices(today),
      this.findActiveUsers(),
      this.findActivation(now),
    ]);
    return {
      monthly: buildMonthlyHistory(currentMonth, users, invoices, active),
      toDate: compareToDate(currentMonth, users, invoices),
      activation,
    };
  }

  /** Accounts created by an agency and never activated stay out. */
  private findNewUsers(today: string) {
    const createdAt = inMadrid(Prisma.sql`created_at`);
    return this.prisma.$queryRaw<MonthlyUsersRow[]>`
      SELECT to_char(${createdAt}, 'YYYY-MM') AS month,
        COUNT(*)::int AS count,
        COUNT(*) FILTER (
          WHERE EXTRACT(DAY FROM ${createdAt}) <= EXTRACT(DAY FROM ${today}::date)
        )::int AS "countToDate"
      FROM users
      WHERE password_hash IS NOT NULL
      GROUP BY 1
    `;
  }

  private findIssuedInvoices(today: string) {
    const upToToday = Prisma.sql`EXTRACT(DAY FROM i.issue_date) <= EXTRACT(DAY FROM ${today}::date)`;
    return this.prisma.$queryRaw<MonthlyInvoicesRow[]>`
      SELECT to_char(i.issue_date, 'YYYY-MM') AS month,
        COUNT(*)::int AS count,
        COUNT(*) FILTER (WHERE ${upToToday})::int AS "countToDate",
        COUNT(DISTINCT i.tenant_id)::int AS tenants,
        COUNT(DISTINCT i.tenant_id) FILTER (WHERE ${upToToday})::int AS "tenantsToDate"
      FROM invoices i
      JOIN tenants t ON t.id = i.tenant_id
      WHERE ${PLATFORM_INVOICE}
        AND i.issue_date <= ${today}::date
        AND i.issue_date >= date_trunc('month', ${today}::date) - INTERVAL '11 months'
      GROUP BY 1
    `;
  }

  private findActiveUsers() {
    return this.prisma.$queryRaw<MonthlyActiveRow[]>`
      SELECT to_char(month, 'YYYY-MM') AS month, COUNT(*)::int AS count
      FROM user_activity_months
      GROUP BY 1
    `;
  }

  /** Only companies whose activation window is over, so recent signups do not lower the rate. */
  private async findActivation(now: Date) {
    const daysAgo = (days: number) => Prisma.sql`${now}::timestamp - ${days} * INTERVAL '1 day'`;
    const [row] = await this.prisma.$queryRaw<ActivationRow[]>`
      WITH cohort AS (
        SELECT t.created_at >= ${daysAgo(ACTIVATION_DAYS * 2)} AS is_current,
          EXISTS (
            SELECT 1 FROM invoices i
            WHERE i.tenant_id = t.id
              AND i.created_at < t.created_at + ${ACTIVATION_DAYS} * INTERVAL '1 day'
              AND ${PLATFORM_INVOICE}
          ) AS activated
        FROM tenants t
        WHERE t.created_at >= ${daysAgo(ACTIVATION_DAYS * 3)}
          AND t.created_at < ${daysAgo(ACTIVATION_DAYS)}
      )
      SELECT COUNT(*) FILTER (WHERE is_current)::int AS "currentTotal",
        COUNT(*) FILTER (WHERE is_current AND activated)::int AS "currentActivated",
        COUNT(*) FILTER (WHERE NOT is_current)::int AS "previousTotal",
        COUNT(*) FILTER (WHERE NOT is_current AND activated)::int AS "previousActivated"
      FROM cohort
    `;
    return {
      current: { activated: row?.currentActivated ?? 0, total: row?.currentTotal ?? 0 },
      previous: { activated: row?.previousActivated ?? 0, total: row?.previousTotal ?? 0 },
    };
  }
}
