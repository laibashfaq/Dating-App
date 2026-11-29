import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Pool } from 'pg';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json';

const connectionString = process.env['DATABASE_URL'];
if (!connectionString) {
  throw new Error('DATABASE_URL is not set in backend/.env');
}

// Supabase root CA certificate (a public file). It lets us verify
// that we are really talking to Supabase, over an encrypted connection.
const ca = readFileSync(
  join(process.cwd(), 'certs', 'supabase-ca.crt'),
  'utf8',
);

// IMPORTANT: do not add ?sslmode=... to DATABASE_URL. The URL setting
// would override the ssl option below.
export const pool = new Pool({
  connectionString,
  ssl: { ca, rejectUnauthorized: true },
  max: 5,
  connectionTimeoutMillis: 15_000,
  idleTimeoutMillis: 30_000,
});

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({ contract, pg: pool });