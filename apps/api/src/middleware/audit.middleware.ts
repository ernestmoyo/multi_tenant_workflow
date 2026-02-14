import type { Request } from 'express';

import { prisma } from '../lib/prisma.js';
import { logger } from '../lib/logger.js';

interface AuditParams {
  entityType: string;
  entityId: string;
  action: string;
  changes?: Record<string, unknown>;
  projectId?: string;
}

/**
 * Creates an audit log entry. Called from services after mutations.
 */
export async function createAuditLog(req: Request, params: AuditParams): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        tenantId: req.tenantId!,
        entityType: params.entityType,
        entityId: params.entityId,
        action: params.action,
        changes: params.changes ?? {},
        actorId: req.user?.id,
        projectId: params.projectId,
        ipAddress: req.ip || req.socket.remoteAddress || null,
        userAgent: req.headers['user-agent']?.slice(0, 500) || null,
      },
    });
  } catch (err) {
    // Audit log failures should not break the request
    logger.error({ err, audit: params }, 'Failed to create audit log entry');
  }
}

/**
 * Computes a diff between old and new objects for audit logging.
 */
export function computeChanges(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
): Record<string, { from: unknown; to: unknown }> {
  const changes: Record<string, { from: unknown; to: unknown }> = {};
  for (const key of Object.keys(after)) {
    if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
      changes[key] = { from: before[key], to: after[key] };
    }
  }
  return changes;
}
