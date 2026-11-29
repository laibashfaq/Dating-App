import 'dotenv/config';
import { definePrismaConfig } from '@prisma/cli-engine';
import { defineConfig as ormConfig } from '@prisma/orm-postgres/config';

// The CLI always asks for a verified TLS connection. Run database commands
// with `npm run prisma:secure -- <command>`, which trusts the Supabase CA.
// Without it a database command fails instead of connecting unencrypted.
const baseUrl = process.env['DATABASE_URL'] ?? '';
const connection = baseUrl.includes('sslmode=')
  ? baseUrl
  : `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}sslmode=verify-full`;

export default definePrismaConfig({
  orm: ormConfig({
    contract: './src/prisma/contract.prisma',
    db: {
      connection,
    },
  }),
});