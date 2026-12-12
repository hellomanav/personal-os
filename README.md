# Personal OS

A deliberately small personal operating system for projects, tasks, nested subtasks, and daily focus.

## Local setup

1. Use Node 22 and npm. Run `npm ci` with this branch's `package-lock.json`.
2. Copy `.env.example` to `.env.local` if you do not already have one. Set `DATABASE_URL` to a reachable PostgreSQL development database. Set `BLOB_READ_WRITE_TOKEN` for private Vercel Blob attachments.
3. For a fresh database, also set `DATABASE_URL` in the shell running Drizzle and the seed script. They read the process environment directly. Check the target, then run `npm run db:migrate`. Use `npm run db:seed` only if you want sample data.
4. Run `npm run dev` and open [the dashboard](http://localhost:3000).

## Commands

See [AGENTS.md](AGENTS.md) for development, checking, production and database commands.

## Architecture

Feature code lives in `src/features/dashboard`, `src/features/projects`, and `src/features/tasks`. Shared UI is in `src/components`, and PostgreSQL/Drizzle code is in `src/db`. Server Actions validate all mutation inputs with Zod and revalidate affected routes. See [PLAN.md](PLAN.md) for branch differences and [HANDOFF.md](HANDOFF.md) for the current checkpoint.
