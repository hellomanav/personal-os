<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Personal OS

This is the shared instruction file for every IDE. Read [PLAN.md](PLAN.md) for decisions and [HANDOFF.md](HANDOFF.md) for current work. Compare `git status -sb` and `git log -1 --oneline` with the handoff before relying on its results. Check for newer notes in `.agents/handoffs/`.

## Working in this checkout

Personal OS is a single-user project and task manager. It uses Next.js 16.2.10 App Router, React 19.2.4, strict TypeScript, Tailwind 4, shadcn/ui, Zod, Drizzle, PostgreSQL and private Vercel Blob storage.

- Start in `src/app/` for pages, layouts and attachment HTTP handlers. Keep server rendering by default and use client components for interaction.
- Follow `tsconfig.json`. Imports under `@/components`, `@/features` and `@/actions` resolve into `src/presentation/`. Server Actions delegate to services and revalidate affected routes.
- Keep validation, task filtering, ordering and tree logic in `src/domain/`, use cases in `src/services/`, and persistence and blob access in `src/repositories/`. See `src/db/schema.ts` and `drizzle/` for schema and migrations.
- Preserve nested tasks, same-project parent checks, archive/restore, the protected Inbox, URL filters, saved views and attachment access. Keep changes small and follow nearby TypeScript formatting.

## Setup and checks

Use Node 22 and pnpm for this checkout. See [README.md](README.md) for setup. Keep credentials in local environment variables or ignored files. Share only blank examples. Check which database the process targets before any migration or seed.

| Task | Command |
| --- | --- |
| Install from the pnpm lockfile | `pnpm install --frozen-lockfile` |
| Run locally | `pnpm run dev` |
| Use webpack for a local preview | `pnpm run dev --webpack --hostname 127.0.0.1` |
| Refresh route types and check TypeScript | `pnpm exec next typegen` then `pnpm run typecheck` |
| Lint | `pnpm run lint` |
| Production build and start | `pnpm run build` then `pnpm run start` |
| Generate migrations, apply them, seed an empty workspace, or open Studio | `pnpm run db:generate`, `pnpm run db:migrate`, `pnpm run db:seed`, `pnpm run db:studio` |

There is no test script. For app changes run typecheck, lint and build, then exercise affected pages with a configured test database. Check rendered content and interactions on desktop and mobile. Distinguish current checks from earlier branch results.

## Continuous Decision & Handoff Logging

1. In every conversation, record new choices and deliberately rejected approaches in `PLAN.md` as they occur. Include reasons and distinguish proposals, deferred work and implemented changes.
2. Before finishing or switching IDEs, refresh `HANDOFF.md` with the branch, commit, changed paths, checks actually run, blockers, services, ports and ordered next steps. Clear superseded items after merging.
3. Use dated notes under `.agents/handoffs/` for separate conversations. Merge their decisions into the master files, keeping shared rules here. Never copy credentials or raw transcripts into project notes.
4. Start new work from updated `master` unless a task needs a different base. On a new branch, refresh `HANDOFF.md` with the branch name and starting commit. Keep the shared plan and IDE pointers, and verify paths, commands and migration history against the checkout.
