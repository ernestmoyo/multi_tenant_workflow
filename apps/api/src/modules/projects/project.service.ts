import {
  ConflictError,
  NotFoundError,
  type CreateProjectInput,
  type UpdateProjectInput,
  type ProjectFilterInput,
  parsePagination,
  buildPaginatedResponse,
} from '@gatekeeper/shared';
import type { Prisma } from '@prisma/client';

import { prisma } from '../../lib/prisma.js';

/**
 * Generates the next project number for a tenant.
 * Format: {PREFIX}-{YEAR}-{NNNN}
 */
async function generateProjectNumber(tenantId: string): Promise<string> {
  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
  const prefix = (tenant?.config as Record<string, unknown>)?.projectNumberPrefix || 'PRJ';
  const year = new Date().getFullYear();

  const lastProject = await prisma.project.findFirst({
    where: {
      tenantId,
      projectNumber: { startsWith: `${prefix}-${year}-` },
    },
    orderBy: { projectNumber: 'desc' },
    select: { projectNumber: true },
  });

  let seq = 1;
  if (lastProject) {
    const parts = lastProject.projectNumber.split('-');
    const lastSeq = parseInt(parts[parts.length - 1], 10);
    if (!isNaN(lastSeq)) seq = lastSeq + 1;
  }

  return `${prefix}-${year}-${seq.toString().padStart(4, '0')}`;
}

export async function createProject(tenantId: string, userId: string, input: CreateProjectInput) {
  const projectNumber = await generateProjectNumber(tenantId);

  return prisma.project.create({
    data: {
      tenantId,
      projectNumber,
      name: input.name,
      clientName: input.clientName,
      countryCodes: input.countryCodes,
      sector: input.sector,
      subSector: input.subSector,
      instrumentType: input.instrumentType as never,
      proposedAmountUsd: input.proposedAmountUsd ? parseFloat(input.proposedAmountUsd) : null,
      totalProjectCostUsd: input.totalProjectCostUsd
        ? parseFloat(input.totalProjectCostUsd)
        : null,
      esCategory: input.esCategory as never,
      ioLeadId: input.ioLeadId || userId,
      teamMembers: input.teamMembers as never,
      metadata: input.metadata as never,
    },
    include: {
      ioLead: {
        select: { id: true, fullName: true, email: true, functionalRole: true },
      },
    },
  });
}

export async function listProjects(tenantId: string, filters: ProjectFilterInput) {
  const { skip, take } = parsePagination(filters);

  const where: Prisma.ProjectWhereInput = { tenantId };

  if (filters.currentStage) where.currentStage = filters.currentStage as never;
  if (filters.status) where.status = filters.status as never;
  if (filters.instrumentType) where.instrumentType = filters.instrumentType as never;
  if (filters.esCategory) where.esCategory = filters.esCategory as never;
  if (filters.ioLeadId) where.ioLeadId = filters.ioLeadId;
  if (filters.sector) where.sector = filters.sector;
  if (filters.countryCode) where.countryCodes = { has: filters.countryCode };
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { clientName: { contains: filters.search, mode: 'insensitive' } },
      { projectNumber: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  const orderBy: Prisma.ProjectOrderByWithRelationInput = {
    [filters.sortBy]: filters.sortOrder,
  };

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      skip,
      take,
      orderBy,
      include: {
        ioLead: {
          select: { id: true, fullName: true, email: true, functionalRole: true },
        },
        _count: { select: { documents: true, comments: true } },
      },
    }),
    prisma.project.count({ where }),
  ]);

  return buildPaginatedResponse(projects, total, filters.page, take);
}

export async function getProjectById(tenantId: string, projectId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, tenantId },
    include: {
      ioLead: {
        select: { id: true, fullName: true, email: true, functionalRole: true, title: true },
      },
      _count: { select: { documents: true, comments: true, checklists: true } },
    },
  });

  if (!project) throw new NotFoundError('Project', projectId);
  return project;
}

export async function updateProject(
  tenantId: string,
  projectId: string,
  userId: string,
  input: UpdateProjectInput,
) {
  const existing = await prisma.project.findFirst({
    where: { id: projectId, tenantId },
  });

  if (!existing) throw new NotFoundError('Project', projectId);

  // Optimistic locking
  if (new Date(input.updatedAt).getTime() !== existing.updatedAt.getTime()) {
    throw new ConflictError('Project has been modified since last fetch', {
      serverUpdatedAt: existing.updatedAt.toISOString(),
    });
  }

  const { updatedAt: _, ...updateFields } = input;

  const data: Prisma.ProjectUpdateInput = {};
  if (updateFields.name !== undefined) data.name = updateFields.name;
  if (updateFields.clientName !== undefined) data.clientName = updateFields.clientName;
  if (updateFields.countryCodes !== undefined) data.countryCodes = updateFields.countryCodes;
  if (updateFields.sector !== undefined) data.sector = updateFields.sector;
  if (updateFields.subSector !== undefined) data.subSector = updateFields.subSector;
  if (updateFields.instrumentType !== undefined)
    data.instrumentType = updateFields.instrumentType as never;
  if (updateFields.proposedAmountUsd !== undefined)
    data.proposedAmountUsd = updateFields.proposedAmountUsd
      ? parseFloat(updateFields.proposedAmountUsd)
      : null;
  if (updateFields.totalProjectCostUsd !== undefined)
    data.totalProjectCostUsd = updateFields.totalProjectCostUsd
      ? parseFloat(updateFields.totalProjectCostUsd)
      : null;
  if (updateFields.esCategory !== undefined)
    data.esCategory = updateFields.esCategory as never;
  if (updateFields.ioLeadId !== undefined)
    data.ioLead = updateFields.ioLeadId ? { connect: { id: updateFields.ioLeadId } } : { disconnect: true };
  if (updateFields.status !== undefined) data.status = updateFields.status as never;
  if (updateFields.metadata !== undefined) data.metadata = updateFields.metadata as never;

  return prisma.project.update({
    where: { id: projectId },
    data,
    include: {
      ioLead: {
        select: { id: true, fullName: true, email: true, functionalRole: true },
      },
    },
  });
}

export async function updateTeam(
  tenantId: string,
  projectId: string,
  teamMembers: { userId: string; role: string; assignedAt?: string }[],
  updatedAt: string,
) {
  const existing = await prisma.project.findFirst({
    where: { id: projectId, tenantId },
  });

  if (!existing) throw new NotFoundError('Project', projectId);

  if (new Date(updatedAt).getTime() !== existing.updatedAt.getTime()) {
    throw new ConflictError('Project has been modified since last fetch');
  }

  // Validate all user IDs exist in tenant
  const userIds = teamMembers.map((m) => m.userId);
  const users = await prisma.user.findMany({
    where: { id: { in: userIds }, tenantId },
    select: { id: true },
  });
  const foundIds = new Set(users.map((u) => u.id));
  const missing = userIds.filter((id) => !foundIds.has(id));
  if (missing.length > 0) {
    throw new NotFoundError(`Users: ${missing.join(', ')}`);
  }

  const membersWithTimestamp = teamMembers.map((m) => ({
    ...m,
    assignedAt: m.assignedAt || new Date().toISOString(),
  }));

  return prisma.project.update({
    where: { id: projectId },
    data: { teamMembers: membersWithTimestamp as never },
    include: {
      ioLead: {
        select: { id: true, fullName: true, email: true, functionalRole: true },
      },
    },
  });
}
