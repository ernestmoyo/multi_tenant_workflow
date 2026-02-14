import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const passwordHash = await bcrypt.hash('Demo1234!', 12);

  // ─── Create Demo Tenant ─────────────────────────────────────────
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'meridian-dfi' },
    update: {},
    create: {
      name: 'Meridian Development Finance',
      slug: 'meridian-dfi',
      subscriptionTier: 'ENTERPRISE',
      config: {
        branding: {
          primaryColor: '#1a365d',
          secondaryColor: '#2b6cb0',
        },
        esFramework: 'IFC_PS',
        slaDefaults: {
          criticalAcknowledgeHours: 24,
          criticalResolveHours: 72,
          majorAcknowledgeHours: 48,
          majorResolveHours: 120,
          standardAcknowledgeHours: 72,
          standardResolveHours: 168,
          minorResolveHours: 120,
        },
        projectNumberPrefix: 'MDF',
      },
    },
  });

  console.log(`Tenant created: ${tenant.name} (${tenant.id})`);

  // ─── Create Users ───────────────────────────────────────────────
  const users = [
    {
      email: 'admin@meridian-dfi.dev',
      fullName: 'Sarah Chen',
      title: 'Chief Executive Officer',
      department: 'Executive Management',
      functionalRole: 'EXEC' as const,
      systemRole: 'SUPER_ADMIN' as const,
    },
    {
      email: 'tenant.admin@meridian-dfi.dev',
      fullName: 'James Okafor',
      title: 'Regional Manager, East Africa',
      department: 'Manufacturing & Services',
      functionalRole: 'SECTOR_MGR' as const,
      systemRole: 'TENANT_ADMIN' as const,
    },
    {
      email: 'io.lead@meridian-dfi.dev',
      fullName: 'Maria Santos',
      title: 'Senior Investment Officer',
      department: 'Manufacturing & Services',
      functionalRole: 'IO' as const,
      systemRole: 'PROJECT_ADMIN' as const,
    },
    {
      email: 'analyst@meridian-dfi.dev',
      fullName: 'David Kim',
      title: 'Investment Analyst',
      department: 'Manufacturing & Services',
      functionalRole: 'ANALYST' as const,
      systemRole: 'VIEWER' as const,
    },
    {
      email: 'es.specialist@meridian-dfi.dev',
      fullName: 'Amara Diallo',
      title: 'Senior Environmental Specialist',
      department: 'Environment & Social',
      functionalRole: 'ES_ENV' as const,
      systemRole: 'VIEWER' as const,
      secondaryRoles: ['ES_OPS' as const],
    },
    {
      email: 'risk@meridian-dfi.dev',
      fullName: 'Thomas Weber',
      title: 'Credit Risk Officer',
      department: 'Risk Management',
      functionalRole: 'RISK' as const,
      systemRole: 'VIEWER' as const,
    },
    {
      email: 'legal@meridian-dfi.dev',
      fullName: 'Priya Patel',
      title: 'Senior Legal Counsel',
      department: 'Legal',
      functionalRole: 'LEGAL' as const,
      systemRole: 'VIEWER' as const,
    },
    {
      email: 'portfolio@meridian-dfi.dev',
      fullName: 'Michael Brown',
      title: 'Portfolio Manager',
      department: 'Portfolio Management',
      functionalRole: 'PORTFOLIO' as const,
      systemRole: 'VIEWER' as const,
    },
    {
      email: 'impact@meridian-dfi.dev',
      fullName: 'Fatima Al-Rashid',
      title: 'Development Impact Specialist',
      department: 'Development Impact',
      functionalRole: 'IMPACT' as const,
      systemRole: 'VIEWER' as const,
    },
    {
      email: 'governance@meridian-dfi.dev',
      fullName: 'Chen Wei',
      title: 'Corporate Governance Analyst',
      department: 'ESG & Governance',
      functionalRole: 'GOVERNANCE' as const,
      systemRole: 'VIEWER' as const,
    },
  ];

  const createdUsers: Record<string, string> = {};

  for (const userData of users) {
    const user = await prisma.user.upsert({
      where: { tenantId_email: { tenantId: tenant.id, email: userData.email } },
      update: {},
      create: {
        tenantId: tenant.id,
        email: userData.email,
        passwordHash,
        fullName: userData.fullName,
        title: userData.title,
        department: userData.department,
        functionalRole: userData.functionalRole,
        secondaryRoles: (userData as Record<string, unknown>).secondaryRoles as string[] ?? [],
        systemRole: userData.systemRole,
        preferences: {
          emailNotifications: true,
          inAppNotifications: true,
          digestFrequency: 'daily',
        },
      },
    });
    createdUsers[userData.email] = user.id;
    console.log(`  User: ${user.fullName} (${user.email}) - ${user.functionalRole}`);
  }

  // ─── Create Sample Projects ─────────────────────────────────────
  const projects = [
    {
      projectNumber: 'MDF-2026-0001',
      name: 'Kilimanjaro Solar Energy Park',
      clientName: 'TanzaSolar Holdings Ltd',
      countryCodes: ['TZA'],
      sector: 'Renewable Energy',
      subSector: 'Solar',
      instrumentType: 'LOAN' as const,
      proposedAmountUsd: 25000000,
      totalProjectCostUsd: 75000000,
      esCategory: 'B' as const,
      currentStage: 'APPRAISAL' as const,
      ioLeadEmail: 'io.lead@meridian-dfi.dev',
      teamMembers: [
        { userId: '', role: 'ANALYST', email: 'analyst@meridian-dfi.dev' },
        { userId: '', role: 'ES_ENV', email: 'es.specialist@meridian-dfi.dev' },
        { userId: '', role: 'RISK', email: 'risk@meridian-dfi.dev' },
        { userId: '', role: 'LEGAL', email: 'legal@meridian-dfi.dev' },
      ],
    },
    {
      projectNumber: 'MDF-2026-0002',
      name: 'Nairobi Microfinance Expansion',
      clientName: 'EastAfrica MicroCredit PLC',
      countryCodes: ['KEN'],
      sector: 'Financial Institutions',
      subSector: 'Microfinance',
      instrumentType: 'EQUITY' as const,
      proposedAmountUsd: 10000000,
      totalProjectCostUsd: 30000000,
      esCategory: 'FI_2' as const,
      currentStage: 'CONCEPT' as const,
      ioLeadEmail: 'io.lead@meridian-dfi.dev',
      teamMembers: [
        { userId: '', role: 'ANALYST', email: 'analyst@meridian-dfi.dev' },
        { userId: '', role: 'RISK', email: 'risk@meridian-dfi.dev' },
      ],
    },
    {
      projectNumber: 'MDF-2026-0003',
      name: 'Lagos Agri-Processing Hub',
      clientName: 'West Africa Foods International',
      countryCodes: ['NGA', 'GHA'],
      sector: 'Agribusiness',
      subSector: 'Food Processing',
      instrumentType: 'LOAN' as const,
      proposedAmountUsd: 40000000,
      totalProjectCostUsd: 120000000,
      esCategory: 'A' as const,
      currentStage: 'IC_REVIEW' as const,
      ioLeadEmail: 'io.lead@meridian-dfi.dev',
      teamMembers: [
        { userId: '', role: 'ANALYST', email: 'analyst@meridian-dfi.dev' },
        { userId: '', role: 'ES_ENV', email: 'es.specialist@meridian-dfi.dev' },
        { userId: '', role: 'RISK', email: 'risk@meridian-dfi.dev' },
        { userId: '', role: 'LEGAL', email: 'legal@meridian-dfi.dev' },
        { userId: '', role: 'IMPACT', email: 'impact@meridian-dfi.dev' },
        { userId: '', role: 'GOVERNANCE', email: 'governance@meridian-dfi.dev' },
      ],
    },
    {
      projectNumber: 'MDF-2026-0004',
      name: 'Addis Ababa Hospital PPP',
      clientName: 'Ethiopian Healthcare Partners',
      countryCodes: ['ETH'],
      sector: 'Health & Education',
      subSector: 'Hospitals',
      instrumentType: 'GUARANTEE' as const,
      proposedAmountUsd: 15000000,
      totalProjectCostUsd: 50000000,
      esCategory: 'B' as const,
      currentStage: 'PIPELINE' as const,
      ioLeadEmail: 'io.lead@meridian-dfi.dev',
      teamMembers: [],
    },
    {
      projectNumber: 'MDF-2025-0010',
      name: 'Dar es Salaam Port Modernization',
      clientName: 'Tanzania Ports Authority',
      countryCodes: ['TZA'],
      sector: 'Infrastructure',
      subSector: 'Ports & Logistics',
      instrumentType: 'LOAN' as const,
      proposedAmountUsd: 80000000,
      totalProjectCostUsd: 250000000,
      esCategory: 'A' as const,
      currentStage: 'SUPERVISION' as const,
      ioLeadEmail: 'io.lead@meridian-dfi.dev',
      teamMembers: [
        { userId: '', role: 'PORTFOLIO', email: 'portfolio@meridian-dfi.dev' },
        { userId: '', role: 'ES_ENV', email: 'es.specialist@meridian-dfi.dev' },
        { userId: '', role: 'RISK', email: 'risk@meridian-dfi.dev' },
      ],
    },
  ];

  for (const projectData of projects) {
    const teamMembers = projectData.teamMembers.map((m) => ({
      userId: createdUsers[m.email],
      role: m.role,
      assignedAt: new Date().toISOString(),
    }));

    await prisma.project.upsert({
      where: {
        tenantId_projectNumber: {
          tenantId: tenant.id,
          projectNumber: projectData.projectNumber,
        },
      },
      update: {},
      create: {
        tenantId: tenant.id,
        projectNumber: projectData.projectNumber,
        name: projectData.name,
        clientName: projectData.clientName,
        countryCodes: projectData.countryCodes,
        sector: projectData.sector,
        subSector: projectData.subSector,
        instrumentType: projectData.instrumentType,
        proposedAmountUsd: projectData.proposedAmountUsd,
        totalProjectCostUsd: projectData.totalProjectCostUsd,
        esCategory: projectData.esCategory,
        currentStage: projectData.currentStage,
        ioLeadId: createdUsers[projectData.ioLeadEmail],
        teamMembers: teamMembers,
      },
    });
    console.log(`  Project: ${projectData.name} (${projectData.projectNumber})`);
  }

  console.log('\nSeed completed successfully!');
  console.log('\nLogin credentials (all accounts):');
  console.log('  Password: Demo1234!');
  console.log('  Tenant slug: meridian-dfi');
  console.log('\nExample: POST /api/v1/auth/login');
  console.log('  { "email": "io.lead@meridian-dfi.dev", "password": "Demo1234!", "tenantSlug": "meridian-dfi" }');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
