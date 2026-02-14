// File upload constraints
export const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB
export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
  'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
  'application/msword', // .doc
  'application/vnd.ms-excel', // .xls
  'application/vnd.ms-powerpoint', // .ppt
  'text/plain',
  'text/csv',
  'image/png',
  'image/jpeg',
] as const;

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

// SLA defaults (in hours)
export const SLA_DEFAULTS = {
  CRITICAL_ACKNOWLEDGE: 24,
  CRITICAL_RESOLVE: 72,
  MAJOR_ACKNOWLEDGE: 48,
  MAJOR_RESOLVE: 120,
  STANDARD_ACKNOWLEDGE: 72,
  STANDARD_RESOLVE: 168,
  MINOR_RESOLVE: 120,
} as const;

// JWT token lifetimes
export const TOKEN_EXPIRY = {
  ACCESS_TOKEN: '15m',
  REFRESH_TOKEN: '7d',
} as const;

// Project number format
export const PROJECT_NUMBER_FORMAT = {
  SEPARATOR: '-',
  PADDING: 4,
} as const;
