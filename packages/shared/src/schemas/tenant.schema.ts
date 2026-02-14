import { z } from 'zod';

import { ESFrameworkSchema, SubscriptionTierSchema } from '../enums.js';

export const tenantBrandingSchema = z.object({
  logo: z.string().url().optional(),
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(),
  fontFamily: z.string().optional(),
});

export const slaConfigSchema = z.object({
  criticalAcknowledgeHours: z.number().int().positive(),
  criticalResolveHours: z.number().int().positive(),
  majorAcknowledgeHours: z.number().int().positive(),
  majorResolveHours: z.number().int().positive(),
  standardAcknowledgeHours: z.number().int().positive(),
  standardResolveHours: z.number().int().positive(),
  minorResolveHours: z.number().int().positive(),
});

export const tenantConfigSchema = z.object({
  branding: tenantBrandingSchema,
  esFramework: ESFrameworkSchema,
  slaDefaults: slaConfigSchema,
  projectNumberPrefix: z.string().min(2).max(10),
});

export const createTenantSchema = z.object({
  name: z.string().min(1).max(255),
  slug: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens only'),
  config: tenantConfigSchema,
  subscriptionTier: SubscriptionTierSchema.default('STANDARD'),
});

export const updateTenantSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  config: tenantConfigSchema.partial().optional(),
  subscriptionTier: SubscriptionTierSchema.optional(),
  isActive: z.boolean().optional(),
  updatedAt: z.string().datetime(),
});

export type CreateTenantInput = z.infer<typeof createTenantSchema>;
export type UpdateTenantInput = z.infer<typeof updateTenantSchema>;
