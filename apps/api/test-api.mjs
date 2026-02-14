// Quick API integration test
const BASE = 'http://localhost:3001';

async function test() {
  // Health check
  const health = await fetch(`${BASE}/health`).then(r => r.json());
  console.log('Health:', health.status);

  // Login
  const loginRes = await fetch(`${BASE}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'io.lead@meridian-dfi.dev',
      password: 'Demo1234!',
      tenantSlug: 'meridian-dfi',
    }),
  }).then(r => r.json());

  const token = loginRes.data.tokens.accessToken;
  const tenantId = loginRes.data.user.tenantId;
  console.log('Login OK:', loginRes.data.user.fullName, `(${loginRes.data.user.functionalRole})`);
  console.log('Tenant ID:', tenantId);

  const headers = {
    'Authorization': `Bearer ${token}`,
    'X-Tenant-ID': tenantId,
    'Content-Type': 'application/json',
  };

  // Get profile
  const profile = await fetch(`${BASE}/api/v1/auth/me`, {
    headers: { 'Authorization': `Bearer ${token}` },
  }).then(r => r.json());
  console.log('Profile tenant:', profile.data.tenant.name);

  // List projects
  const projects = await fetch(`${BASE}/api/v1/projects`, { headers }).then(r => r.json());
  console.log(`\nProjects (${projects.meta.total} total):`);
  for (const p of projects.data) {
    console.log(` - ${p.projectNumber} | ${p.name} [${p.currentStage}] | ${p.instrumentType} | $${Number(p.proposedAmountUsd).toLocaleString()}`);
  }

  // Get single project
  const proj = await fetch(`${BASE}/api/v1/projects/${projects.data[0].id}`, { headers }).then(r => r.json());
  console.log(`\nProject detail: ${proj.data.name}`);
  console.log(`  IO Lead: ${proj.data.ioLead?.fullName}`);
  console.log(`  Team: ${JSON.parse(JSON.stringify(proj.data.teamMembers)).length} members`);

  // Create a new project
  const newProject = await fetch(`${BASE}/api/v1/projects`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: 'Kampala Tech Park Development',
      clientName: 'Uganda Innovation Holdings',
      countryCodes: ['UGA'],
      sector: 'Technology',
      instrumentType: 'EQUITY',
      proposedAmountUsd: '5000000',
    }),
  }).then(r => r.json());
  console.log(`\nCreated project: ${newProject.data.projectNumber} | ${newProject.data.name}`);

  // List users
  const users = await fetch(`${BASE}/api/v1/users`, { headers }).then(r => r.json());
  console.log(`\nUsers (${users.meta.total} total):`);
  for (const u of users.data) {
    console.log(` - ${u.fullName} (${u.email}) [${u.functionalRole}/${u.systemRole}]`);
  }

  console.log('\n=== All API tests passed! ===');
}

test().catch(err => {
  console.error('Test failed:', err.message);
  process.exit(1);
});
