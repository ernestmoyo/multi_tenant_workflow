import { createHash, randomUUID } from 'node:crypto';

import { ValidationError, ALLOWED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from '@gatekeeper/shared';

/**
 * Computes the SHA-256 hash of a file buffer.
 */
export function computeFileHash(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex');
}

/**
 * Generates a unique storage key for a document.
 * Format: tenants/{tenantId}/projects/{projectId}/{stage}/{uuid}-{originalName}
 */
export function generateStorageKey(
  tenantId: string,
  projectId: string,
  stage: string,
  fileName: string,
): string {
  const uuid = randomUUID();
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  return `tenants/${tenantId}/projects/${projectId}/${stage}/${uuid}-${safeName}`;
}

/**
 * Validates the uploaded file's MIME type and size.
 * Throws ValidationError if invalid.
 */
export function validateFile(
  mimeType: string,
  sizeBytes: number,
  fileName: string,
): void {
  if (!ALLOWED_MIME_TYPES.includes(mimeType as (typeof ALLOWED_MIME_TYPES)[number])) {
    throw new ValidationError('Unsupported file type', [
      { path: 'file', message: `MIME type "${mimeType}" is not allowed. Allowed: ${ALLOWED_MIME_TYPES.join(', ')}` },
    ]);
  }

  if (sizeBytes > MAX_FILE_SIZE_BYTES) {
    const maxMB = Math.round(MAX_FILE_SIZE_BYTES / (1024 * 1024));
    throw new ValidationError('File too large', [
      { path: 'file', message: `File "${fileName}" exceeds the maximum size of ${maxMB}MB` },
    ]);
  }
}
