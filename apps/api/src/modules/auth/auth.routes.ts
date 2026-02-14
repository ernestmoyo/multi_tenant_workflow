import { Router } from 'express';

import { loginSchema, refreshTokenSchema } from '@gatekeeper/shared';

import { authMiddleware } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';

import * as authService from './auth.service.js';

const router = Router();

// POST /auth/login
router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password, tenantSlug } = req.body;
    const result = await authService.login(email, password, tenantSlug);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
});

// POST /auth/refresh
router.post('/refresh', validate(refreshTokenSchema), async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const tokens = await authService.refreshAccessToken(refreshToken);
    res.json({ data: tokens });
  } catch (err) {
    next(err);
  }
});

// GET /auth/me
router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    const profile = await authService.getProfile(req.user!.id);
    res.json({ data: profile });
  } catch (err) {
    next(err);
  }
});

export { router as authRoutes };
