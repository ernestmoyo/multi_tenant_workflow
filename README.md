# GateKeeper — DFI Review Orchestration Platform

GateKeeper is an enterprise-grade multi-tenant platform built for Development Finance Institutions (DFIs). It streamlines the investment project lifecycle — from pipeline origination through board approval to supervision — ensuring that review comments are never lost, reviewers are never missed, and decisions are always tracked.

## Architecture

```
multi_tenant_workflow/
├── apps/
│   ├── api/          # Express REST API (Node.js + TypeScript)
│   └── web/          # React SPA (Vite + Tailwind CSS)
├── packages/
│   ├── shared/       # Shared types, enums, Zod schemas, error classes
│   ├── tsconfig/     # Shared TypeScript configurations
│   └── eslint-config/# Shared ESLint rules
└── infra/            # Docker Compose for dev services
```

**Monorepo** managed by [Turborepo](https://turbo.build/) with npm workspaces.

## Tech Stack

| Layer        | Technology                                   |
| ------------ | -------------------------------------------- |
| Frontend     | React 19, TypeScript, Vite 6, Tailwind CSS 4 |
| UI           | shadcn/ui (Radix UI primitives)              |
| State        | Zustand + TanStack React Query               |
| API          | Express 5, Zod validation                    |
| Database     | PostgreSQL 16+ with Prisma ORM               |
| Tenant Isolation | Row-Level Security (RLS) policies        |
| File Storage | S3-compatible (MinIO for dev, AWS S3 for prod) |
| Auth         | JWT (strategy pattern for future OIDC swap)  |
| Cache        | Redis (optional, graceful degradation)       |

## Key Features

### Multi-Tenancy
- **Triple-layer isolation**: PostgreSQL RLS + middleware enforcement + explicit service parameters
- Each tenant has its own configuration, branding, and user base
- Cross-tenant data access is architecturally impossible

### Project Lifecycle
- **9-stage workflow**: Pipeline → Concept → Appraisal → IC Review → Negotiation → Board → Commitment → Supervision → Evaluation
- Auto-generated project numbers (e.g., `MDF-2026-0001`)
- Optimistic locking on all updates (409 Conflict on stale data)
- Full audit trail with before/after diffs

### Document Management
- Upload documents with metadata (stage, type, version label)
- Version chains with predecessor tracking
- Canonical marking (one canonical per project + type + stage)
- Immutable files — documents are never modified or deleted after creation
- S3-compatible storage with presigned download URLs

### Authentication & Authorization
- JWT authentication (15-minute access tokens, 7-day refresh)
- 23 functional roles (IO, Analyst, Risk, E&S, Legal, etc.)
- 5 system roles (Super Admin, Tenant Admin, Project Admin, Viewer, External Reviewer)
- Strategy pattern enables future Keycloak/OIDC integration

### Frontend
- Responsive dashboard with project statistics
- Project list with search, filtering by stage, and pagination
- Project detail with tabs (Overview, Documents, Team)
- Document upload with drag-and-drop support
- Version management and canonical controls

## Prerequisites

- **Node.js** 20+ (tested with v24)
- **PostgreSQL** 16+ running locally or via Docker
- **npm** 10+
- **Redis** 7+ (optional — app degrades gracefully without it)
- **MinIO** or S3 (optional — needed only for document upload features)

## Quick Start

### 1. Clone and install dependencies

```bash
git clone https://github.com/ernestmoyo/multi_tenant_workflow.git
cd multi_tenant_workflow
npm install
```

### 2. Set up the database

Create a PostgreSQL database and role:

```sql
CREATE ROLE gatekeeper WITH LOGIN PASSWORD 'gatekeeper_dev' CREATEDB;
CREATE DATABASE gatekeeper_dev OWNER gatekeeper;
```

### 3. Configure environment

Create `apps/api/.env`:

```env
DATABASE_URL="postgresql://gatekeeper:gatekeeper_dev@localhost:5432/gatekeeper_dev"
REDIS_URL="redis://localhost:6379/0"
JWT_SECRET="change-me-to-a-long-random-string-at-least-32-chars"
PORT=3001
NODE_ENV=development
LOG_LEVEL=debug

# S3 / MinIO (optional, for document uploads)
S3_ENDPOINT="http://localhost:9000"
S3_BUCKET="gatekeeper-documents"
S3_ACCESS_KEY="minioadmin"
S3_SECRET_KEY="minioadmin"
S3_REGION="us-east-1"
S3_FORCE_PATH_STYLE="true"
```

### 4. Run migrations and seed

```bash
cd apps/api
npx prisma migrate deploy
npx prisma db seed
```

### 5. Start development servers

From the project root:

```bash
npx turbo dev
```

This starts:
- **API** at http://localhost:3001
- **Web** at http://localhost:5173

### 6. Log in

Open http://localhost:5173 and sign in with any demo account:

| Email                          | Role            | Password     |
| ------------------------------ | --------------- | ------------ |
| io.lead@meridian-dfi.dev       | Investment Officer | Demo1234! |
| analyst@meridian-dfi.dev       | Analyst         | Demo1234!    |
| risk@meridian-dfi.dev          | Risk Specialist | Demo1234!    |
| es.specialist@meridian-dfi.dev | E&S Specialist  | Demo1234!    |
| legal@meridian-dfi.dev         | Legal Counsel   | Demo1234!    |
| admin@meridian-dfi.dev         | Super Admin     | Demo1234!    |
| tenant.admin@meridian-dfi.dev  | Tenant Admin    | Demo1234!    |
| portfolio@meridian-dfi.dev     | Portfolio Mgr   | Demo1234!    |
| governance@meridian-dfi.dev    | Governance      | Demo1234!    |
| impact@meridian-dfi.dev        | Impact          | Demo1234!    |

All accounts belong to the demo tenant **Meridian Development Finance** (slug: `meridian-dfi`).

## API Endpoints

### Auth
| Method | Path                  | Description         |
| ------ | --------------------- | ------------------- |
| POST   | /api/v1/auth/login    | Login               |
| POST   | /api/v1/auth/refresh  | Refresh token       |
| GET    | /api/v1/auth/me       | Get current profile |

### Projects
| Method | Path                              | Description            |
| ------ | --------------------------------- | ---------------------- |
| GET    | /api/v1/projects                  | List (filterable)      |
| POST   | /api/v1/projects                  | Create                 |
| GET    | /api/v1/projects/:id              | Get by ID              |
| PATCH  | /api/v1/projects/:id              | Update                 |
| PATCH  | /api/v1/projects/:id/team         | Update team members    |

### Documents
| Method | Path                                        | Description            |
| ------ | ------------------------------------------- | ---------------------- |
| GET    | /api/v1/projects/:projectId/documents       | List for project       |
| POST   | /api/v1/projects/:projectId/documents       | Upload new document    |
| GET    | /api/v1/documents/:id                       | Get by ID              |
| GET    | /api/v1/documents/:id/download              | Get download URL       |
| POST   | /api/v1/documents/:id/versions              | Upload new version     |
| PATCH  | /api/v1/documents/:id/canonical             | Mark as canonical      |
| GET    | /api/v1/documents/:id/versions              | Get version history    |

### Users
| Method | Path                  | Description              |
| ------ | --------------------- | ------------------------ |
| GET    | /api/v1/users         | List (admin filter)      |
| GET    | /api/v1/users/:id     | Get by ID                |
| POST   | /api/v1/users         | Create (admin only)      |
| PATCH  | /api/v1/users/:id     | Update (admin only)      |

### Tenants
| Method | Path                  | Description              |
| ------ | --------------------- | ------------------------ |
| GET    | /api/v1/tenants       | List (super admin only)  |
| POST   | /api/v1/tenants       | Create (super admin)     |
| GET    | /api/v1/tenants/:id   | Get by ID                |
| PATCH  | /api/v1/tenants/:id   | Update                   |

All endpoints (except auth/login and health) require:
- `Authorization: Bearer <token>` header
- `X-Tenant-ID: <uuid>` header

## Database Schema

The Prisma schema includes these models:

- **Tenant** — Multi-tenant organizations
- **User** — Users scoped to tenants with functional + system roles
- **Project** — Investment projects with 9-stage lifecycle
- **Document** — Immutable versioned documents with S3 storage
- **Comment** — Review comments on documents (Phase 2)
- **Checklist / ChecklistItem** — Stage gate checklists (Phase 2)
- **StageGateRecord** — Stage transition audit (Phase 2)
- **Review** — Cross-functional reviews (Phase 2)
- **AuditLog** — Complete mutation history

All tenant-scoped tables are protected by Row-Level Security policies.

## Project Structure (API)

```
apps/api/src/
├── config/          # Zod-validated environment config
├── lib/
│   ├── prisma.ts    # Tenant-scoped Prisma client (RLS)
│   ├── logger.ts    # Pino structured logging
│   ├── redis.ts     # Redis with graceful degradation
│   ├── password.ts  # bcryptjs hashing
│   ├── storage.ts   # S3 storage service
│   └── file-utils.ts# File hashing and validation
├── middleware/
│   ├── request-id   # UUID per request
│   ├── tenant       # X-Tenant-ID extraction and validation
│   ├── auth         # JWT verification + role guards
│   ├── validate     # Zod schema validation
│   ├── audit        # Automatic audit logging
│   └── error-handler# Global error handler
└── modules/
    ├── auth/        # Login, refresh, profile
    ├── users/       # User CRUD
    ├── tenants/     # Tenant CRUD
    ├── projects/    # Project CRUD + team management
    └── documents/   # Document upload + versioning
```

## Scripts

```bash
# Development
npx turbo dev          # Start all apps
npx turbo build        # Build all packages
npx turbo lint         # Lint all packages

# Database
cd apps/api
npx prisma migrate dev     # Create and apply migration
npx prisma migrate deploy  # Apply pending migrations
npx prisma db seed         # Seed demo data
npx prisma studio          # Open Prisma Studio GUI

# API Testing
cd apps/api
node test-api.mjs          # Run integration tests
```

## Design Decisions

1. **Zod schemas are shared** between frontend and backend via `@gatekeeper/shared`, ensuring consistent validation.
2. **RLS + middleware + service params** provide defense-in-depth for tenant isolation.
3. **Optimistic locking** via `updatedAt` comparison prevents lost updates in concurrent editing.
4. **Documents are immutable** — once uploaded, a file record cannot be modified or deleted, only superseded by a new version.
5. **JWT strategy pattern** allows swapping JWT auth for Keycloak OIDC without changing business logic.
6. **Audit logging** captures every mutation with user, action, entity, and before/after changes.

## License

Private — All rights reserved.
