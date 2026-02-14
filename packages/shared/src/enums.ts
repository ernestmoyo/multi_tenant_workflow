import { z } from 'zod';

// ─── Project Stage ────────────────────────────────────────────────
export const ProjectStage = {
  PIPELINE: 'PIPELINE',
  CONCEPT: 'CONCEPT',
  APPRAISAL: 'APPRAISAL',
  IC_REVIEW: 'IC_REVIEW',
  NEGOTIATION: 'NEGOTIATION',
  BOARD: 'BOARD',
  COMMITMENT: 'COMMITMENT',
  SUPERVISION: 'SUPERVISION',
  EVALUATION: 'EVALUATION',
} as const;
export type ProjectStage = (typeof ProjectStage)[keyof typeof ProjectStage];
export const ProjectStageSchema = z.nativeEnum(ProjectStage);

export const PROJECT_STAGE_ORDER: ProjectStage[] = [
  ProjectStage.PIPELINE,
  ProjectStage.CONCEPT,
  ProjectStage.APPRAISAL,
  ProjectStage.IC_REVIEW,
  ProjectStage.NEGOTIATION,
  ProjectStage.BOARD,
  ProjectStage.COMMITMENT,
  ProjectStage.SUPERVISION,
  ProjectStage.EVALUATION,
];

// ─── Project Status ───────────────────────────────────────────────
export const ProjectStatus = {
  ACTIVE: 'ACTIVE',
  ON_HOLD: 'ON_HOLD',
  DROPPED: 'DROPPED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;
export type ProjectStatus = (typeof ProjectStatus)[keyof typeof ProjectStatus];
export const ProjectStatusSchema = z.nativeEnum(ProjectStatus);

// ─── Functional Role ──────────────────────────────────────────────
export const FunctionalRole = {
  IO: 'IO',
  ANALYST: 'ANALYST',
  SECTOR_MGR: 'SECTOR_MGR',
  UPSTREAM: 'UPSTREAM',
  RISK: 'RISK',
  PORTFOLIO: 'PORTFOLIO',
  WORKOUT: 'WORKOUT',
  ES_OPS: 'ES_OPS',
  ES_ENV: 'ES_ENV',
  ES_SOC: 'ES_SOC',
  ES_POLICY: 'ES_POLICY',
  GOVERNANCE: 'GOVERNANCE',
  LEGAL: 'LEGAL',
  INTEGRITY: 'INTEGRITY',
  CAO_LIAISON: 'CAO_LIAISON',
  IMPACT: 'IMPACT',
  TREASURY: 'TREASURY',
  CONTROLLER: 'CONTROLLER',
  DISBURSEMENT: 'DISBURSEMENT',
  ANALYTICS: 'ANALYTICS',
  COUNTRY_MGR: 'COUNTRY_MGR',
  COUNTRY_ECON: 'COUNTRY_ECON',
  EXEC: 'EXEC',
} as const;
export type FunctionalRole = (typeof FunctionalRole)[keyof typeof FunctionalRole];
export const FunctionalRoleSchema = z.nativeEnum(FunctionalRole);

// ─── System Role ──────────────────────────────────────────────────
export const SystemRole = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  TENANT_ADMIN: 'TENANT_ADMIN',
  PROJECT_ADMIN: 'PROJECT_ADMIN',
  VIEWER: 'VIEWER',
  EXTERNAL_REVIEWER: 'EXTERNAL_REVIEWER',
} as const;
export type SystemRole = (typeof SystemRole)[keyof typeof SystemRole];
export const SystemRoleSchema = z.nativeEnum(SystemRole);

// ─── Instrument Type ──────────────────────────────────────────────
export const InstrumentType = {
  LOAN: 'LOAN',
  EQUITY: 'EQUITY',
  GUARANTEE: 'GUARANTEE',
  QUASI_EQUITY: 'QUASI_EQUITY',
  ADVISORY: 'ADVISORY',
} as const;
export type InstrumentType = (typeof InstrumentType)[keyof typeof InstrumentType];
export const InstrumentTypeSchema = z.nativeEnum(InstrumentType);

// ─── E&S Category ─────────────────────────────────────────────────
export const ESCategory = {
  A: 'A',
  B: 'B',
  FI: 'FI',
  FI_1: 'FI_1',
  FI_2: 'FI_2',
  FI_3: 'FI_3',
  C: 'C',
} as const;
export type ESCategory = (typeof ESCategory)[keyof typeof ESCategory];
export const ESCategorySchema = z.nativeEnum(ESCategory);

// ─── Document Type ────────────────────────────────────────────────
export const DocumentType = {
  CONCEPT_NOTE: 'CONCEPT_NOTE',
  APPRAISAL_MEMO: 'APPRAISAL_MEMO',
  IC_PAPER: 'IC_PAPER',
  BOARD_PAPER: 'BOARD_PAPER',
  SUPERVISION_NOTE: 'SUPERVISION_NOTE',
  ESRS: 'ESRS',
  ESAP: 'ESAP',
  LEGAL_OPINION: 'LEGAL_OPINION',
  TERM_SHEET: 'TERM_SHEET',
  CP_CHECKLIST: 'CP_CHECKLIST',
  XPSR: 'XPSR',
} as const;
export type DocumentType = (typeof DocumentType)[keyof typeof DocumentType];
export const DocumentTypeSchema = z.nativeEnum(DocumentType);

// ─── Document Version Label ───────────────────────────────────────
export const DocumentVersionLabel = {
  DRAFT_INTERNAL: 'DRAFT_INTERNAL',
  DRAFT_CROSSFUNCTIONAL: 'DRAFT_CROSSFUNCTIONAL',
  SUBMITTED: 'SUBMITTED',
  CLEARED: 'CLEARED',
  ARCHIVED: 'ARCHIVED',
} as const;
export type DocumentVersionLabel =
  (typeof DocumentVersionLabel)[keyof typeof DocumentVersionLabel];
export const DocumentVersionLabelSchema = z.nativeEnum(DocumentVersionLabel);

// ─── Comment Status ───────────────────────────────────────────────
export const CommentStatus = {
  OPEN: 'OPEN',
  IN_DISCUSSION: 'IN_DISCUSSION',
  AGREED_TO_IMPLEMENT: 'AGREED_TO_IMPLEMENT',
  CLOSED_ADOPTED: 'CLOSED_ADOPTED',
  CLOSED_NOT_ADOPTED: 'CLOSED_NOT_ADOPTED',
  DEFERRED: 'DEFERRED',
} as const;
export type CommentStatus = (typeof CommentStatus)[keyof typeof CommentStatus];
export const CommentStatusSchema = z.nativeEnum(CommentStatus);

// ─── Comment Severity ─────────────────────────────────────────────
export const CommentSeverity = {
  CRITICAL: 'CRITICAL',
  MAJOR: 'MAJOR',
  STANDARD: 'STANDARD',
  MINOR: 'MINOR',
  OBSERVATION: 'OBSERVATION',
} as const;
export type CommentSeverity = (typeof CommentSeverity)[keyof typeof CommentSeverity];
export const CommentSeveritySchema = z.nativeEnum(CommentSeverity);

// ─── Checklist Item Status ────────────────────────────────────────
export const ChecklistItemStatus = {
  NOT_STARTED: 'NOT_STARTED',
  COMPLIANT: 'COMPLIANT',
  NON_COMPLIANT: 'NON_COMPLIANT',
  NOT_APPLICABLE: 'NOT_APPLICABLE',
  DEFERRED: 'DEFERRED',
} as const;
export type ChecklistItemStatus =
  (typeof ChecklistItemStatus)[keyof typeof ChecklistItemStatus];
export const ChecklistItemStatusSchema = z.nativeEnum(ChecklistItemStatus);

// ─── Checklist Overall Status ─────────────────────────────────────
export const ChecklistStatus = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  BLOCKED: 'BLOCKED',
} as const;
export type ChecklistStatus = (typeof ChecklistStatus)[keyof typeof ChecklistStatus];
export const ChecklistStatusSchema = z.nativeEnum(ChecklistStatus);

// ─── Review Status ────────────────────────────────────────────────
export const ReviewStatus = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  CLEARED: 'CLEARED',
  CLEARED_WITH_CONDITIONS: 'CLEARED_WITH_CONDITIONS',
  REJECTED: 'REJECTED',
} as const;
export type ReviewStatus = (typeof ReviewStatus)[keyof typeof ReviewStatus];
export const ReviewStatusSchema = z.nativeEnum(ReviewStatus);

// ─── Subscription Tier ────────────────────────────────────────────
export const SubscriptionTier = {
  STANDARD: 'STANDARD',
  PROFESSIONAL: 'PROFESSIONAL',
  ENTERPRISE: 'ENTERPRISE',
} as const;
export type SubscriptionTier = (typeof SubscriptionTier)[keyof typeof SubscriptionTier];
export const SubscriptionTierSchema = z.nativeEnum(SubscriptionTier);

// ─── E&S Framework ────────────────────────────────────────────────
export const ESFramework = {
  IFC_PS: 'IFC_PS',
  AfDB_ISS: 'AfDB_ISS',
  EBRD_PR: 'EBRD_PR',
  CUSTOM: 'CUSTOM',
} as const;
export type ESFramework = (typeof ESFramework)[keyof typeof ESFramework];
export const ESFrameworkSchema = z.nativeEnum(ESFramework);
