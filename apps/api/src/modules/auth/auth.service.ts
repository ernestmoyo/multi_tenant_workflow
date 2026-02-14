import jwt from 'jsonwebtoken';

import { AuthenticationError } from '@gatekeeper/shared';
import type { User } from '@prisma/client';

import { config } from '../../config/index.js';
import { prisma } from '../../lib/prisma.js';
import { verifyPassword } from '../../lib/password.js';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface JWTPayload {
  sub: string;
  tenantId: string;
  email: string;
  systemRole: string;
  functionalRole: string;
  type: 'access' | 'refresh';
}

function generateTokenPair(user: User): TokenPair {
  const basePayload = {
    sub: user.id,
    tenantId: user.tenantId,
    email: user.email,
    systemRole: user.systemRole,
    functionalRole: user.functionalRole,
  };

  const accessToken = jwt.sign(
    { ...basePayload, type: 'access' },
    config.JWT_SECRET,
    {
      issuer: config.JWT_ISSUER,
      audience: config.JWT_AUDIENCE,
      expiresIn: '15m',
    },
  );

  const refreshToken = jwt.sign(
    { ...basePayload, type: 'refresh' },
    config.JWT_SECRET,
    {
      issuer: config.JWT_ISSUER,
      audience: config.JWT_AUDIENCE,
      expiresIn: '7d',
    },
  );

  return { accessToken, refreshToken, expiresIn: 900 }; // 15 min in seconds
}

export async function login(
  email: string,
  password: string,
  tenantSlug: string,
): Promise<{ tokens: TokenPair; user: Omit<User, 'passwordHash'> }> {
  // Find tenant by slug
  const tenant = await prisma.tenant.findUnique({
    where: { slug: tenantSlug },
  });

  if (!tenant || !tenant.isActive) {
    throw new AuthenticationError('Invalid credentials');
  }

  // Find user in tenant
  const user = await prisma.user.findUnique({
    where: { tenantId_email: { tenantId: tenant.id, email } },
  });

  if (!user || !user.isActive || !user.passwordHash) {
    throw new AuthenticationError('Invalid credentials');
  }

  // Verify password
  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    throw new AuthenticationError('Invalid credentials');
  }

  // Update last login
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const tokens = generateTokenPair(user);

  // Omit passwordHash from response
  const { passwordHash: _, ...userWithoutPassword } = user;

  return { tokens, user: userWithoutPassword };
}

export async function refreshAccessToken(refreshToken: string): Promise<TokenPair> {
  let payload: JWTPayload;

  try {
    payload = jwt.verify(refreshToken, config.JWT_SECRET, {
      issuer: config.JWT_ISSUER,
      audience: config.JWT_AUDIENCE,
    }) as JWTPayload;
  } catch {
    throw new AuthenticationError('Invalid refresh token');
  }

  if (payload.type !== 'refresh') {
    throw new AuthenticationError('Invalid token type');
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
  });

  if (!user || !user.isActive) {
    throw new AuthenticationError('User not found or inactive');
  }

  return generateTokenPair(user);
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { tenant: { select: { id: true, name: true, slug: true, config: true } } },
  });

  if (!user) {
    throw new AuthenticationError('User not found');
  }

  const { passwordHash: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
}
