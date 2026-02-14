import {
  ConflictError,
  NotFoundError,
  type CreateUserInput,
  type UpdateUserInput,
  parsePagination,
  buildPaginatedResponse,
} from '@gatekeeper/shared';
import type { Prisma } from '@prisma/client';

import { prisma } from '../../lib/prisma.js';
import { hashPassword } from '../../lib/password.js';

export async function listUsers(
  tenantId: string,
  query: {
    page?: number;
    limit?: number;
    functionalRole?: string;
    systemRole?: string;
    isActive?: boolean;
    search?: string;
  },
) {
  const { skip, take } = parsePagination(query);

  const where: Prisma.UserWhereInput = { tenantId };
  if (query.functionalRole) where.functionalRole = query.functionalRole as never;
  if (query.systemRole) where.systemRole = query.systemRole as never;
  if (query.isActive !== undefined) where.isActive = query.isActive;
  if (query.search) {
    where.OR = [
      { fullName: { contains: query.search, mode: 'insensitive' } },
      { email: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take,
      orderBy: { fullName: 'asc' },
      select: {
        id: true,
        email: true,
        fullName: true,
        title: true,
        department: true,
        functionalRole: true,
        secondaryRoles: true,
        systemRole: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
    }),
    prisma.user.count({ where }),
  ]);

  return buildPaginatedResponse(users, total, query.page ?? 1, take);
}

export async function getUserById(tenantId: string, userId: string) {
  const user = await prisma.user.findFirst({
    where: { id: userId, tenantId },
    select: {
      id: true,
      tenantId: true,
      email: true,
      fullName: true,
      title: true,
      department: true,
      functionalRole: true,
      secondaryRoles: true,
      systemRole: true,
      isActive: true,
      preferences: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) throw new NotFoundError('User', userId);
  return user;
}

export async function createUser(tenantId: string, input: CreateUserInput) {
  const passwordHash = await hashPassword(input.password);

  return prisma.user.create({
    data: {
      tenantId,
      email: input.email,
      passwordHash,
      fullName: input.fullName,
      title: input.title,
      department: input.department,
      functionalRole: input.functionalRole as never,
      secondaryRoles: input.secondaryRoles as never,
      systemRole: input.systemRole as never,
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      functionalRole: true,
      systemRole: true,
      createdAt: true,
    },
  });
}

export async function updateUser(tenantId: string, userId: string, input: UpdateUserInput) {
  const existing = await prisma.user.findFirst({ where: { id: userId, tenantId } });
  if (!existing) throw new NotFoundError('User', userId);

  // Optimistic locking
  if (new Date(input.updatedAt).getTime() !== existing.updatedAt.getTime()) {
    throw new ConflictError('User has been modified since last fetch', {
      serverUpdatedAt: existing.updatedAt.toISOString(),
    });
  }

  const { updatedAt: _, ...updateData } = input;

  return prisma.user.update({
    where: { id: userId },
    data: updateData as Prisma.UserUpdateInput,
    select: {
      id: true,
      email: true,
      fullName: true,
      title: true,
      department: true,
      functionalRole: true,
      secondaryRoles: true,
      systemRole: true,
      isActive: true,
      updatedAt: true,
    },
  });
}
