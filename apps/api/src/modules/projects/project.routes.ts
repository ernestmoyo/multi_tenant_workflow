import { Router } from 'express';

import {
  createProjectSchema,
  updateProjectSchema,
  updateTeamSchema,
  projectFilterSchema,
} from '@gatekeeper/shared';

import { tenantMiddleware } from '../../middleware/tenant.middleware.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { createAuditLog, computeChanges } from '../../middleware/audit.middleware.js';

import * as projectService from './project.service.js';

const router = Router();

// All project routes require tenant + auth
router.use(tenantMiddleware, authMiddleware);

// GET /api/v1/projects
router.get('/', validate(projectFilterSchema, 'query'), async (req, res, next) => {
  try {
    const filters = (req as Record<string, unknown>).validatedQuery as Record<string, unknown>;
    const result = await projectService.listProjects(req.tenantId!, filters as never);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/projects/:id
router.get('/:id', async (req, res, next) => {
  try {
    const project = await projectService.getProjectById(req.tenantId!, req.params.id);
    res.json({ data: project });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/projects
router.post('/', validate(createProjectSchema), async (req, res, next) => {
  try {
    const project = await projectService.createProject(req.tenantId!, req.user!.id, req.body);
    await createAuditLog(req, {
      entityType: 'project',
      entityId: project.id,
      action: 'PROJECT_CREATED',
      projectId: project.id,
    });
    res.status(201).json({ data: project });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/projects/:id
router.patch('/:id', validate(updateProjectSchema), async (req, res, next) => {
  try {
    const before = await projectService.getProjectById(req.tenantId!, req.params.id);
    const project = await projectService.updateProject(
      req.tenantId!,
      req.params.id,
      req.user!.id,
      req.body,
    );
    const changes = computeChanges(
      before as unknown as Record<string, unknown>,
      project as unknown as Record<string, unknown>,
    );
    await createAuditLog(req, {
      entityType: 'project',
      entityId: project.id,
      action: 'PROJECT_UPDATED',
      changes,
      projectId: project.id,
    });
    res.json({ data: project });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/projects/:id/team
router.patch('/:id/team', validate(updateTeamSchema), async (req, res, next) => {
  try {
    const project = await projectService.updateTeam(
      req.tenantId!,
      req.params.id,
      req.body.teamMembers,
      req.body.updatedAt,
    );
    await createAuditLog(req, {
      entityType: 'project',
      entityId: project.id,
      action: 'TEAM_UPDATED',
      projectId: project.id,
    });
    res.json({ data: project });
  } catch (err) {
    next(err);
  }
});

export { router as projectRoutes };
