import {
  ConflictError,
  NotFoundError,
  type CreateTenantInput,
  type UpdateTenantInput,
  parsePagination,
  buildPaginatedResponse,
} from '@gatekeeper/shared';

import { prisma } from '../../lib/prisma.js';

export async function listTenants(query: { page?: number; limit?: number }) {
  const { skip, take } = parsePagination(query);

  const [tenants, total] = await Promise.all([
    prisma.tenant.findMany({
      skip,
      take,
      orderBy: { name: 'asc' },
    }),
    prisma.tenant.count(),
  ]);

  return buildPaginatedResponse(tenants, total, query.page ?? 1, take);
}

export async function getTenantById(tenantId: string) {
  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) throw new NotFoundError('Tenant', tenantId);
  return tenant;
}

export async function createTenant(input: CreateTenantInput) {
  return prisma.tenant.create({
    data: {
      name: input.name,
      slug: input.slug,
      config: input.config as never,
      subscriptionTier: input.subscriptionTier as never,
    },
  });
}

export async function updateTenant(tenantId: string, input: UpdateTenantInput) {
  const existing = await prisma.tenant.findUnique({ where: { id: tenantId } });
  if (!existing) throw new NotFoundError('Tenant', tenantId);

  if (new Date(input.updatedAt).getTime() !== existing.updatedAt.getTime()) {
    throw new ConflictError('Tenant has been modified since last fetch', {
      serverUpdatedAt: existing.updatedAt.toISOString(),
    });
  }

  const { updatedAt: _, ...updateData } = input;

  return prisma.tenant.update({
    where: { id: tenantId },
    data: updateData as never,
  });
}
