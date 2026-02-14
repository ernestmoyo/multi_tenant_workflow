import { z } from 'zod';

import {
  ESCategorySchema,
  FunctionalRoleSchema,
  InstrumentTypeSchema,
  ProjectStageSchema,
  ProjectStatusSchema,
} from '../enums.js';

export const teamMemberSchema = z.object({
  userId: z.string().uuid(),
  role: FunctionalRoleSchema,
  assignedAt: z.string().datetime().optional(),
});

export const createProjectSchema = z.object({
  name: z.string().min(1).max(500),
  clientName: z.string().min(1).max(500),
  countryCodes: z.array(z.string().length(3)).min(1),
  sector: z.string().max(100).optional(),
  subSector: z.string().max(100).optional(),
  instrumentType: InstrumentTypeSchema,
  proposedAmountUsd: z.string().optional(),
  totalProjectCostUsd: z.string().optional(),
  esCategory: ESCategorySchema.optional(),
  ioLeadId: z.string().uuid().optional(),
  teamMembers: z.array(teamMemberSchema).default([]),
  metadata: z.record(z.unknown()).default({}),
});

export const updateProjectSchema = z.object({
  name: z.string().min(1).max(500).optional(),
  clientName: z.string().min(1).max(500).optional(),
  countryCodes: z.array(z.string().length(3)).min(1).optional(),
  sector: z.string().max(100).optional(),
  subSector: z.string().max(100).optional(),
  instrumentType: InstrumentTypeSchema.optional(),
  proposedAmountUsd: z.string().nullable().optional(),
  totalProjectCostUsd: z.string().nullable().optional(),
  esCategory: ESCategorySchema.nullable().optional(),
  ioLeadId: z.string().uuid().nullable().optional(),
  status: ProjectStatusSchema.optional(),
  metadata: z.record(z.unknown()).optional(),
  updatedAt: z.string().datetime(),
});

export const updateTeamSchema = z.object({
  teamMembers: z.array(teamMemberSchema),
  updatedAt: z.string().datetime(),
});

export const projectFilterSchema = z.object({
  search: z.string().optional(),
  currentStage: ProjectStageSchema.optional(),
  status: ProjectStatusSchema.optional(),
  instrumentType: InstrumentTypeSchema.optional(),
  esCategory: ESCategorySchema.optional(),
  ioLeadId: z.string().uuid().optional(),
  countryCode: z.string().length(3).optional(),
  sector: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.enum(['name', 'createdAt', 'updatedAt', 'projectNumber', 'currentStage']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type UpdateTeamInput = z.infer<typeof updateTeamSchema>;
export type ProjectFilterInput = z.infer<typeof projectFilterSchema>;
