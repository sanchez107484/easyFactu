import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../../common/decorators/public.decorator';
import { UnsubscribeDto } from './dto/unsubscribe.dto';
import { EmailPreferencesService } from './email-preferences.service';

@Controller('email-preferences')
@Public()
export class EmailPreferencesController {
  constructor(private readonly emailPreferencesService: EmailPreferencesService) {}

  @Post('unsubscribe')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  unsubscribe(@Body() dto: UnsubscribeDto) {
    return this.emailPreferencesService.unsubscribe(dto.token);
  }
}
