// Runs the Prisma CLI so that database commands trust the Supabase CA.
// Usage: npm run prisma:secure -- db verify
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const ca = path.join(__dirname, '..', 'certs', 'supabase-ca.crt');

const result = spawnSync('npx', ['prisma', ...process.argv.slice(2)], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, NODE_EXTRA_CA_CERTS: ca },
});

process.exit(result.status ?? 1);