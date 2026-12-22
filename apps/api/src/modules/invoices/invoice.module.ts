import { Module, forwardRef } from '@nestjs/common';
import { InvoiceController } from './invoice.controller';
import { InvoiceService } from './invoice.service';
import { InvoiceNumberService } from './invoice-number.service';
import { InvoiceCalculationService } from './invoice-calculation.service';
import { VerifactuModule } from '../verifactu/verifactu.module';
import { InvoiceSeriesModule } from '../invoice-series/invoice-series.module';
import { InvoiceTemplateModule } from '../invoice-templates/invoice-template.module';

@Module({
  imports: [forwardRef(() => VerifactuModule), InvoiceTemplateModule, InvoiceSeriesModule],
  controllers: [InvoiceController],
  providers: [InvoiceService, InvoiceNumberService, InvoiceCalculationService],
  exports: [InvoiceService, InvoiceNumberService, InvoiceCalculationService],
})
export class InvoiceModule {}
