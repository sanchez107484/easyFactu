import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { createUnsubscribeToken, readUnsubscribeToken } from './unsubscribe-token';

const INVALID_LINK_MESSAGE = 'El enlace para darte de baja no es válido';

@Injectable()
export class EmailPreferencesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService
  ) {}

  /** Page in the web app where the user confirms the unsubscribe. */
  buildUnsubscribeUrl(userId: string): string {
    const token = createUnsubscribeToken(userId, this.getSecret());
    return `${this.getFrontendUrl()}/baja-correos?token=${encodeURIComponent(token)}`;
  }

  /** Idempotent: unsubscribing twice keeps the first date. */
  async unsubscribe(token: string): Promise<{ message: string }> {
    const userId = readUnsubscribeToken(token, this.getSecret());
    if (!userId) throw new BadRequestException(INVALID_LINK_MESSAGE);

    const { count } = await this.prisma.user.updateMany({
      where: { id: userId, marketingOptOutAt: null },
      data: { marketingOptOutAt: new Date() },
    });
    if (count === 0) await this.assertUserExists(userId);

    return { message: 'Ya no recibirás más correos de seguimiento' };
  }

  private async assertUserExists(userId: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!user) throw new BadRequestException(INVALID_LINK_MESSAGE);
  }

  private getSecret(): string {
    const secret = this.config.get<string>('EMAIL_UNSUBSCRIBE_SECRET');
    if (!secret) throw new InternalServerErrorException('Bajas de correo no configuradas');
    return secret;
  }

  private getFrontendUrl(): string {
    const firstOrigin = this.config.get<string>('FRONTEND_URL')?.split(',')[0]?.trim();
    return (firstOrigin || 'https://novafactura.es').replace(/\/+$/, '');
  }
}
