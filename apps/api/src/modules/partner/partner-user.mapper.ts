import { InvoiceStatus, type AccountType, type Prisma } from '@prisma/client';

/** Invoices that were really issued: drafts, proformas and quotes do not count. */
export const ISSUED_INVOICE_STATUSES: InvoiceStatus[] = [
  InvoiceStatus.CONFIRMED,
  InvoiceStatus.SENT,
  InvoiceStatus.PAID,
  InvoiceStatus.RECTIFIED,
];

const ACCOUNT_TYPE_LABEL: Record<AccountType, string> = {
  INDIVIDUAL: 'Autónomo',
  BUSINESS: 'Empresa',
  AGENCY: 'Asesoría',
  COLLABORATIVE: 'Colaborativo',
};

const DAY_MS = 24 * 60 * 60 * 1000;

const issuedInvoicesWhere = { status: { in: ISSUED_INVOICE_STATUSES } };

/** The user's own company first; a team member falls back to the oldest membership. */
export const partnerUserSelect = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  createdAt: true,
  emailVerified: true,
  emailVerifiedAt: true,
  lastActiveAt: true,
  firstReturnAt: true,
  marketingOptOutAt: true,
  signupUtmSource: true,
  signupUtmMedium: true,
  signupUtmCampaign: true,
  signupUtmTerm: true,
  signupUtmContent: true,
  signupGclid: true,
  signupGbraid: true,
  signupWbraid: true,
  signupReferrer: true,
  signupLandingPath: true,
  tenantUsers: {
    orderBy: [{ isOwner: 'desc' }, { createdAt: 'asc' }],
    take: 1,
    select: {
      tenant: {
        select: {
          businessName: true,
          accountType: true,
          setupCompleted: true,
          subscription: { select: { plan: { select: { tier: true, slug: true } } } },
          invoices: {
            where: issuedInvoicesWhere,
            orderBy: { createdAt: 'desc' },
            take: 1,
            select: { createdAt: true },
          },
          _count: {
            select: { invoices: { where: issuedInvoicesWhere }, clientRelations: true },
          },
        },
      },
    },
  },
} satisfies Prisma.UserSelect;

export type PartnerUserRow = Prisma.UserGetPayload<{ select: typeof partnerUserSelect }>;

function wholeDaysBetween(from: Date | null, now: Date): number | null {
  return from ? Math.floor((now.getTime() - from.getTime()) / DAY_MS) : null;
}

function toAttribution(row: PartnerUserRow) {
  return {
    utm_source: row.signupUtmSource,
    utm_medium: row.signupUtmMedium,
    utm_campaign: row.signupUtmCampaign,
    utm_term: row.signupUtmTerm,
    utm_content: row.signupUtmContent,
    gclid: row.signupGclid,
    gbraid: row.signupGbraid,
    wbraid: row.signupWbraid,
    referrer: row.signupReferrer,
    landing_path: row.signupLandingPath,
  };
}

function toCompany(row: PartnerUserRow) {
  const tenant = row.tenantUsers[0]?.tenant;
  return {
    empresa: tenant?.businessName ?? null,
    tipo: tenant ? ACCOUNT_TYPE_LABEL[tenant.accountType] : null,
    plan: tenant?.subscription?.plan.tier ?? null,
    planSlug: tenant?.subscription?.plan.slug ?? null,
    managedByAgency: (tenant?._count.clientRelations ?? 0) > 0,
    setupCompleted: tenant?.setupCompleted ?? false,
    issuedInvoices: tenant?._count.invoices ?? 0,
    lastInvoiceAt: tenant?.invoices[0]?.createdAt.toISOString() ?? null,
  };
}

function toActivity(row: PartnerUserRow, now: Date) {
  return {
    emailVerified: row.emailVerified,
    emailVerifiedAt: row.emailVerifiedAt?.toISOString() ?? null,
    hasReturned: row.firstReturnAt !== null,
    firstReturnAt: row.firstReturnAt?.toISOString() ?? null,
    lastActiveAt: row.lastActiveAt?.toISOString() ?? null,
    daysSinceSignup: wholeDaysBetween(row.createdAt, now),
    daysInactive: wholeDaysBetween(row.lastActiveAt, now),
  };
}

export function toPartnerUser(row: PartnerUserRow, unsubscribeUrl: string, now: Date) {
  return {
    id: row.id,
    nombre: row.firstName,
    apellidos: row.lastName,
    email: row.email,
    createdAt: row.createdAt.toISOString(),
    ...toCompany(row),
    ...toAttribution(row),
    ...toActivity(row, now),
    marketingOptOut: row.marketingOptOutAt !== null,
    unsubscribeUrl,
  };
}

export type PartnerUser = ReturnType<typeof toPartnerUser>;
