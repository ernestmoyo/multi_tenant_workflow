import { Router } from 'express';

import { createTenantSchema, updateTenantSchema } from '@gatekeeper/shared';

import { authMiddleware, requireSystemRole } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { createAuditLog } from '../../middleware/audit.middleware.js';

import * as tenantService from './tenant.service.js';

const router = Router();

// All tenant routes require auth
router.use(authMiddleware);

// GET /api/v1/tenants (super admin only)
router.get('/', requireSystemRole('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const result = await tenantService.listTenants(req.query as never);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/tenants/:id
router.get('/:id', requireSystemRole('SUPER_ADMIN', 'TENANT_ADMIN'), async (req, res, next) => {
  try {
    const tenant = await tenantService.getTenantById(req.params.id);
    res.json({ data: tenant });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/tenants (super admin only)
router.post(
  '/',
  requireSystemRole('SUPER_ADMIN'),
  validate(createTenantSchema),
  async (req, res, next) => {
    try {
      const tenant = await tenantService.createTenant(req.body);
      await createAuditLog(req, {
        entityType: 'tenant',
        entityId: tenant.id,
        action: 'TENANT_CREATED',
      });
      res.status(201).json({ data: tenant });
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /api/v1/tenants/:id
router.patch(
  '/:id',
  requireSystemRole('SUPER_ADMIN', 'TENANT_ADMIN'),
  validate(updateTenantSchema),
  async (req, res, next) => {
    try {
      const tenant = await tenantService.updateTenant(req.params.id, req.body);
      await createAuditLog(req, {
        entityType: 'tenant',
        entityId: tenant.id,
        action: 'TENANT_UPDATED',
      });
      res.json({ data: tenant });
    } catch (err) {
      next(err);
    }
  },
);

export { router as tenantRoutes };
