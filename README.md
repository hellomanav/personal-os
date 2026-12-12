# Personal OS

A deliberately small personal operating system for projects, tasks, nested subtasks, and daily focus.

## Local setup

1. Use Node 22 and pnpm. Run `pnpm install --frozen-lockfile`. The npm lockfile on this branch lacks the declared `dependency-cruiser` dependency.
2. Copy `.env.example` to `.env.local` if you do not already have one. Set `DATABASE_URL` to a reachable PostgreSQL development database. Set `BLOB_READ_WRITE_TOKEN` for private Vercel Blob attachments.
3. For a fresh database, also set `DATABASE_URL` in the shell running Drizzle and the seed script. They read the process environment directly. Check the target, then run `pnpm run db:migrate`. Use `pnpm run db:seed` only if you want sample data.
4. Run `pnpm run dev` and open [the dashboard](http://localhost:3000). If Turbopack cannot resolve the linked Next package, try `pnpm run dev --webpack`.

## Commands

See [AGENTS.md](AGENTS.md) for development, checking, production and database commands.

## Architecture

Next.js routes live in `src/app`. UI and Server Actions live in `src/presentation`. Services coordinate domain rules and repositories, with PostgreSQL and Drizzle in `src/db`. See [PLAN.md](PLAN.md) for branch differences and [HANDOFF.md](HANDOFF.md) for the latest verification and next steps.
