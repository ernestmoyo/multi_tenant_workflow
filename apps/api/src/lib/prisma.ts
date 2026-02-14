import { PrismaClient } from '@prisma/client';

import { config } from '../config/index.js';

// Admin client — bypasses RLS, used for migrations, seeding, and super admin ops
export const prisma = new PrismaClient({
  log: config.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

/**
 * Creates a tenant-scoped Prisma client by setting the PostgreSQL session variable
 * `app.current_tenant_id` before each query. This activates RLS policies.
 */
export function createTenantClient(tenantId: string) {
  return prisma.$extends({
    query: {
      $allOperations: async ({ args, query }) => {
        const [, result] = await prisma.$transaction([
          prisma.$executeRawUnsafe(`SET LOCAL app.current_tenant_id = '${tenantId}'`),
          query(args),
        ]);
        return result;
      },
    },
  });
}

/**
 * Execute a callback within a tenant-scoped context.
 * Sets the RLS session variable for the transaction duration.
 */
export async function withTenantScope<T>(
  tenantId: string,
  callback: (tx: PrismaClient) => Promise<T>,
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe(`SET LOCAL app.current_tenant_id = '${tenantId}'`);
    return callback(tx as unknown as PrismaClient);
  });
}

/**
 * Execute within a context that bypasses RLS (for admin operations).
 */
export async function withBypassRLS<T>(callback: (tx: PrismaClient) => Promise<T>): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe(`SET LOCAL app.bypass_rls = 'on'`);
    return callback(tx as unknown as PrismaClient);
  });
}
