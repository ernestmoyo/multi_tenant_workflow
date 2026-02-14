import type { FunctionalRole, SystemRole } from '../enums.js';

export interface UserPreferences {
  emailNotifications: boolean;
  inAppNotifications: boolean;
  digestFrequency: 'daily' | 'weekly' | 'none';
  timezone?: string;
}

export interface User {
  id: string;
  tenantId: string;
  email: string;
  fullName: string;
  title?: string;
  department?: string;
  functionalRole: FunctionalRole;
  secondaryRoles: FunctionalRole[];
  systemRole: SystemRole;
  isActive: boolean;
  ssoSubjectId?: string;
  preferences: UserPreferences;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSummary {
  id: string;
  fullName: string;
  email: string;
  functionalRole: FunctionalRole;
  title?: string;
}
