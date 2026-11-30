// Measures TCP time per server address and full database connection time.
// Prints no secrets.
require('dotenv/config');
const dns = require('node:dns');
const net = require('node:net');
const fs = require('node:fs');
const path = require('node:path');
const { Client } = require('pg');

const host = 'aws-1-ap-southeast-1.pooler.supabase.com';
const port = 5432;

function tcp(address) {
  return new Promise((resolve) => {
    const start = Date.now();
    const socket = net.connect({ host: address, port, timeout: 10000 });
    socket.once('connect', () => {
      socket.destroy();
      resolve(`${Date.now() - start} ms`);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve('TIMEOUT');
    });
    socket.once('error', (e) => resolve(e.code || 'ERROR'));
  });
}

(async () => {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set in backend/.env');
    process.exit(1);
  }

  const found = await dns.promises.lookup(host, { all: true, family: 4 });
  console.log('--- TCP connect time per server address (3 tries each) ---');
  for (const { address } of found) {
    const results = [];
    for (let i = 0; i < 3; i++) {
      results.push(await tcp(address));
    }
    console.log(`${address}: ${results.join(' | ')}`);
  }

  console.log('--- Full database connection (TCP + TLS + login), 3 tries ---');
  const ca = fs.readFileSync(
    path.join(__dirname, '..', 'certs', 'supabase-ca.crt'),
    'utf8',
  );
  for (let i = 1; i <= 3; i++) {
    const start = Date.now();
    const client = new Client({
      connectionString: process.env.DATABASE_URL,
      ssl: { ca, rejectUnauthorized: true },
      connectionTimeoutMillis: 40000,
    });
    try {
      await client.connect();
      console.log(`#${i} connected in ${Date.now() - start} ms`);
    } catch (err) {
      console.log(
        `#${i} FAILED after ${Date.now() - start} ms: ${err.code || ''} ${err.message}`,
      );
    } finally {
      await client.end().catch(() => {});
    }
  }
})();