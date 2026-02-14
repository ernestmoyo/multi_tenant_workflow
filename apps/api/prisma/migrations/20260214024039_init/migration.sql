-- CreateEnum
CREATE TYPE "FunctionalRole" AS ENUM ('IO', 'ANALYST', 'SECTOR_MGR', 'UPSTREAM', 'RISK', 'PORTFOLIO', 'WORKOUT', 'ES_OPS', 'ES_ENV', 'ES_SOC', 'ES_POLICY', 'GOVERNANCE', 'LEGAL', 'INTEGRITY', 'CAO_LIAISON', 'IMPACT', 'TREASURY', 'CONTROLLER', 'DISBURSEMENT', 'ANALYTICS', 'COUNTRY_MGR', 'COUNTRY_ECON', 'EXEC');

-- CreateEnum
CREATE TYPE "SystemRole" AS ENUM ('SUPER_ADMIN', 'TENANT_ADMIN', 'PROJECT_ADMIN', 'VIEWER', 'EXTERNAL_REVIEWER');

-- CreateEnum
CREATE TYPE "ProjectStage" AS ENUM ('PIPELINE', 'CONCEPT', 'APPRAISAL', 'IC_REVIEW', 'NEGOTIATION', 'BOARD', 'COMMITMENT', 'SUPERVISION', 'EVALUATION');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('ACTIVE', 'ON_HOLD', 'DROPPED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "InstrumentType" AS ENUM ('LOAN', 'EQUITY', 'GUARANTEE', 'QUASI_EQUITY', 'ADVISORY');

-- CreateEnum
CREATE TYPE "ESCategory" AS ENUM ('A', 'B', 'FI', 'FI_1', 'FI_2', 'FI_3', 'C');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('CONCEPT_NOTE', 'APPRAISAL_MEMO', 'IC_PAPER', 'BOARD_PAPER', 'SUPERVISION_NOTE', 'ESRS', 'ESAP', 'LEGAL_OPINION', 'TERM_SHEET', 'CP_CHECKLIST', 'XPSR');

-- CreateEnum
CREATE TYPE "DocumentVersionLabel" AS ENUM ('DRAFT_INTERNAL', 'DRAFT_CROSSFUNCTIONAL', 'SUBMITTED', 'CLEARED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CommentStatus" AS ENUM ('OPEN', 'IN_DISCUSSION', 'AGREED_TO_IMPLEMENT', 'CLOSED_ADOPTED', 'CLOSED_NOT_ADOPTED', 'DEFERRED');

-- CreateEnum
CREATE TYPE "CommentSeverity" AS ENUM ('CRITICAL', 'MAJOR', 'STANDARD', 'MINOR', 'OBSERVATION');

-- CreateEnum
CREATE TYPE "ChecklistItemStatus" AS ENUM ('NOT_STARTED', 'COMPLIANT', 'NON_COMPLIANT', 'NOT_APPLICABLE', 'DEFERRED');

-- CreateEnum
CREATE TYPE "ChecklistOverallStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED');

-- CreateEnum
CREATE TYPE "ReviewStatusEnum" AS ENUM ('PENDING', 'IN_PROGRESS', 'CLEARED', 'CLEARED_WITH_CONDITIONS', 'REJECTED');

-- CreateEnum
CREATE TYPE "SubscriptionTier" AS ENUM ('STANDARD', 'PROFESSIONAL', 'ENTERPRISE');

-- CreateTable
CREATE TABLE "tenants" (
    "id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "config" JSONB NOT NULL DEFAULT '{}',
    "subscription_tier" "SubscriptionTier" NOT NULL DEFAULT 'STANDARD',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tenants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "password_hash" TEXT,
    "full_name" VARCHAR(255) NOT NULL,
    "title" VARCHAR(255),
    "department" VARCHAR(255),
    "functional_role" "FunctionalRole" NOT NULL,
    "secondary_roles" "FunctionalRole"[] DEFAULT ARRAY[]::"FunctionalRole"[],
    "system_role" "SystemRole" NOT NULL DEFAULT 'VIEWER',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sso_subject_id" VARCHAR(255),
    "preferences" JSONB NOT NULL DEFAULT '{}',
    "last_login_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "project_number" VARCHAR(50) NOT NULL,
    "name" VARCHAR(500) NOT NULL,
    "client_name" VARCHAR(500) NOT NULL,
    "country_codes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sector" VARCHAR(100),
    "sub_sector" VARCHAR(100),
    "instrument_type" "InstrumentType" NOT NULL,
    "proposed_amount_usd" DECIMAL(15,2),
    "total_project_cost_usd" DECIMAL(15,2),
    "es_category" "ESCategory",
    "current_stage" "ProjectStage" NOT NULL DEFAULT 'PIPELINE',
    "status" "ProjectStatus" NOT NULL DEFAULT 'ACTIVE',
    "io_lead_id" UUID,
    "team_members" JSONB NOT NULL DEFAULT '[]',
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documents" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "stage" "ProjectStage" NOT NULL,
    "document_type" "DocumentType" NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "version_label" "DocumentVersionLabel" NOT NULL DEFAULT 'DRAFT_INTERNAL',
    "file_name" VARCHAR(500) NOT NULL,
    "file_storage_key" VARCHAR(1024) NOT NULL,
    "file_hash" VARCHAR(64) NOT NULL,
    "file_size_bytes" BIGINT NOT NULL,
    "mime_type" VARCHAR(100) NOT NULL,
    "owner_id" UUID NOT NULL,
    "is_canonical" BOOLEAN NOT NULL DEFAULT false,
    "predecessor_id" UUID,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comments" (
    "id" UUID NOT NULL,
    "document_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "sequence_number" INTEGER NOT NULL,
    "section_reference" VARCHAR(255),
    "comment_text" TEXT NOT NULL,
    "commenter_id" UUID NOT NULL,
    "commenter_function" "FunctionalRole" NOT NULL,
    "severity" "CommentSeverity" NOT NULL DEFAULT 'STANDARD',
    "owner_id" UUID NOT NULL,
    "status" "CommentStatus" NOT NULL DEFAULT 'OPEN',
    "resolution_text" TEXT,
    "resolution_date" TIMESTAMP(3),
    "resolved_by_id" UUID,
    "due_date" TIMESTAMP(3),
    "is_blocking" BOOLEAN NOT NULL DEFAULT false,
    "parent_comment_id" UUID,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "checklists" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "stage" "ProjectStage" NOT NULL,
    "functional_role" "FunctionalRole" NOT NULL,
    "template_id" UUID,
    "completed_by_id" UUID,
    "completed_at" TIMESTAMP(3),
    "overall_status" "ChecklistOverallStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "checklists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "checklist_items" (
    "id" UUID NOT NULL,
    "checklist_id" UUID NOT NULL,
    "item_code" VARCHAR(20) NOT NULL,
    "item_text" TEXT NOT NULL,
    "category" VARCHAR(100),
    "is_mandatory" BOOLEAN NOT NULL DEFAULT true,
    "status" "ChecklistItemStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "evidence_notes" TEXT,
    "linked_comment_ids" UUID[] DEFAULT ARRAY[]::UUID[],
    "assessed_by_id" UUID,
    "assessed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "checklist_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stage_gate_records" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "from_stage" "ProjectStage" NOT NULL,
    "to_stage" "ProjectStage" NOT NULL,
    "transitioned_by_id" UUID NOT NULL,
    "transitioned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gate_snapshot" JSONB NOT NULL,
    "override_reason" TEXT,
    "override_approved_by_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stage_gate_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reviews" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "stage" "ProjectStage" NOT NULL,
    "document_id" UUID,
    "functional_role" "FunctionalRole" NOT NULL,
    "reviewer_id" UUID NOT NULL,
    "status" "ReviewStatusEnum" NOT NULL DEFAULT 'PENDING',
    "conditions" TEXT,
    "cleared_at" TIMESTAMP(3),
    "sla_deadline" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "entity_type" VARCHAR(50) NOT NULL,
    "entity_id" UUID NOT NULL,
    "action" VARCHAR(100) NOT NULL,
    "changes" JSONB NOT NULL DEFAULT '{}',
    "actor_id" UUID,
    "project_id" UUID,
    "ip_address" VARCHAR(45),
    "user_agent" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tenants_slug_key" ON "tenants"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "users_sso_subject_id_key" ON "users"("sso_subject_id");

-- CreateIndex
CREATE INDEX "users_tenant_id_idx" ON "users"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_tenant_id_email_key" ON "users"("tenant_id", "email");

-- CreateIndex
CREATE INDEX "projects_tenant_id_idx" ON "projects"("tenant_id");

-- CreateIndex
CREATE INDEX "projects_tenant_id_current_stage_idx" ON "projects"("tenant_id", "current_stage");

-- CreateIndex
CREATE INDEX "projects_tenant_id_status_idx" ON "projects"("tenant_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "projects_tenant_id_project_number_key" ON "projects"("tenant_id", "project_number");

-- CreateIndex
CREATE INDEX "documents_project_id_idx" ON "documents"("project_id");

-- CreateIndex
CREATE INDEX "documents_tenant_id_idx" ON "documents"("tenant_id");

-- CreateIndex
CREATE INDEX "documents_project_id_document_type_is_canonical_idx" ON "documents"("project_id", "document_type", "is_canonical");

-- CreateIndex
CREATE INDEX "comments_project_id_status_idx" ON "comments"("project_id", "status");

-- CreateIndex
CREATE INDEX "comments_owner_id_status_idx" ON "comments"("owner_id", "status");

-- CreateIndex
CREATE INDEX "comments_document_id_sequence_number_idx" ON "comments"("document_id", "sequence_number");

-- CreateIndex
CREATE INDEX "comments_tenant_id_idx" ON "comments"("tenant_id");

-- CreateIndex
CREATE INDEX "checklists_project_id_stage_idx" ON "checklists"("project_id", "stage");

-- CreateIndex
CREATE INDEX "checklists_tenant_id_idx" ON "checklists"("tenant_id");

-- CreateIndex
CREATE INDEX "checklist_items_checklist_id_idx" ON "checklist_items"("checklist_id");

-- CreateIndex
CREATE INDEX "stage_gate_records_project_id_idx" ON "stage_gate_records"("project_id");

-- CreateIndex
CREATE INDEX "stage_gate_records_tenant_id_idx" ON "stage_gate_records"("tenant_id");

-- CreateIndex
CREATE INDEX "reviews_project_id_stage_idx" ON "reviews"("project_id", "stage");

-- CreateIndex
CREATE INDEX "reviews_tenant_id_idx" ON "reviews"("tenant_id");

-- CreateIndex
CREATE INDEX "audit_logs_tenant_id_idx" ON "audit_logs"("tenant_id");

-- CreateIndex
CREATE INDEX "audit_logs_entity_type_entity_id_idx" ON "audit_logs"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "audit_logs_tenant_id_created_at_idx" ON "audit_logs"("tenant_id", "created_at");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_io_lead_id_fkey" FOREIGN KEY ("io_lead_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_predecessor_id_fkey" FOREIGN KEY ("predecessor_id") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_commenter_id_fkey" FOREIGN KEY ("commenter_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_resolved_by_id_fkey" FOREIGN KEY ("resolved_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_parent_comment_id_fkey" FOREIGN KEY ("parent_comment_id") REFERENCES "comments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklists" ADD CONSTRAINT "checklists_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklists" ADD CONSTRAINT "checklists_completed_by_id_fkey" FOREIGN KEY ("completed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklist_items" ADD CONSTRAINT "checklist_items_checklist_id_fkey" FOREIGN KEY ("checklist_id") REFERENCES "checklists"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklist_items" ADD CONSTRAINT "checklist_items_assessed_by_id_fkey" FOREIGN KEY ("assessed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stage_gate_records" ADD CONSTRAINT "stage_gate_records_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stage_gate_records" ADD CONSTRAINT "stage_gate_records_transitioned_by_id_fkey" FOREIGN KEY ("transitioned_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stage_gate_records" ADD CONSTRAINT "stage_gate_records_override_approved_by_id_fkey" FOREIGN KEY ("override_approved_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;
