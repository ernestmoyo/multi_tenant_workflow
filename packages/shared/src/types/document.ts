import type { DocumentType, DocumentVersionLabel, ProjectStage } from '../enums.js';

export interface Document {
  id: string;
  projectId: string;
  tenantId: string;
  stage: ProjectStage;
  documentType: DocumentType;
  version: number;
  versionLabel: DocumentVersionLabel;
  fileName: string;
  fileStorageKey: string;
  fileHash: string;
  fileSizeBytes: number;
  mimeType: string;
  ownerId: string;
  isCanonical: boolean;
  predecessorId?: string;
  uploadedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}
