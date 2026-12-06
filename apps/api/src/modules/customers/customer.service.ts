import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma, AccountType, CustomerType as PrismaCustomerType } from '@prisma/client';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { QueryCustomerDto } from './dto/query-customer.dto';
import { CustomerType, isForeignCustomerType } from '@easyfactura/shared-types';
import {
  CustomerTaxFields,
  findCustomerTaxFieldsError,
  haveTaxFieldsChanged,
  normalizeCustomerTaxId,
} from './customer-tax-fields';

@Injectable()
export class CustomerService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateCustomerDto) {
    const nif = normalizeCustomerTaxId(dto.type, dto.nif);
    const country = this.resolveCountry(dto.type, dto.country);
    this.assertTaxFieldsMatchType({ type: dto.type, nif, postalCode: dto.postalCode, country });

    // Check if NIF already exists for this tenant (case-insensitive)
    const existing = await this.prisma.customer.findFirst({
      where: {
        tenantId,
        nif: { equals: nif, mode: 'insensitive' },
      },
    });
    if (existing) {
      throw new ConflictException('Ya existe un cliente con este NIF/CIF en tu empresa');
    }

    // Create customer
    return this.prisma.customer.create({
      data: {
        ...dto,
        ...this.spanishRegimeFlags(dto.type),
        type: dto.type as unknown as PrismaCustomerType,
        nif,
        country: country ?? undefined,
        tenantId,
      },
    });
  }

  async findAll(tenantId: string, query: QueryCustomerDto) {
    const { page = 1, limit = 20, search, type, active, sortBy, sortOrder = 'asc' } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.CustomerWhereInput = { tenantId };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { legalName: { contains: search, mode: 'insensitive' } },
        { nif: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (type) {
      where.type = type as unknown as PrismaCustomerType;
    }

    if (active !== undefined) {
      where.isActive = active;
    }

    // Búsqueda exacta por NIF (para detección de duplicados en el frontend)
    if (query.nif) {
      where.nif = { equals: query.nif.toUpperCase().trim(), mode: 'insensitive' };
    }

    const CUSTOMER_SORT_FIELDS: Record<string, true> = {
      name: true,
      nif: true,
      city: true,
      type: true,
      createdAt: true,
    };
    const orderBy = { [CUSTOMER_SORT_FIELDS[sortBy ?? ''] ? sortBy! : 'name']: sortOrder };

    const [data, total] = await Promise.all([
      this.prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy,
      }),
      this.prisma.customer.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(tenantId: string, id: string) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, tenantId },
      include: {
        invoices: {
          select: {
            id: true,
            number: true,
            issueDate: true,
            total: true,
            status: true,
          },
          orderBy: { issueDate: 'desc' },
          take: 10,
        },
      },
    });

    if (!customer) {
      throw new NotFoundException('Cliente no encontrado');
    }

    return customer;
  }

  async update(tenantId: string, id: string, dto: UpdateCustomerDto) {
    const customer = await this.findOne(tenantId, id);
    const storedTaxFields: CustomerTaxFields = {
      type: customer.type as unknown as CustomerType,
      nif: customer.nif,
      postalCode: customer.postalCode,
      country: customer.country,
    };
    const taxFields = this.mergeTaxFields(customer, dto);
    // Customers saved before these rules (e.g. imported) stay editable while
    // their tax data is left as it is.
    if (haveTaxFieldsChanged(storedTaxFields, taxFields)) {
      this.assertTaxFieldsMatchType(taxFields);
    }

    // If updating NIF, check it's not already used by another customer
    if (taxFields.nif !== customer.nif) {
      const existing = await this.prisma.customer.findFirst({
        where: { tenantId, nif: { equals: taxFields.nif, mode: 'insensitive' }, id: { not: id } },
      });

      if (existing) {
        throw new ConflictException('Ya existe un cliente con este NIF/CIF');
      }
    }

    const data: Prisma.CustomerUpdateInput = {
      ...dto,
      ...this.spanishRegimeFlags(taxFields.type),
      nif: haveTaxFieldsChanged(storedTaxFields, taxFields) ? taxFields.nif : undefined,
      country: taxFields.country ?? undefined,
      type: dto.type as unknown as PrismaCustomerType,
      legalName: dto.legalName !== undefined ? dto.legalName.trim() || null : undefined,
    };

    return this.prisma.customer.update({
      where: { id },
      data,
    });
  }

  /** Spanish customer types are always ES; foreign ones keep the given ISO code. */
  private resolveCountry(type: CustomerType, country: string | null | undefined) {
    const countryCode = country?.trim().toUpperCase() || null;
    return isForeignCustomerType(type) ? countryCode : (countryCode ?? 'ES');
  }

  /** Tax fields as they will be after the update: the DTO over the stored customer. */
  private mergeTaxFields(
    customer: {
      type: PrismaCustomerType;
      nif: string;
      postalCode: string | null;
      country: string | null;
    },
    dto: UpdateCustomerDto
  ): CustomerTaxFields {
    const type = dto.type ?? (customer.type as unknown as CustomerType);
    return {
      type,
      nif: normalizeCustomerTaxId(type, dto.nif ?? customer.nif),
      postalCode: dto.postalCode !== undefined ? dto.postalCode : customer.postalCode,
      country:
        dto.country !== undefined || dto.type !== undefined
          ? this.resolveCountry(type, dto.country ?? customer.country)
          : customer.country,
    };
  }

  /** REAGYP and Recargo de Equivalencia are Spanish regimes: never on an EU or non-EU customer. */
  private spanishRegimeFlags(type: CustomerType) {
    return isForeignCustomerType(type) ? { isReagyp: false, hasEquivalenceSurcharge: false } : {};
  }

  private assertTaxFieldsMatchType(fields: CustomerTaxFields): void {
    const error = findCustomerTaxFieldsError(fields);
    if (error) throw new BadRequestException(error);
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);

    // Soft delete by marking as inactive
    return this.prisma.customer.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async restore(tenantId: string, id: string) {
    await this.findOne(tenantId, id);

    return this.prisma.customer.update({
      where: { id },
      data: { isActive: true },
    });
  }

  // ─── Agency shared pool ─────────────────────────────────────────────────────

  /**
   * Returns the shared customer pool visible to the calling tenant.
   *
   * Two paths — determined exclusively from the DB (never from request data):
   *
   *   PATH A — tenant is a CLIENT of an agency AND the agency is impersonating them:
   *     Returns the agency's own directory + all sibling client tenants (minus self).
   *     If actingAsClient=false (the client logs in directly to their own account), the pool
   *     is hidden — the client must not see the agency's directory in their own workspace.
   *
   *   PATH B — tenant IS the agency itself, working in its own account:
   *     Returns all managed client tenants' directories.
   *     (The agency's own customers are already in "Tus contactos".)
   *
   *   NORMAL USERS (INDIVIDUAL / BUSINESS / COLLABORATIVE not linked to any agency):
   *     Returns [] immediately — zero extra DB queries, no data leakage.
   */
  async findAgencySharedPool(tenantId: string, actingAsClient: boolean, search?: string) {
    // Resolve the calling tenant's role in a single parallel round-trip.
    // accountType is read from the DB — never trusted from the request.
    const [clientRelation, tenant] = await Promise.all([
      this.prisma.agencyClientRelation.findFirst({
        where: { clientTenantId: tenantId },
        select: {
          agencyTenantId: true,
          agencyTenant: { select: { businessName: true } },
        },
      }),
      this.prisma.tenant.findUnique({
        where: { id: tenantId },
        select: { accountType: true },
      }),
    ]);

    const isAgency = tenant?.accountType === AccountType.AGENCY;

    // A client of an agency who logs in to their own account (not impersonated by the
    // agency) must NOT see the agency's directory. Only the agency can see/copy from the
    // shared pool when impersonating the client.
    if (clientRelation && !actingAsClient && !isAgency) return [];

    // Normal users are not a client of any agency AND are not an agency themselves.
    if (!clientRelation && !isAgency) return [];

    const allSourceIds: string[] = [];
    const tenantNameMap = new Map<string, string>();

    if (clientRelation) {
      // PATH A: calling tenant is a managed client.
      // Pool = agency own directory + all sibling clients (not self).
      const siblings = await this.prisma.agencyClientRelation.findMany({
        where: {
          agencyTenantId: clientRelation.agencyTenantId,
          clientTenantId: { not: tenantId },
        },
        select: {
          clientTenantId: true,
          clientTenant: { select: { businessName: true } },
        },
      });

      allSourceIds.push(clientRelation.agencyTenantId, ...siblings.map((s) => s.clientTenantId));
      tenantNameMap.set(clientRelation.agencyTenantId, clientRelation.agencyTenant.businessName);
      for (const s of siblings) {
        tenantNameMap.set(s.clientTenantId, s.clientTenant.businessName);
      }
    } else {
      // PATH B: calling tenant is the agency itself.
      // Pool = all managed client directories. Agency's own customers are already
      // shown in "Tus contactos", so we exclude the agency tenant from the pool.
      const clients = await this.prisma.agencyClientRelation.findMany({
        where: { agencyTenantId: tenantId },
        select: {
          clientTenantId: true,
          clientTenant: { select: { businessName: true } },
        },
      });

      if (!clients.length) return [];

      allSourceIds.push(...clients.map((c) => c.clientTenantId));
      for (const c of clients) {
        tenantNameMap.set(c.clientTenantId, c.clientTenant.businessName);
      }
    }

    const where: Prisma.CustomerWhereInput = {
      tenantId: { in: allSourceIds },
      isActive: true,
    };

    if (search?.trim()) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { nif: { contains: q, mode: 'insensitive' } },
      ];
    }

    const customers = await this.prisma.customer.findMany({
      where,
      // Fetch all matching records; deduplication by NIF happens below.
      // Do NOT apply take here — we need the full set to pick the most-recent per NIF.
      orderBy: { updatedAt: 'desc' },
    });

    // Deduplicate by NIF: keep only the most recently updated record per NIF.
    // The first record encountered wins because we ordered by updatedAt DESC.
    const seenNifs = new Map<string, (typeof customers)[0]>();
    for (const customer of customers) {
      const normalizedNif = customer.nif.toUpperCase();
      if (!seenNifs.has(normalizedNif)) {
        seenNifs.set(normalizedNif, customer);
      }
    }

    return Array.from(seenNifs.values())
      .sort((a, b) => a.name.localeCompare(b.name, 'es'))
      .slice(0, 50)
      .map((c) => ({
        ...c,
        sourceTenantId: c.tenantId,
        sourceTenantName: tenantNameMap.get(c.tenantId) ?? '',
      }));
  }

  /**
   * Copies a customer from the shared pool into the calling tenant's own directory.
   * If a customer with the same NIF already exists in this tenant, returns it as-is
   * (or reactivates it if it was soft-deleted).
   *
   * Mirrors the two-path logic of findAgencySharedPool:
   *   PATH A — tenant is a client AND actingAsClient=true (agency impersonation):
   *              pool is agency + sibling directories.
   *   PATH B — tenant is the agency → pool is all managed client directories.
   */
  async importFromAgencyPool(tenantId: string, actingAsClient: boolean, nif: string) {
    // accountType is read from the DB — never trusted from request input.
    const [clientRelation, tenant] = await Promise.all([
      this.prisma.agencyClientRelation.findFirst({
        where: { clientTenantId: tenantId },
        select: { agencyTenantId: true },
      }),
      this.prisma.tenant.findUnique({
        where: { id: tenantId },
        select: { accountType: true },
      }),
    ]);

    const isAgency = tenant?.accountType === AccountType.AGENCY;

    if (!clientRelation && !isAgency) {
      throw new ForbiddenException('Este tenant no tiene acceso al directorio compartido');
    }

    // A client who logs in to their own account (not impersonated by the agency) must NOT
    // be able to import from the agency's directory.
    if (clientRelation && !actingAsClient && !isAgency) {
      throw new ForbiddenException('Este tenant no tiene acceso al directorio compartido');
    }

    const normalizedNif = nif.toUpperCase().trim();

    // Return existing customer if already present in this tenant (active or inactive)
    // to avoid the unique constraint on (tenant_id, nif).
    const existing = await this.prisma.customer.findFirst({
      where: { tenantId, nif: { equals: normalizedNif, mode: 'insensitive' } },
    });
    if (existing) {
      if (!existing.isActive) {
        return this.prisma.customer.update({
          where: { id: existing.id },
          data: { isActive: true },
        });
      }
      return existing;
    }

    let allSourceIds: string[];

    if (clientRelation) {
      // PATH A: tenant is a managed client.
      const siblings = await this.prisma.agencyClientRelation.findMany({
        where: {
          agencyTenantId: clientRelation.agencyTenantId,
          clientTenantId: { not: tenantId },
        },
        select: { clientTenantId: true },
      });
      allSourceIds = [clientRelation.agencyTenantId, ...siblings.map((s) => s.clientTenantId)];
    } else {
      // PATH B: tenant is the agency itself.
      const clients = await this.prisma.agencyClientRelation.findMany({
        where: { agencyTenantId: tenantId },
        select: { clientTenantId: true },
      });
      allSourceIds = clients.map((c) => c.clientTenantId);
    }

    const source = await this.prisma.customer.findFirst({
      where: {
        tenantId: { in: allSourceIds },
        nif: { equals: normalizedNif, mode: 'insensitive' },
        isActive: true,
      },
      // Pick the most recently updated record if the NIF exists in multiple tenants.
      orderBy: { updatedAt: 'desc' },
    });

    if (!source) {
      throw new NotFoundException(
        `No se encontró ningún cliente con NIF ${normalizedNif} en el directorio`
      );
    }

    return this.prisma.customer.create({
      data: {
        tenantId,
        type: source.type,
        name: source.name,
        legalName: source.legalName,
        nif: source.nif,
        email: source.email,
        phone: source.phone,
        address: source.address,
        postalCode: source.postalCode,
        city: source.city,
        province: source.province,
        country: source.country,
        notes: source.notes,
        isActive: true,
      },
    });
  }
}
