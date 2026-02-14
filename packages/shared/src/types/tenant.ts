import type { ESFramework, SubscriptionTier } from '../enums.js';

export interface TenantBranding {
  logo?: string;
  primaryColor?: string;
  secondaryColor?: string;
  fontFamily?: string;
}

export interface SLAConfig {
  criticalAcknowledgeHours: number;
  criticalResolveHours: number;
  majorAcknowledgeHours: number;
  majorResolveHours: number;
  standardAcknowledgeHours: number;
  standardResolveHours: number;
  minorResolveHours: number;
}

export interface TenantConfig {
  branding: TenantBranding;
  esFramework: ESFramework;
  slaDefaults: SLAConfig;
  projectNumberPrefix: string;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  config: TenantConfig;
  subscriptionTier: SubscriptionTier;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
