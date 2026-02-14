import {
  NotFoundError,
  ValidationError,
  type UploadDocumentInput,
  type UploadNewVersionInput,
  type DocumentFilterInput,
  parsePagination,
  buildPaginatedResponse,
} from '@gatekeeper/shared';
import type { Prisma } from '@prisma/client';

import { prisma } from '../../lib/prisma.js';
import { uploadFile, getPresignedDownloadUrl } from '../../lib/storage.js';
import { computeFileHash, generateStorageKey, validateFile } from '../../lib/file-utils.js';

export async function uploadDocument(
  tenantId: string,
  projectId: string,
  userId: string,
  input: UploadDocumentInput,
  file: { buffer: Buffer; originalname: string; mimetype: string; size: number },
) {
  // Validate the project exists in this tenant
  const project = await prisma.project.findFirst({
    where: { id: projectId, tenantId },
  });
  if (!project) throw new NotFoundError('Project', projectId);

  // Validate file
  validateFile(file.mimetype, file.size, file.originalname);

  // Compute hash and generate storage key
  const fileHash = computeFileHash(file.buffer);
  const storageKey = generateStorageKey(tenantId, projectId, input.stage, file.originalname);

  // Upload to S3
  await uploadFile(storageKey, file.buffer, file.mimetype);

  // Create document record
  return prisma.document.create({
    data: {
      tenantId,
      projectId,
      stage: input.stage as never,
      documentType: input.documentType as never,
      versionLabel: input.versionLabel as never,
      version: 1,
      fileName: file.originalname,
      fileStorageKey: storageKey,
      fileHash,
      fileSizeBytes: file.size,
      mimeType: file.mimetype,
      ownerId: userId,
      isCanonical: false,
    },
    include: {
      owner: {
        select: { id: true, fullName: true, email: true },
      },
    },
  });
}

export async function uploadNewVersion(
  tenantId: string,
  documentId: string,
  userId: string,
  input: UploadNewVersionInput,
  file: { buffer: Buffer; originalname: string; mimetype: string; size: number },
) {
  // Find the predecessor document
  const predecessor = await prisma.document.findFirst({
    where: { id: documentId, tenantId },
  });
  if (!predecessor) throw new NotFoundError('Document', documentId);

  // Validate file
  validateFile(file.mimetype, file.size, file.originalname);

  const fileHash = computeFileHash(file.buffer);
  const storageKey = generateStorageKey(
    tenantId,
    predecessor.projectId,
    predecessor.stage,
    file.originalname,
  );

  await uploadFile(storageKey, file.buffer, file.mimetype);

  // New version gets the next version number in the chain
  const latestInChain = await prisma.document.findFirst({
    where: {
      tenantId,
      projectId: predecessor.projectId,
      documentType: predecessor.documentType,
      stage: predecessor.stage,
    },
    orderBy: { version: 'desc' },
    select: { version: true },
  });
  const nextVersion = (latestInChain?.version ?? 0) + 1;

  return prisma.document.create({
    data: {
      tenantId,
      projectId: predecessor.projectId,
      stage: predecessor.stage,
      documentType: predecessor.documentType,
      versionLabel: input.versionLabel as never,
      version: nextVersion,
      fileName: file.originalname,
      fileStorageKey: storageKey,
      fileHash,
      fileSizeBytes: file.size,
      mimeType: file.mimetype,
      ownerId: userId,
      isCanonical: false,
      predecessorId: predecessor.id,
    },
    include: {
      owner: {
        select: { id: true, fullName: true, email: true },
      },
    },
  });
}

export async function listDocuments(
  tenantId: string,
  projectId: string,
  filters: DocumentFilterInput,
) {
  const { skip, take } = parsePagination(filters);

  const where: Prisma.DocumentWhereInput = { tenantId, projectId };
  if (filters.stage) where.stage = filters.stage as never;
  if (filters.documentType) where.documentType = filters.documentType as never;
  if (filters.isCanonical !== undefined) where.isCanonical = filters.isCanonical;
  if (filters.versionLabel) where.versionLabel = filters.versionLabel as never;

  const [documents, total] = await Promise.all([
    prisma.document.findMany({
      where,
      skip,
      take,
      orderBy: [{ documentType: 'asc' }, { version: 'desc' }],
      include: {
        owner: {
          select: { id: true, fullName: true, email: true },
        },
      },
    }),
    prisma.document.count({ where }),
  ]);

  return buildPaginatedResponse(documents, total, filters.page, take);
}

export async function getDocumentById(tenantId: string, documentId: string) {
  const document = await prisma.document.findFirst({
    where: { id: documentId, tenantId },
    include: {
      owner: {
        select: { id: true, fullName: true, email: true },
      },
      predecessor: {
        select: { id: true, version: true, fileName: true, versionLabel: true },
      },
      successors: {
        select: { id: true, version: true, fileName: true, versionLabel: true },
        orderBy: { version: 'asc' },
      },
    },
  });

  if (!document) throw new NotFoundError('Document', documentId);
  return document;
}

export async function getDownloadUrl(tenantId: string, documentId: string) {
  const document = await prisma.document.findFirst({
    where: { id: documentId, tenantId },
    select: { fileStorageKey: true, fileName: true, mimeType: true },
  });

  if (!document) throw new NotFoundError('Document', documentId);

  const url = await getPresignedDownloadUrl(document.fileStorageKey);
  return { url, fileName: document.fileName, mimeType: document.mimeType };
}

export async function markCanonical(tenantId: string, documentId: string) {
  const document = await prisma.document.findFirst({
    where: { id: documentId, tenantId },
  });
  if (!document) throw new NotFoundError('Document', documentId);

  // Only one canonical per project + documentType + stage
  await prisma.$transaction([
    // Unmark any existing canonical for this combo
    prisma.document.updateMany({
      where: {
        tenantId,
        projectId: document.projectId,
        documentType: document.documentType,
        stage: document.stage,
        isCanonical: true,
      },
      data: { isCanonical: false },
    }),
    // Mark this one as canonical
    prisma.document.update({
      where: { id: documentId },
      data: { isCanonical: true },
    }),
  ]);

  return prisma.document.findFirst({
    where: { id: documentId },
    include: {
      owner: {
        select: { id: true, fullName: true, email: true },
      },
    },
  });
}

export async function getVersionHistory(tenantId: string, documentId: string) {
  const document = await prisma.document.findFirst({
    where: { id: documentId, tenantId },
    select: { projectId: true, documentType: true, stage: true },
  });
  if (!document) throw new NotFoundError('Document', documentId);

  // Get all versions of the same document type + stage combo
  return prisma.document.findMany({
    where: {
      tenantId,
      projectId: document.projectId,
      documentType: document.documentType,
      stage: document.stage,
    },
    orderBy: { version: 'desc' },
    include: {
      owner: {
        select: { id: true, fullName: true, email: true },
      },
    },
  });
}
