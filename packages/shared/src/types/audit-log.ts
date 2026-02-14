export interface AuditLog {
  id: string;
  tenantId: string;
  entityType: string;
  entityId: string;
  action: string;
  changes: Record<string, unknown>;
  actorId?: string;
  projectId?: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

export type AuditAction =
  | 'PROJECT_CREATED'
  | 'PROJECT_UPDATED'
  | 'PROJECT_STAGE_ADVANCED'
  | 'PROJECT_STAGE_OVERRIDDEN'
  | 'DOCUMENT_UPLOADED'
  | 'DOCUMENT_VERSION_CREATED'
  | 'DOCUMENT_CANONICAL_SET'
  | 'COMMENT_CREATED'
  | 'COMMENT_UPDATED'
  | 'COMMENT_RESOLVED'
  | 'CHECKLIST_ITEM_UPDATED'
  | 'CHECKLIST_SIGNED_OFF'
  | 'REVIEW_CLEARANCE_GRANTED'
  | 'USER_CREATED'
  | 'USER_UPDATED'
  | 'USER_DEACTIVATED'
  | 'TENANT_UPDATED'
  | 'TEAM_MEMBER_ADDED'
  | 'TEAM_MEMBER_REMOVED';
