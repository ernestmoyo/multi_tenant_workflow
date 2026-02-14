import { Router } from 'express';

import { createUserSchema, updateUserSchema } from '@gatekeeper/shared';

import { tenantMiddleware } from '../../middleware/tenant.middleware.js';
import { authMiddleware, requireSystemRole } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { createAuditLog } from '../../middleware/audit.middleware.js';

import * as userService from './user.service.js';

const router = Router();

// All user routes require tenant + auth
router.use(tenantMiddleware, authMiddleware);

// GET /api/v1/users
router.get('/', async (req, res, next) => {
  try {
    const result = await userService.listUsers(req.tenantId!, req.query as never);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/users/:id
router.get('/:id', async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.tenantId!, req.params.id);
    res.json({ data: user });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/users (admin only)
router.post(
  '/',
  requireSystemRole('TENANT_ADMIN', 'SUPER_ADMIN'),
  validate(createUserSchema),
  async (req, res, next) => {
    try {
      const user = await userService.createUser(req.tenantId!, req.body);
      await createAuditLog(req, {
        entityType: 'user',
        entityId: user.id,
        action: 'USER_CREATED',
      });
      res.status(201).json({ data: user });
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /api/v1/users/:id (admin only)
router.patch(
  '/:id',
  requireSystemRole('TENANT_ADMIN', 'SUPER_ADMIN'),
  validate(updateUserSchema),
  async (req, res, next) => {
    try {
      const user = await userService.updateUser(req.tenantId!, req.params.id, req.body);
      await createAuditLog(req, {
        entityType: 'user',
        entityId: user.id,
        action: 'USER_UPDATED',
      });
      res.json({ data: user });
    } catch (err) {
      next(err);
    }
  },
);

export { router as userRoutes };
