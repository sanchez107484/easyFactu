import { Injectable, Logger } from '@nestjs/common';
import { madridMonth } from '../../common/utils/madrid-date';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UserActivityMonthService {
  private readonly logger = new Logger(UserActivityMonthService.name);

  constructor(private readonly prisma: PrismaService) {}

  /** Marks the user as active this month. Statistics must never block a login. */
  async record(userId: string, now: Date = new Date()): Promise<void> {
    try {
      await this.prisma.userActivityMonth.createMany({
        data: [{ userId, month: new Date(`${madridMonth(now)}-01T00:00:00Z`) }],
        skipDuplicates: true,
      });
    } catch (error: unknown) {
      const reason = error instanceof Error ? error.message : 'unknown error';
      this.logger.warn(`Could not record monthly activity: ${reason}`);
    }
  }
}
