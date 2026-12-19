export interface MonthlyPoint {
  /** YYYY-MM */
  month: string;
  newUsers: number;
  totalUsers: number;
  /** null: activity was not recorded yet that month. */
  activeUsers: number | null;
  invoices: number;
  invoicingTenants: number;
}

export interface PeriodComparison {
  current: number;
  previous: number;
}

interface ActivationCohort {
  activated: number;
  total: number;
}

export interface RecentTenant {
  id: string;
  businessName: string;
  email: string;
  planTier: string | null;
  accountType: string;
  setupCompleted: boolean;
  createdAt: string;
  invoiceCount: number;
  customerCount: number;
  productCount: number;
  recurringInvoiceCount: number;
  expenseCount: number;
  agencyName: string | null;
  lastUserActivityAt: string | null;
}

export interface PartnerStats {
  monthly: MonthlyPoint[];
  toDate: {
    newUsers: PeriodComparison;
    invoices: PeriodComparison;
    invoicingTenants: PeriodComparison;
  };
  activation: { current: ActivationCohort; previous: ActivationCohort };
  users: { total: number; verified: number; active: number };
  tenants: {
    total: number;
    active: number;
    setupCompleted: number;
    byPlan: Record<string, number>;
    byType: Record<string, number>;
  };
  invoices: { total: number; byStatus: Record<string, number> };
  verifactu: { tenantsWithCertificate: number; accepted: number };
  recentTenants: RecentTenant[];
  generatedAt: string;
}
