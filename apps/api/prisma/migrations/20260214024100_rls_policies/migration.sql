-- Enable Row-Level Security on all tenant-scoped tables
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stage_gate_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS policies for tenant isolation
-- These use the session variable 'app.current_tenant_id' set by the application layer.
-- A bypass flag 'app.bypass_rls' allows admin/migration operations.

CREATE POLICY tenant_isolation_tenants ON tenants
  USING (
    id::text = current_setting('app.current_tenant_id', TRUE)
    OR current_setting('app.bypass_rls', TRUE) = 'on'
  );

CREATE POLICY tenant_isolation_users ON users
  USING (
    tenant_id::text = current_setting('app.current_tenant_id', TRUE)
    OR current_setting('app.bypass_rls', TRUE) = 'on'
  );

CREATE POLICY tenant_isolation_projects ON projects
  USING (
    tenant_id::text = current_setting('app.current_tenant_id', TRUE)
    OR current_setting('app.bypass_rls', TRUE) = 'on'
  );

CREATE POLICY tenant_isolation_documents ON documents
  USING (
    tenant_id::text = current_setting('app.current_tenant_id', TRUE)
    OR current_setting('app.bypass_rls', TRUE) = 'on'
  );

CREATE POLICY tenant_isolation_comments ON comments
  USING (
    tenant_id::text = current_setting('app.current_tenant_id', TRUE)
    OR current_setting('app.bypass_rls', TRUE) = 'on'
  );

CREATE POLICY tenant_isolation_checklists ON checklists
  USING (
    tenant_id::text = current_setting('app.current_tenant_id', TRUE)
    OR current_setting('app.bypass_rls', TRUE) = 'on'
  );

-- Checklist items inherit isolation through their parent checklist join
-- but we add a direct policy via a subquery for defense in depth
CREATE POLICY tenant_isolation_checklist_items ON checklist_items
  USING (
    EXISTS (
      SELECT 1 FROM checklists c
      WHERE c.id = checklist_items.checklist_id
      AND (
        c.tenant_id::text = current_setting('app.current_tenant_id', TRUE)
        OR current_setting('app.bypass_rls', TRUE) = 'on'
      )
    )
    OR current_setting('app.bypass_rls', TRUE) = 'on'
  );

CREATE POLICY tenant_isolation_stage_gate_records ON stage_gate_records
  USING (
    tenant_id::text = current_setting('app.current_tenant_id', TRUE)
    OR current_setting('app.bypass_rls', TRUE) = 'on'
  );

CREATE POLICY tenant_isolation_reviews ON reviews
  USING (
    tenant_id::text = current_setting('app.current_tenant_id', TRUE)
    OR current_setting('app.bypass_rls', TRUE) = 'on'
  );

CREATE POLICY tenant_isolation_audit_logs ON audit_logs
  USING (
    tenant_id::text = current_setting('app.current_tenant_id', TRUE)
    OR current_setting('app.bypass_rls', TRUE) = 'on'
  );
