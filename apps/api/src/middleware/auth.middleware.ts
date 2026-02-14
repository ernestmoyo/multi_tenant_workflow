import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

import { AuthenticationError, AuthorizationError } from '@gatekeeper/shared';
import type { FunctionalRole, SystemRole } from '@prisma/client';

import { config } from '../config/index.js';
import { prisma } from '../lib/prisma.js';

export interface JWTPayload {
  sub: string;
  tenantId: string;
  email: string;
  systemRole: string;
  functionalRole: string;
  type: 'access' | 'refresh';
}

/**
 * Verifies JWT access token and loads the user from the database.
 * Attaches user to request.
 */
export async function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AuthenticationError('Missing or invalid Authorization header');
    }

    const token = authHeader.slice(7);
    let payload: JWTPayload;

    try {
      payload = jwt.verify(token, config.JWT_SECRET, {
        issuer: config.JWT_ISSUER,
        audience: config.JWT_AUDIENCE,
      }) as JWTPayload;
    } catch {
      throw new AuthenticationError('Invalid or expired token');
    }

    if (payload.type !== 'access') {
      throw new AuthenticationError('Invalid token type');
    }

    // Verify tenant matches
    if (req.tenantId && payload.tenantId !== req.tenantId) {
      throw new AuthorizationError('Token tenant does not match request tenant');
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || !user.isActive) {
      throw new AuthenticationError('User not found or inactive');
    }

    if (user.tenantId !== payload.tenantId) {
      throw new AuthorizationError('User tenant mismatch');
    }

    req.user = user;
    if (!req.tenantId) {
      req.tenantId = user.tenantId;
    }

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Requires specific system roles.
 */
export function requireSystemRole(...roles: SystemRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AuthenticationError());
      return;
    }
    if (!roles.includes(req.user.systemRole)) {
      next(new AuthorizationError(`Requires one of: ${roles.join(', ')}`));
      return;
    }
    next();
  };
}

/**
 * Requires specific functional roles (checks primary and secondary).
 */
export function requireFunctionalRole(...roles: FunctionalRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AuthenticationError());
      return;
    }
    const userRoles = [req.user.functionalRole, ...req.user.secondaryRoles];
    const hasRole = roles.some((role) => userRoles.includes(role));
    if (!hasRole) {
      // Admins bypass functional role checks
      if (
        req.user.systemRole === 'SUPER_ADMIN' ||
        req.user.systemRole === 'TENANT_ADMIN'
      ) {
        next();
        return;
      }
      next(new AuthorizationError(`Requires one of functional roles: ${roles.join(', ')}`));
      return;
    }
    next();
  };
}
