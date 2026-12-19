import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PartnerService {
  constructor(private readonly prisma: PrismaService) {}

  async deleteTenant(tenantId: string): Promise<{ deleted: boolean; usersDeleted: number }> {
    // Find users linked exclusively to this tenant before deleting it
    const tenantUsers = await this.prisma.tenantUser.findMany({
      where: { tenantId },
      select: { userId: true },
    });
    const userIds = tenantUsers.map((tu) => tu.userId);

    await this.prisma.$transaction(async (tx) => {
      // AgencyRelationHistory uses onDelete: Restrict to prevent accidental data loss.
      // This is an explicit admin hard-delete, so we remove the history records first.
      // The audit data (business names, NIF, dates) is already denormalized in each row
      // and is preserved in any external export before reaching this point.
      await tx.agencyRelationHistory.deleteMany({
        where: { OR: [{ agencyTenantId: tenantId }, { clientTenantId: tenantId }] },
      });

      // Cascade delete: all tenant data (invoices, customers, products, etc.) is removed automatically
      await tx.tenant.delete({ where: { id: tenantId } });
    });

    // Delete users who no longer belong to any tenant
    const orphanedUsers = await this.prisma.user.findMany({
      where: {
        id: { in: userIds },
        tenantUsers: { none: {} },
      },
      select: { id: true },
    });

    if (orphanedUsers.length > 0) {
      await this.prisma.user.deleteMany({
        where: { id: { in: orphanedUsers.map((u) => u.id) } },
      });
    }

    return { deleted: true, usersDeleted: orphanedUsers.length };
  }
}
