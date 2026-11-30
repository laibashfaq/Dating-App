# Phase 2 summary: backend and database

## What exists
- NestJS 12 backend (CommonJS) in `backend/`, with `GET /health/db`.
- Supabase project `dating-app-dev` (Free plan, Singapore). Test data only.
- Prisma ORM 8 (release candidate). Contract: `backend/src/prisma/contract.prisma`.
- 10 tables, all with row-level security: profiles, profile_photos, interests,
  profile_interests, preferences, swipes, matches, messages, blocks, reports.
- `anon` and `authenticated` roles have no privileges on these tables.

## Rules we follow
- The mobile app talks only to the NestJS backend, never to the database directly.
- Secrets live only in `backend/.env` (not in Git). Never share them in chat.
- Database connections always use verified TLS (Supabase CA in `backend/certs/`).
  App: `backend/src/prisma/db.ts`. CLI: `npm run prisma:secure -- <command>`.
- Do not put `sslmode` in `DATABASE_URL`.
- Real user data does not go to the Free project (no automatic backups).

## What we learned
- On a slow network, opening a database connection took over 15 seconds.
  On a good network it takes about 1.5 seconds. The dev timeout is 15 s.
  Production should use a shorter timeout.

## Known to-do items
- Supabase CA certificate valid until: Apr 26 10:56:53 2031 GMT. Renew before then.
- Foreign key from profiles.id to auth.users.id is not in the contract yet.
- `updated_at` columns are set by the backend, not by the database.
- Messages policy for Realtime chat is written in Phase 7, with its SELECT grant.
- Reports are deleted when a profile is deleted. Decide a retention rule in Phase 9.
- `/health/db` needs rate limiting and access control before production.
- Prisma ORM 8 is a release candidate. Re-check before launch.
- Choose the production region with a lawyer. Pro plan and backups before launch.