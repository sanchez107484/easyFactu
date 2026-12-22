import { Module } from '@nestjs/common';
import { RecurringInvoiceController } from './recurring-invoice.controller';
import { RecurringInvoiceService } from './recurring-invoice.service';
import { RecurringInvoiceSchedulerService } from './recurring-invoice-scheduler.service';
import { RecurringInvoiceGeneratorService } from './recurring-invoice-generator.service';
import { InvoiceModule } from '../invoices/invoice.module';
import { InvoiceSeriesModule } from '../invoice-series/invoice-series.module';

@Module({
  imports: [InvoiceModule, InvoiceSeriesModule],
  controllers: [RecurringInvoiceController],
  providers: [
    RecurringInvoiceService,
    RecurringInvoiceGeneratorService,
    RecurringInvoiceSchedulerService,
  ],
  exports: [RecurringInvoiceService],
})
export class RecurringInvoiceModule {}
