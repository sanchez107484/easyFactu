import { Injectable } from '@nestjs/common';
import { VerifactuStatus, type Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PartnerMonthlyService } from './partner-monthly.service';
import { ISSUED_INVOICE_STATUSES } from './partner-user.mapper';

const ACTIVE_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;
const RECENT_TENANTS_LIMIT = 100;

/** Accounts created by an agency and never activated are not users yet. */
const ACTIVATED_USERS: Prisma.UserWhereInput = { passwordHash: { not: null } };

const recentTenantSelect = {
  id: true,
  businessName: true,
  email: true,
  accountType: true,
  setupCompleted: true,
  createdAt: true,
  subscription: { select: { plan: { select: { tier: true, name: true, slug: true } } } },
  _count: {
    select: {
      invoices: { where: { status: { in: ISSUED_INVOICE_STATUSES } } },
      customers: true,
      recurringInvoices: true,
      products: true,
      expenses: true,
    },
  },
  tenantUsers: { select: { user: { select: { lastActiveAt: true } } } },
  clientRelations: { select: { agencyTenant: { select: { businessName: true } } } },
} satisfies Prisma.TenantSelect;

type RecentTenantRow = Prisma.TenantGetPayload<{ select: typeof recentTenantSelect }>;

@Injectable()
export class PartnerStatsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly monthlyStats: PartnerMonthlyService
  ) {}

  async getStats() {
    const now = new Date();
    const activeSince = new Date(now.getTime() - ACTIVE_WINDOW_MS);
    const [monthlyStats, users, tenants, invoices, verifactu, recentTenants] = await Promise.all([
      this.monthlyStats.getMonthlyStats(now),
      this.countUsers(activeSince),
      this.countTenants(activeSince),
      this.countInvoices(),
      this.countVerifactu(),
      this.prisma.tenant.findMany({
        select: recentTenantSelect,
        orderBy: { createdAt: 'desc' },
        take: RECENT_TENANTS_LIMIT,
      }),
    ]);

    return {
      ...monthlyStats,
      users,
      tenants,
      invoices,
      verifactu,
      recentTenants: recentTenants.map(toRecentTenant),
      generatedAt: now.toISOString(),
    };
  }

  private async countUsers(activeSince: Date) {
    const [total, verified, active] = await Promise.all([
      this.prisma.user.count({ where: ACTIVATED_USERS }),
      this.prisma.user.count({ where: { ...ACTIVATED_USERS, emailVerified: true } }),
      this.prisma.user.count({ where: { ...ACTIVATED_USERS, lastActiveAt: { gte: activeSince } } }),
    ]);
    return { total, verified, active };
  }

  private async countTenants(activeSince: Date) {
    const [total, active, setupCompleted, byPlan, byType] = await Promise.all([
      this.prisma.tenant.count(),
      this.prisma.tenant.count({
        where: {
          invoices: {
            some: {
              status: { in: ISSUED_INVOICE_STATUSES },
              issueDate: { gte: activeSince, lte: new Date() },
            },
          },
        },
      }),
      this.prisma.tenant.count({ where: { setupCompleted: true } }),
      this.prisma.$queryRaw<Array<{ tier: string; count: number }>>`
        SELECT p.tier::text AS tier, COUNT(*)::int AS count
        FROM subscriptions s
        JOIN plans p ON p.id = s.plan_id
        GROUP BY p.tier
      `,
      this.prisma.tenant.groupBy({ by: ['accountType'], _count: { id: true } }),
    ]);
    return {
      total,
      active,
      setupCompleted,
      byPlan: Object.fromEntries(byPlan.map((row) => [row.tier, row.count])),
      byType: Object.fromEntries(byType.map((row) => [row.accountType, row._count.id])),
    };
  }

  private async countInvoices() {
    const rows = await this.prisma.invoice.groupBy({ by: ['status'], _count: { id: true } });
    return {
      total: rows
        .filter((row) => ISSUED_INVOICE_STATUSES.includes(row.status))
        .reduce((sum, row) => sum + row._count.id, 0),
      byStatus: Object.fromEntries(rows.map((row) => [row.status, row._count.id])),
    };
  }

  private async countVerifactu() {
    const [tenantsWithCertificate, accepted] = await Promise.all([
      this.prisma.tenant.count({ where: { certificateUrl: { not: null } } }),
      this.prisma.invoice.count({
        where: {
          verifactuStatus: {
            in: [VerifactuStatus.ACCEPTED, VerifactuStatus.ACCEPTED_WITH_WARNINGS],
          },
        },
      }),
    ]);
    return { tenantsWithCertificate, accepted };
  }
}

function latestActivity(tenant: RecentTenantRow): string | null {
  const timestamps = tenant.tenantUsers.flatMap(({ user }) =>
    user.lastActiveAt ? [user.lastActiveAt.getTime()] : []
  );
  return timestamps.length > 0 ? new Date(Math.max(...timestamps)).toISOString() : null;
}

function toRecentTenant(tenant: RecentTenantRow) {
  const plan = tenant.subscription?.plan;
  return {
    id: tenant.id,
    businessName: tenant.businessName,
    email: tenant.email,
    planTier: plan?.tier ?? null,
    planName: plan?.name ?? null,
    planSlug: plan?.slug ?? null,
    accountType: tenant.accountType,
    setupCompleted: tenant.setupCompleted,
    createdAt: tenant.createdAt,
    invoiceCount: tenant._count.invoices,
    customerCount: tenant._count.customers,
    productCount: tenant._count.products,
    recurringInvoiceCount: tenant._count.recurringInvoices,
    expenseCount: tenant._count.expenses,
    agencyName: tenant.clientRelations[0]?.agencyTenant.businessName ?? null,
    lastUserActivityAt: latestActivity(tenant),
  };
}
