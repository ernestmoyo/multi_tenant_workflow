import type {
  ESCategory,
  FunctionalRole,
  InstrumentType,
  ProjectStage,
  ProjectStatus,
} from '../enums.js';

export interface TeamMember {
  userId: string;
  role: FunctionalRole;
  assignedAt: string;
}

export interface Project {
  id: string;
  tenantId: string;
  projectNumber: string;
  name: string;
  clientName: string;
  countryCodes: string[];
  sector?: string;
  subSector?: string;
  instrumentType: InstrumentType;
  proposedAmountUsd?: string;
  totalProjectCostUsd?: string;
  esCategory?: ESCategory;
  currentStage: ProjectStage;
  status: ProjectStatus;
  ioLeadId?: string;
  teamMembers: TeamMember[];
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}
