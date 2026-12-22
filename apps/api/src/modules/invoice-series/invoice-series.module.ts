import { Module } from '@nestjs/common';
import { InvoiceSeriesService } from './invoice-series.service';
import { InvoiceSeriesYearService } from './invoice-series-year.service';
import { InvoiceSeriesController } from './invoice-series.controller';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [InvoiceSeriesController],
  providers: [InvoiceSeriesService, InvoiceSeriesYearService],
  exports: [InvoiceSeriesService, InvoiceSeriesYearService],
})
export class InvoiceSeriesModule {}
