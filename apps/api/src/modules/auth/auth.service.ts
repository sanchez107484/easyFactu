import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { createFreeSubscription } from '../subscriptions/initial-subscription';
import { Prisma } from '@prisma/client';
import { InvoiceSeriesService } from '../invoice-series/invoice-series.service';
import { EmailService } from '../../common/email/email.service';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { SwitchTenantDto } from './dto/switch-tenant.dto';
import { ActivateAccountDto } from './dto/activate-account.dto';
import { JwtValidationCacheService } from './jwt-validation-cache.service';
import { toSignupAttributionColumns } from './signup-attribution.mapper';
import { computeActivityUpdate } from './user-activity';
import { UserActivityMonthService } from './user-activity-month.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private invoiceSeriesService: InvoiceSeriesService,
    private emailService: EmailService,
    private jwtCache: JwtValidationCacheService,
    private activityMonths: UserActivityMonthService
  ) {}

  async register(dto: RegisterDto) {
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('El email ya está registrado');
    }

    // Check if tenant with NIF already exists
    const existingTenant = await this.prisma.tenant.findFirst({
      where: { nif: dto.nif },
    });

    if (existingTenant) {
      throw new ConflictException('Ya existe una empresa con este NIF');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(dto.password, 12);

    // Generate email verification token
    const emailVerifyToken = randomBytes(32).toString('hex');

    // Create tenant, user, and tenantUser relationship in transaction
    const result = await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // Create tenant
      const tenant = await tx.tenant.create({
        data: {
          businessName: dto.businessName,
          nif: dto.nif,
          address: '',
          postalCode: '',
          city: '',
          province: '',
          email: dto.email,
          setupCompleted: false,
          accountType: dto.accountType,
        },
      });

      // Create user (no tenantId, no role)
      const user = await tx.user.create({
        data: {
          email: dto.email,
          passwordHash,
          firstName: dto.firstName,
          lastName: dto.lastName,
          emailVerifyToken,
          lastActiveTenantId: tenant.id,
          lastActiveAt: new Date(),
          ...toSignupAttributionColumns(dto.attribution),
        },
      });

      // Create TenantUser relationship (user is OWNER)
      const tenantUser = await tx.tenantUser.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          role: 'OWNER',
          isOwner: true,
        },
        include: {
          tenant: true,
        },
      });

      // Create default invoice series (F and R) — atomic with tenant create
      // so a failure here rolls back the tenant + user instead of leaving an
      // orphan tenant without series.
      await this.invoiceSeriesService.createDefaultSeries(tenant.id, tx);

      // Agencies get PROFESSIONAL_FREE; everyone else gets BASIC_FREE
      const planSlug = dto.accountType === 'AGENCY' ? 'PROFESSIONAL_FREE' : 'BASIC_FREE';
      await createFreeSubscription(tx, tenant.id, planSlug);

      return { user, tenant, tenantUser };
    });

    // Send verification email (awaited: serverless freezes the function after the response)
    await this.emailService.sendEmailVerification({
      to: result.user.email,
      firstName: result.user.firstName,
      verifyToken: emailVerifyToken,
    });

    // Generate tokens
    const tokens = await this.generateTokens(result.user.id, result.user.email, result.tenant.id);

    // Save refresh token
    await this.prisma.user.update({
      where: { id: result.user.id },
      data: { refreshToken: tokens.refreshToken },
    });
    await this.activityMonths.record(result.user.id);

    const subscription = await this.prisma.subscription.findUnique({
      where: { tenantId: result.tenant.id },
      include: { plan: true },
    });

    // Auto-link if agency registered via a referral email
    let autoLinkedClient: { businessName: string } | null = null;
    if (dto.referralId && dto.accountType === 'AGENCY') {
      try {
        const referral = await this.prisma.agencyReferral.findFirst({
          where: { id: dto.referralId, agencyEmail: dto.email.toLowerCase() },
          include: {
            clientTenant: { select: { id: true, businessName: true, nif: true, email: true } },
          },
        });

        if (referral?.clientTenant) {
          const clientTenant = referral.clientTenant;
          const existingRelation = await this.prisma.agencyClientRelation.findUnique({
            where: {
              agencyTenantId_clientTenantId: {
                agencyTenantId: result.tenant.id,
                clientTenantId: clientTenant.id,
              },
            },
          });

          if (!existingRelation) {
            const now = new Date();
            const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

            await this.prisma.$transaction(async (tx) => {
              await tx.agencyClientRelation.create({
                data: {
                  agencyTenantId: result.tenant.id,
                  clientTenantId: clientTenant.id,
                  addedByUserId: result.user.id,
                },
              });

              await tx.agencyClientRequest.create({
                data: {
                  clientTenantId: clientTenant.id,
                  agencyTenantId: result.tenant.id,
                  clientEmail: clientTenant.email,
                  clientBusinessName: referral.clientBusinessName,
                  clientNif: referral.clientNif,
                  status: 'ACCEPTED',
                  acceptedAt: now,
                  expiresAt,
                },
              });

              await tx.agencyRelationHistory.create({
                data: {
                  agencyTenantId: result.tenant.id,
                  clientTenantId: clientTenant.id,
                  agencyBusinessName: result.tenant.businessName,
                  clientBusinessName: referral.clientBusinessName,
                  clientNif: referral.clientNif,
                  startedAt: now,
                },
              });

              await tx.tenantUser.create({
                data: {
                  tenantId: clientTenant.id,
                  userId: result.user.id,
                  role: 'ADMIN',
                  isOwner: false,
                },
              });
            });

            autoLinkedClient = { businessName: clientTenant.businessName };
          }
        }
      } catch (err) {
        this.logger.warn(`Auto-link via referral ${dto.referralId} failed silently: ${err}`);
      }
    }

    return {
      user: {
        id: result.user.id,
        email: result.user.email,
        firstName: result.user.firstName,
        lastName: result.user.lastName,
        emailVerified: result.user.emailVerified,
        lastActiveTenantId: result.user.lastActiveTenantId,
      },
      tenants: [
        {
          tenant: {
            id: result.tenant.id,
            businessName: result.tenant.businessName,
            nif: result.tenant.nif,
            setupCompleted: result.tenant.setupCompleted,
            accountType: result.tenant.accountType,
            subscription,
          },
          role: result.tenantUser.role,
          isOwner: result.tenantUser.isOwner,
        },
      ],
      currentTenant: {
        id: result.tenant.id,
        businessName: result.tenant.businessName,
        nif: result.tenant.nif,
        setupCompleted: result.tenant.setupCompleted,
        accountType: result.tenant.accountType,
        subscription,
      },
      ...(autoLinkedClient ? { autoLinkedClient } : {}),
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: {
        tenantUsers: {
          include: {
            tenant: {
              include: {
                subscription: {
                  include: {
                    plan: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Usuario desactivado');
    }

    if (user.tenantUsers.length === 0) {
      throw new UnauthorizedException('No tienes acceso a ninguna empresa');
    }

    // Account created by an agency and not yet activated
    if (!user.passwordHash) {
      throw new UnauthorizedException(
        'Esta cuenta aún no ha sido activada. Revisa tu email para completar el proceso de activación.'
      );
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }

    // Determine which tenant to activate
    let activeTenantId: string;

    if (dto.tenantId) {
      // User specified a tenant
      const hasTenant = user.tenantUsers.some(
        (tu: { tenantId: string }) => tu.tenantId === dto.tenantId
      );
      if (!hasTenant) {
        throw new UnauthorizedException('No tienes acceso a esta empresa');
      }
      activeTenantId = dto.tenantId;
    } else if (user.lastActiveTenantId) {
      // Use last active tenant, but only if the user owns it.
      // An asesor acting as a managed client does not own that client's tenant,
      // so we must not restore them there on login — use their primary owned tenant.
      const lastActiveTenantUser = user.tenantUsers.find(
        (tu) => tu.tenantId === user.lastActiveTenantId
      );
      const firstOwnedTenant = user.tenantUsers.find((tu) => tu.isOwner) ?? user.tenantUsers[0];
      if (!firstOwnedTenant) {
        throw new UnauthorizedException('No tienes acceso a ninguna empresa');
      }
      activeTenantId =
        lastActiveTenantUser?.isOwner === true
          ? user.lastActiveTenantId
          : firstOwnedTenant.tenantId;
    } else {
      // Use first tenant
      const firstTenant = user.tenantUsers[0];
      if (!firstTenant) {
        throw new UnauthorizedException('No tienes acceso a ninguna empresa');
      }
      activeTenantId = firstTenant.tenantId;
    }

    const activeTenantUser = user.tenantUsers.find(
      (tu: { tenantId: string }) => tu.tenantId === activeTenantId
    );
    if (!activeTenantUser) {
      throw new UnauthorizedException('No se encontró la empresa seleccionada');
    }

    if (!activeTenantUser.tenant.isActive) {
      throw new UnauthorizedException('Empresa desactivada');
    }

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email, activeTenantId);

    // Save refresh token, update last login and last active tenant
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        refreshToken: tokens.refreshToken,
        lastLoginAt: new Date(),
        lastActiveTenantId: activeTenantId,
        ...computeActivityUpdate(user, 'login'),
      },
    });
    await this.activityMonths.record(user.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        emailVerified: user.emailVerified,
        lastActiveTenantId: activeTenantId,
      },
      tenants: user.tenantUsers.map((tu: any) => ({
        tenant: {
          id: tu.tenant.id,
          businessName: tu.tenant.businessName,
          nif: tu.tenant.nif,
          setupCompleted: tu.tenant.setupCompleted,
          accountType: tu.tenant.accountType,
          subscription: tu.tenant.subscription,
        },
        role: tu.role,
        isOwner: tu.isOwner,
      })),
      currentTenant: {
        id: activeTenantUser.tenant.id,
        businessName: activeTenantUser.tenant.businessName,
        nif: activeTenantUser.tenant.nif,
        setupCompleted: activeTenantUser.tenant.setupCompleted,
        accountType: activeTenantUser.tenant.accountType,
        subscription: activeTenantUser.tenant.subscription,
      },
      ...tokens,
    };
  }

  async switchTenant(
    currentUser: {
      id: string;
      email: string;
      actingAsClient?: boolean;
      impersonationLogId?: string;
    },
    dto: SwitchTenantDto,
    context: { ipAddress: string | null; userAgent: string | null } = {
      ipAddress: null,
      userAgent: null,
    }
  ) {
    const userId = currentUser.id;
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        tenantUsers: {
          where: { tenantId: dto.tenantId },
          include: {
            tenant: {
              include: {
                subscription: {
                  include: {
                    plan: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // If the user was impersonating a client, close the previous log row regardless
    // of which path we end up taking below.
    if (currentUser.actingAsClient && currentUser.impersonationLogId) {
      await this.closeImpersonationLog(currentUser.impersonationLogId);
    }

    // The active tenant is changing — drop every cached JWT validation for this user
    // so the next request resolves the new role/tenant immediately.
    this.jwtCache.invalidateUser(userId);

    const tenantUsers = (user as any).tenantUsers as Array<{ tenantId: string; role: string; isOwner: boolean; tenant: { id: string; businessName: string; nif: string; setupCompleted: boolean; accountType: string; isActive: boolean; subscription: any } }>;

    // Primary path: user has a direct TenantUser record for the target tenant
    if (tenantUsers.length > 0) {
      const tenantUser = user.tenantUsers[0]!;

      if (!tenantUser.tenant.isActive) {
        throw new UnauthorizedException('Empresa desactivada');
      }

      // Even when a direct TenantUser exists, the switch may still be an agency
      // impersonation (e.g. the asesor registered on the client tenant directly).
      // Only check when the user is NOT already acting as a client to avoid
      // re-logging a log-close → log-open cycle on the same session.
      const agencyRelationForLog = !currentUser.actingAsClient
        ? await this.prisma.agencyClientRelation.findFirst({
            where: {
              clientTenantId: dto.tenantId,
              agencyTenant: {
                isActive: true,
                tenantUsers: { some: { userId } },
              },
            },
            select: { agencyTenantId: true },
          })
        : null;

      if (agencyRelationForLog) {
        // Treat as impersonation: log atomically then return agency-flavoured tokens
        const { tokens } = await this.prisma.$transaction(async (tx) => {
          const log = await tx.agencyImpersonationLog.create({
            data: {
              agencyTenantId: agencyRelationForLog.agencyTenantId,
              clientTenantId: dto.tenantId,
              actorUserId: user.id,
              actorEmail: user.email,
              clientBusinessName: tenantUser.tenant.businessName,
              ipAddress: context.ipAddress,
              userAgent: context.userAgent,
            },
            select: { id: true },
          });

          const tokens = await this.generateTokens(user.id, user.email, dto.tenantId, {
            actingAsClient: true,
            agencyTenantId: agencyRelationForLog.agencyTenantId,
            impersonationLogId: log.id,
          });

          // Do NOT update lastActiveTenantId — same reason as the secondary path
          await tx.user.update({
            where: { id: user.id },
            data: { refreshToken: tokens.refreshToken },
          });

          return { tokens };
        });

        return {
          currentTenant: {
            id: tenantUser.tenant.id,
            businessName: tenantUser.tenant.businessName,
            nif: tenantUser.tenant.nif,
            setupCompleted: tenantUser.tenant.setupCompleted,
            accountType: tenantUser.tenant.accountType,
            subscription: tenantUser.tenant.subscription,
          },
          ...tokens,
        };
      }

      // Not an agency impersonation — standard own-tenant switch
      const tokens = await this.generateTokens(user.id, user.email, dto.tenantId);

      await this.prisma.user.update({
        where: { id: user.id },
        data: { lastActiveTenantId: dto.tenantId, refreshToken: tokens.refreshToken },
      });

      return {
        currentTenant: {
          id: tenantUser.tenant.id,
          businessName: tenantUser.tenant.businessName,
          nif: tenantUser.tenant.nif,
          setupCompleted: tenantUser.tenant.setupCompleted,
          accountType: tenantUser.tenant.accountType,
          subscription: tenantUser.tenant.subscription,
        },
        ...tokens,
      };
    }

    // Secondary path: agency user acting as a managed client
    // The user belongs to an agency tenant that has an active AgencyClientRelation
    // with the target tenant, but has no direct TenantUser record there.
    const agencyRelation = await this.prisma.agencyClientRelation.findFirst({
      where: {
        clientTenantId: dto.tenantId,
        agencyTenant: {
          isActive: true,
          tenantUsers: { some: { userId } },
        },
      },
      include: {
        clientTenant: {
          include: {
            subscription: {
              include: {
                plan: true,
              },
            },
          },
        },
      },
    });

    if (!agencyRelation) {
      throw new UnauthorizedException('No tienes acceso a esta empresa');
    }

    if (!agencyRelation.clientTenant.isActive) {
      throw new UnauthorizedException('Empresa desactivada');
    }

    // Atomic: create the audit log row, sign the JWT carrying its id, persist the
    // rotated refresh token. If anything fails, no orphan log row + no leaked token.
    // generateTokens does no DB I/O (only JWT sign), so it is safe inside the tx.
    const { tokens } = await this.prisma.$transaction(async (tx) => {
      const log = await tx.agencyImpersonationLog.create({
        data: {
          agencyTenantId: agencyRelation.agencyTenantId,
          clientTenantId: agencyRelation.clientTenantId,
          actorUserId: user.id,
          actorEmail: user.email,
          clientBusinessName: agencyRelation.clientTenant.businessName,
          ipAddress: context.ipAddress,
          userAgent: context.userAgent,
        },
        select: { id: true },
      });

      const tokens = await this.generateTokens(user.id, user.email, dto.tenantId, {
        actingAsClient: true,
        agencyTenantId: agencyRelation.agencyTenantId,
        impersonationLogId: log.id,
      });

      // Do NOT update lastActiveTenantId here: the user is acting as a managed client,
      // not switching to one of their own tenants. Persisting the client's tenantId would
      // cause the asesor to land on the client's context on their next login.
      await tx.user.update({
        where: { id: user.id },
        data: { refreshToken: tokens.refreshToken },
      });

      return { tokens };
    });

    return {
      currentTenant: {
        id: agencyRelation.clientTenant.id,
        businessName: agencyRelation.clientTenant.businessName,
        nif: agencyRelation.clientTenant.nif,
        setupCompleted: agencyRelation.clientTenant.setupCompleted,
        accountType: agencyRelation.clientTenant.accountType,
        subscription: agencyRelation.clientTenant.subscription,
      },
      ...tokens,
    };
  }

  /** Marks an impersonation log entry as ended. Idempotent — never throws on missing rows. */
  private async closeImpersonationLog(logId: string): Promise<void> {
    try {
      await this.prisma.agencyImpersonationLog.updateMany({
        where: { id: logId, endedAt: null },
        data: { endedAt: new Date() },
      });
    } catch (err) {
      // Log entries are best-effort — never block a tenant switch on an audit failure
      this.logger.error(`Failed to close impersonation log ${logId}`, err);
    }
  }

  async refreshTokens(
    userId: string,
    tenantId: string,
    impersonation?: {
      actingAsClient?: boolean;
      agencyTenantId?: string;
      impersonationLogId?: string;
    }
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        isActive: true,
        createdAt: true,
        emailVerifiedAt: true,
        lastActiveAt: true,
        firstReturnAt: true,
        tenantUsers: {
          where: { tenantId },
          select: { tenantId: true },
        },
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Token inválido');
    }

    // Direct membership OR active agency-relation impersonation grants refresh
    const hasDirectAccess = user.tenantUsers.length > 0;
    const hasImpersonationAccess =
      impersonation?.actingAsClient === true && !!impersonation.agencyTenantId;

    if (!hasDirectAccess && !hasImpersonationAccess) {
      throw new UnauthorizedException('No tienes acceso a esta empresa');
    }

    const tokens = await this.generateTokens(
      user.id,
      user.email,
      tenantId,
      hasImpersonationAccess && impersonation?.impersonationLogId
        ? {
            actingAsClient: true,
            agencyTenantId: impersonation.agencyTenantId!,
            impersonationLogId: impersonation.impersonationLogId,
          }
        : undefined
    );

    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: tokens.refreshToken, ...computeActivityUpdate(user, 'refresh') },
    });
    await this.activityMonths.record(user.id);

    return tokens;
  }

  async logout(userId: string, impersonationLogId?: string) {
    if (impersonationLogId) {
      await this.closeImpersonationLog(impersonationLogId);
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });

    this.jwtCache.invalidateUser(userId);

    return { message: 'Sesión cerrada correctamente' };
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Don't reveal if user exists
      return { message: 'Si el email existe, recibirás un enlace de recuperación' };
    }

    const resetToken = randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 3600000); // 1 hour

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: resetToken,
        resetPasswordExpires: resetExpires,
      },
    });

    // Send reset email (awaited: serverless freezes the function after the response)
    await this.emailService.sendPasswordReset({
      to: user.email,
      firstName: user.firstName,
      resetToken,
    });

    return { message: 'Si el email existe, recibirás un enlace de recuperación' };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        resetPasswordToken: token,
        resetPasswordExpires: { gt: new Date() },
      },
    });

    if (!user) {
      throw new BadRequestException('Token inválido o expirado');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetPasswordToken: null,
        resetPasswordExpires: null,
        refreshToken: null, // Invalidate all sessions
      },
    });

    this.jwtCache.invalidateUser(user.id);

    return { message: 'Contraseña actualizada correctamente' };
  }

  async verifyEmail(token: string) {
    const user = await this.prisma.user.findFirst({
      where: { emailVerifyToken: token },
    });

    if (!user) {
      throw new NotFoundException('Token de verificación inválido');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        emailVerifiedAt: new Date(),
        emailVerifyToken: null,
      },
    });

    return { message: 'Email verificado correctamente' };
  }

  async getMe(
    userId: string,
    context?: { actingAsClient: boolean; impersonatedTenantId?: string }
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        emailVerified: true,
        isActive: true,
        lastLoginAt: true,
        lastActiveTenantId: true,
        createdAt: true,
        tenantUsers: {
          select: {
            role: true,
            isOwner: true,
            tenant: {
              select: {
                id: true,
                businessName: true,
                nif: true,
                setupCompleted: true,
                subscription: {
                  select: {
                    plan: {
                      select: { tier: true, name: true, slug: true },
                    },
                  },
                },
                logoUrl: true,
                accountType: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const tenants = (user as any).tenantUsers.map((tu: any) => ({
      tenant: tu.tenant,
      role: tu.role,
      isOwner: tu.isOwner,
    }));

    // When the agency is impersonating a client, the JWT tenantId is the client's tenantId.
    // The client tenant is NOT in the user's direct memberships, so we fetch it separately
    // and return it as currentTenant so the frontend can restore the impersonation context
    // correctly after a page reload.
    if (context?.actingAsClient && context.impersonatedTenantId) {
      const impersonatedTenant = await this.prisma.tenant.findUnique({
        where: { id: context.impersonatedTenantId },
        select: {
          id: true,
          businessName: true,
          nif: true,
          setupCompleted: true,
          subscription: {
            select: {
              plan: {
                select: { tier: true, name: true, slug: true },
              },
            },
          },
          logoUrl: true,
          accountType: true,
        },
      });

      return { ...user, tenants, actingAsClient: true, currentTenant: impersonatedTenant };
    }

    return { ...user, tenants };
  }

  async updateProfile(userId: string, dto: { firstName?: string; lastName?: string }) {
    const updateData: { firstName?: string; lastName?: string } = {};
    if (dto.firstName !== undefined) updateData.firstName = dto.firstName;
    if (dto.lastName !== undefined) updateData.lastName = dto.lastName;

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        emailVerified: true,
        lastActiveTenantId: true,
      },
    });

    return user;
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, passwordHash: true },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Agency-created accounts have no password until they activate their account
    if (!user.passwordHash) {
      throw new BadRequestException(
        'Esta cuenta aún no tiene contraseña. Actívala primero desde el enlace recibido por email.'
      );
    }

    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('La contraseña actual no es correcta');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    this.jwtCache.invalidateUser(userId);

    return { message: 'Contraseña actualizada correctamente' };
  }

  // ─── Account activation (agency-created accounts) ────────────────────────

  private readonly ACTIVATION_TOKEN_REGEX = /^[a-f0-9]{64}$/;

  async validateActivationToken(token: string) {
    // Short-circuit: token must be 64-char hex — never hit the DB for garbage input
    if (!this.ACTIVATION_TOKEN_REGEX.test(token)) {
      throw new BadRequestException('El enlace de activación no es válido o ha expirado');
    }

    const user = await this.prisma.user.findFirst({
      where: {
        accountActivationToken: token,
        accountActivationExpires: { gt: new Date() },
      },
      select: {
        email: true,
        tenantUsers: {
          select: {
            tenant: {
              select: {
                id: true,
                businessName: true,
                clientRelations: {
                  select: {
                    agencyTenant: { select: { businessName: true } },
                  },
                  take: 1,
                },
              },
            },
          },
          take: 1,
        },
      },
    });

    if (!user) {
      throw new BadRequestException('El enlace de activación no es válido o ha expirado');
    }

    const tenantUser = user.tenantUsers[0];
    const tenant = tenantUser?.tenant;
    const agencyName = tenant?.clientRelations[0]?.agencyTenant?.businessName ?? null;

    return {
      email: user.email,
      businessName: tenant?.businessName ?? '',
      agencyName,
    };
  }

  async activateAccount(dto: ActivateAccountDto) {
    // Short-circuit: token must be 64-char hex — never hit the DB for garbage input
    if (!this.ACTIVATION_TOKEN_REGEX.test(dto.token)) {
      throw new BadRequestException('El enlace de activación no es válido o ha expirado');
    }

    // Fetch only what we need — no full tenant include
    const user = await this.prisma.user.findFirst({
      where: {
        accountActivationToken: dto.token,
        accountActivationExpires: { gt: new Date() },
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        lastActiveTenantId: true,
        tenantUsers: {
          select: {
            tenantId: true,
            role: true,
            isOwner: true,
            tenant: {
              select: {
                id: true,
                businessName: true,
                nif: true,
                setupCompleted: true,
                accountType: true,
                subscription: {
                  include: {
                    plan: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new BadRequestException('El enlace de activación no es válido o ha expirado');
    }

    const tenantUsers = (user as any).tenantUsers as Array<{ tenantId: string; role: string; isOwner: boolean; tenant: { id: string; businessName: string; nif: string; setupCompleted: boolean; accountType: string; subscription: any } }>;
    const activeTenantId = user.lastActiveTenantId ?? tenantUsers[0]?.tenantId;
    if (!activeTenantId) {
      throw new BadRequestException('No se encontró empresa asociada a esta cuenta');
    }

    // Hash password and generate tokens in parallel — no DB needed yet
    const [passwordHash, tokens] = await Promise.all([
      bcrypt.hash(dto.password, 12),
      this.generateTokens(user.id, user.email, activeTenantId),
    ]);

    // Single DB write: profile + clear activation token + set refresh token
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        emailVerified: true,
        emailVerifiedAt: new Date(),
        accountActivationToken: null,
        accountActivationExpires: null,
        refreshToken: tokens.refreshToken,
        lastLoginAt: new Date(),
        lastActiveAt: new Date(),
      },
    });
    await this.activityMonths.record(user.id);

    const activeTenantUser = tenantUsers.find((tu) => tu.tenantId === activeTenantId);

    // Notify agency owners (awaited: serverless freezes the function after the response) if this account was created by an agency
    this.notifyAgencyOnClientActivation(
      activeTenantId,
      activeTenantUser?.tenant.businessName ?? '',
      activeTenantUser?.tenant.nif ?? ''
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        emailVerified: true,
        lastActiveTenantId: activeTenantId,
      },
      tenants: tenantUsers.map((tu) => ({
        tenant: tu.tenant,
        role: tu.role,
        isOwner: tu.isOwner,
      })),
      currentTenant: {
        id: activeTenantUser?.tenant.id ?? activeTenantId,
        businessName: activeTenantUser?.tenant.businessName ?? '',
        nif: activeTenantUser?.tenant.nif ?? '',
        setupCompleted: activeTenantUser?.tenant.setupCompleted ?? false,
        accountType: activeTenantUser?.tenant.accountType ?? 'INDIVIDUAL',
        subscription: activeTenantUser?.tenant.subscription ?? null,
      },
      ...tokens,
    };
  }

  private async notifyAgencyOnClientActivation(
    clientTenantId: string,
    clientBusinessName: string,
    clientNif: string
  ): Promise<void> {
    try {
      const agencyRelations = await this.prisma.agencyClientRelation.findMany({
        where: { clientTenantId },
        include: {
          agencyTenant: {
            select: {
              businessName: true,
              tenantUsers: {
                where: { role: { in: ['OWNER', 'ADMIN'] } },
                select: { user: { select: { email: true } } },
              },
            },
          },
        },
      });

      const frontendUrl =
        this.configService.get<string>('FRONTEND_URL') ?? 'https://app.novafactura.es';

      for (const relation of agencyRelations) {
        const agencyEmails = relation.agencyTenant.tenantUsers
          .map((tu) => tu.user.email)
          .filter(Boolean);

        if (agencyEmails.length === 0) continue;

        const dashboardUrl = `${frontendUrl}/dashboard/asesoria/clientes/${clientTenantId}`;

        await this.emailService.sendClientActivatedNotification({
          to: agencyEmails,
          agencyName: relation.agencyTenant.businessName,
          clientBusinessName,
          clientNif,
          dashboardUrl,
        });
      }
    } catch (err) {
      // Never let notification failure break the activation flow
      this.logger.error('Error notifying agency on client activation', err);
    }
  }

  private async generateTokens(
    userId: string,
    email: string,
    tenantId: string,
    impersonation?: {
      actingAsClient: true;
      agencyTenantId: string;
      impersonationLogId: string;
    }
  ) {
    const payload = {
      sub: userId,
      email,
      tenantId,
      ...(impersonation
        ? {
            actingAsClient: true,
            agencyTenantId: impersonation.agencyTenantId,
            impersonationLogId: impersonation.impersonationLogId,
          }
        : {}),
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
        expiresIn: this.configService.get<string>('JWT_ACCESS_EXPIRATION') || '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRATION') || '7d',
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }
}
