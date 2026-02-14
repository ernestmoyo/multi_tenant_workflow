import { z } from 'zod';

import { FunctionalRoleSchema, SystemRoleSchema } from '../enums.js';

export const createUserSchema = z.object({
  email: z.string().email().max(320),
  password: z.string().min(8).max(128),
  fullName: z.string().min(1).max(255),
  title: z.string().max(255).optional(),
  department: z.string().max(255).optional(),
  functionalRole: FunctionalRoleSchema,
  secondaryRoles: z.array(FunctionalRoleSchema).default([]),
  systemRole: SystemRoleSchema.default('VIEWER'),
});

export const updateUserSchema = z.object({
  fullName: z.string().min(1).max(255).optional(),
  title: z.string().max(255).optional(),
  department: z.string().max(255).optional(),
  functionalRole: FunctionalRoleSchema.optional(),
  secondaryRoles: z.array(FunctionalRoleSchema).optional(),
  systemRole: SystemRoleSchema.optional(),
  isActive: z.boolean().optional(),
  updatedAt: z.string().datetime(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  tenantSlug: z.string().min(1),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
