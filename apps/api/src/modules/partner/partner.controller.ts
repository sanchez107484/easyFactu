import { Controller, Delete, Get, NotFoundException, Param, UseGuards } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { PartnerGuard } from './partner.guard';
import { PartnerService } from './partner.service';
import { PartnerStatsService } from './partner-stats.service';

@Controller('partner')
@Public()
@UseGuards(PartnerGuard)
export class PartnerController {
  constructor(
    private readonly partnerService: PartnerService,
    private readonly partnerStatsService: PartnerStatsService
  ) {}

  @Get('stats')
  getStats() {
    return this.partnerStatsService.getStats();
  }

  @Delete('tenant/:id')
  async deleteTenant(@Param('id') id: string) {
    if (!id?.match(/^[0-9a-f-]{36}$/i)) {
      throw new NotFoundException('Tenant no encontrado');
    }
    return this.partnerService.deleteTenant(id);
  }
}
