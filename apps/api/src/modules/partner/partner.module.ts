import { Module } from '@nestjs/common';
import { PartnerController } from './partner.controller';
import { PartnerService } from './partner.service';
import { PartnerStatsService } from './partner-stats.service';
import { PartnerMonthlyService } from './partner-monthly.service';
import { PartnerGuard } from './partner.guard';
import { PartnerLifecycleController } from './partner-lifecycle.controller';
import { PartnerLifecycleService } from './partner-lifecycle.service';
import { N8nApiKeyGuard } from './n8n-api-key.guard';
import { PrismaModule } from '../../prisma/prisma.module';
import { EmailPreferencesModule } from '../email-preferences/email-preferences.module';

@Module({
  imports: [PrismaModule, EmailPreferencesModule],
  controllers: [PartnerController, PartnerLifecycleController],
  providers: [
    PartnerService,
    PartnerStatsService,
    PartnerMonthlyService,
    PartnerGuard,
    PartnerLifecycleService,
    N8nApiKeyGuard,
  ],
})
export class PartnerModule {}
