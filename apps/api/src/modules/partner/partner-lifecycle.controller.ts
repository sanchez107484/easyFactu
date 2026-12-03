import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { LifecycleQueryDto } from './dto/lifecycle-query.dto';
import { NewSignupsQueryDto } from './dto/new-signups-query.dto';
import { N8nApiKeyGuard } from './n8n-api-key.guard';
import { PartnerLifecycleService } from './partner-lifecycle.service';

/** Read-only data for the n8n lifecycle emails. No login session: x-api-key only. */
@Controller('partner')
@Public()
@UseGuards(N8nApiKeyGuard)
export class PartnerLifecycleController {
  constructor(private readonly lifecycleService: PartnerLifecycleService) {}

  @Get('new-signups')
  findNewSignups(@Query() query: NewSignupsQueryDto) {
    return this.lifecycleService.findNewSignups(query);
  }

  @Get('lifecycle')
  findLifecycleCandidates(@Query() query: LifecycleQueryDto) {
    return this.lifecycleService.findLifecycleCandidates(query);
  }
}
