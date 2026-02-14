import { z } from 'zod';

import { DocumentTypeSchema, DocumentVersionLabelSchema, ProjectStageSchema } from '../enums.js';

export const uploadDocumentSchema = z.object({
  stage: ProjectStageSchema,
  documentType: DocumentTypeSchema,
  versionLabel: DocumentVersionLabelSchema.default('DRAFT_INTERNAL'),
});

export const uploadNewVersionSchema = z.object({
  versionLabel: DocumentVersionLabelSchema.default('DRAFT_INTERNAL'),
});

export const documentFilterSchema = z.object({
  stage: ProjectStageSchema.optional(),
  documentType: DocumentTypeSchema.optional(),
  isCanonical: z.coerce.boolean().optional(),
  versionLabel: DocumentVersionLabelSchema.optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type UploadDocumentInput = z.infer<typeof uploadDocumentSchema>;
export type UploadNewVersionInput = z.infer<typeof uploadNewVersionSchema>;
export type DocumentFilterInput = z.infer<typeof documentFilterSchema>;
