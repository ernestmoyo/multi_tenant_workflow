import type { NextFunction, Request, Response } from 'express';

import { NotFoundError, ValidationError } from '@gatekeeper/shared';

import { prisma } from '../lib/prisma.js';

/**
 * Extracts and validates the tenant from X-Tenant-ID header.
 * Attaches tenantId to request for use by downstream middleware and handlers.
 */
export async function tenantMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const tenantId = req.headers['x-tenant-id'] as string | undefined;

    if (!tenantId) {
      throw new ValidationError('X-Tenant-ID header is required');
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { id: true, isActive: true },
    });

    if (!tenant) {
      throw new NotFoundError('Tenant', tenantId);
    }

    if (!tenant.isActive) {
      throw new ValidationError('Tenant is inactive');
    }

    req.tenantId = tenant.id;
    next();
  } catch (err) {
    next(err);
  }
}
