import { Router } from 'express';
import multer from 'multer';

import {
  uploadDocumentSchema,
  uploadNewVersionSchema,
  documentFilterSchema,
  MAX_FILE_SIZE_BYTES,
} from '@gatekeeper/shared';

import { tenantMiddleware } from '../../middleware/tenant.middleware.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { createAuditLog } from '../../middleware/audit.middleware.js';

import * as documentService from './document.service.js';

// Multer for multipart uploads — files stored in memory buffer
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
});

// ── Project-scoped routes: /api/v1/projects/:projectId/documents ──
const projectDocumentRouter = Router({ mergeParams: true });
projectDocumentRouter.use(tenantMiddleware, authMiddleware);

// GET /api/v1/projects/:projectId/documents
projectDocumentRouter.get('/', validate(documentFilterSchema, 'query'), async (req, res, next) => {
  try {
    const filters = (req as Record<string, unknown>).validatedQuery as Record<string, unknown>;
    const result = await documentService.listDocuments(
      req.tenantId!,
      req.params.projectId,
      filters as never,
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/projects/:projectId/documents
projectDocumentRouter.post(
  '/',
  upload.single('file'),
  async (req, res, next) => {
    try {
      const parsed = uploadDocumentSchema.parse(req.body);

      if (!req.file) {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: 'File is required', requestId: req.id },
        });
        return;
      }

      const document = await documentService.uploadDocument(
        req.tenantId!,
        req.params.projectId,
        req.user!.id,
        parsed,
        req.file,
      );

      await createAuditLog(req, {
        entityType: 'document',
        entityId: document.id,
        action: 'DOCUMENT_UPLOADED',
        projectId: req.params.projectId,
      });

      res.status(201).json({ data: document });
    } catch (err) {
      next(err);
    }
  },
);

// ── Document-specific routes: /api/v1/documents/:id ──
const documentRouter = Router();
documentRouter.use(tenantMiddleware, authMiddleware);

// GET /api/v1/documents/:id
documentRouter.get('/:id', async (req, res, next) => {
  try {
    const document = await documentService.getDocumentById(req.tenantId!, req.params.id);
    res.json({ data: document });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/documents/:id/download
documentRouter.get('/:id/download', async (req, res, next) => {
  try {
    const result = await documentService.getDownloadUrl(req.tenantId!, req.params.id);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/documents/:id/versions
documentRouter.post(
  '/:id/versions',
  upload.single('file'),
  async (req, res, next) => {
    try {
      const parsed = uploadNewVersionSchema.parse(req.body);

      if (!req.file) {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: 'File is required', requestId: req.id },
        });
        return;
      }

      const document = await documentService.uploadNewVersion(
        req.tenantId!,
        req.params.id,
        req.user!.id,
        parsed,
        req.file,
      );

      await createAuditLog(req, {
        entityType: 'document',
        entityId: document.id,
        action: 'DOCUMENT_VERSION_UPLOADED',
        projectId: document.projectId,
      });

      res.status(201).json({ data: document });
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /api/v1/documents/:id/canonical
documentRouter.patch('/:id/canonical', async (req, res, next) => {
  try {
    const document = await documentService.markCanonical(req.tenantId!, req.params.id);

    await createAuditLog(req, {
      entityType: 'document',
      entityId: req.params.id,
      action: 'DOCUMENT_MARKED_CANONICAL',
      projectId: document!.projectId,
    });

    res.json({ data: document });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/documents/:id/versions
documentRouter.get('/:id/versions', async (req, res, next) => {
  try {
    const versions = await documentService.getVersionHistory(req.tenantId!, req.params.id);
    res.json({ data: versions });
  } catch (err) {
    next(err);
  }
});

export { projectDocumentRouter, documentRouter as documentRoutes };
