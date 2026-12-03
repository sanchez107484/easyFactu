import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { TenantModule } from './modules/tenants/tenant.module';
import { CustomerModule } from './modules/customers/customer.module';
import { ProductModule } from './modules/products/product.module';
import { InvoiceModule } from './modules/invoices/invoice.module';
import { InvoiceSeriesModule } from './modules/invoice-series/invoice-series.module';
import { VerifactuModule } from './modules/verifactu/verifactu.module';
import { InvoiceTemplateModule } from './modules/invoice-templates/invoice-template.module';
import { InvoiceDefaultsModule } from './modules/invoice-defaults/invoice-defaults.module';
import { AgencyModule } from './modules/agency/agency.module';
import { EmailModule } from './common/email/email.module';
import { RecurringInvoiceModule } from './modules/recurring-invoices/recurring-invoice.module';
import { PaymentModule } from './modules/payments/payment.module';
import { PartnerModule } from './modules/partner/partner.module';
import { EmailPreferencesModule } from './modules/email-preferences/email-preferences.module';
import { ExpenseCategoriesModule } from './modules/expense-categories/expense-categories.module';
import { SuppliersModule } from './modules/suppliers/suppliers.module';
import { ExpensesModule } from './modules/expenses/expenses.module';
import { ExpenseAttachmentsModule } from './modules/expense-attachments/expense-attachments.module';
import { RecurringExpensesModule } from './modules/recurring-expenses/recurring-expenses.module';
import { ActivitySummaryModule } from './modules/activity-summary/activity-summary.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { ReportsModule } from './modules/reports/reports.module';
import { SignupStatsModule } from './modules/signup-stats/signup-stats.module';

@Module({
  imports: [
    // Config - Load .env
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Rate limiting
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 60 seconds
        limit: 100, // 100 requests per minute
      },
    ]),

    // Task scheduling (cron jobs)
    ScheduleModule.forRoot(),

    // Prisma
    PrismaModule,

    // Feature modules
    AuthModule,
    TenantModule,
    CustomerModule,
    ProductModule,
    InvoiceModule,
    InvoiceSeriesModule,
    VerifactuModule,
    InvoiceTemplateModule,
    InvoiceDefaultsModule,
    AgencyModule,
    EmailModule,
    RecurringInvoiceModule,
    PaymentModule,
    PartnerModule,
    EmailPreferencesModule,
    ExpenseCategoriesModule,
    SuppliersModule,
    ExpensesModule,
    ExpenseAttachmentsModule,
    RecurringExpensesModule,
    ActivitySummaryModule,
    SubscriptionsModule,
    ReportsModule,
    SignupStatsModule,
  ],
  controllers: [],
  providers: [
    // Apply ThrottlerGuard globally
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
