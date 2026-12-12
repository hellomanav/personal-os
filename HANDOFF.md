# Personal OS handoff • master

Updated 2026-12-13 02:50 IST · Codex · [Plan and decisions](PLAN.md)

**Next milestone — verify the collaborator preview.** The default branch and the preview share the same application code. The preview reached Next.js compilation but could not connect to local PostgreSQL.

## Checkout and changes

- `master` is the GitHub default and the starting point for new branches. Its application baseline is `c73f1c6` (collaborator PR #2). Portability commits `57b5549` and `51eaa90` bring in the preview's documentation. This commit changes only `HANDOFF.md` relative to the preview.
- The shared files are `AGENTS.md`, `PLAN.md`, `README.md`, `GEMINI.md`, `.cursor/rules/project.mdc`, `.env.example`, `.gitignore` and [six summaries](.agents/handoffs/). The existing `CLAUDE.md` loads `AGENTS.md`.
- The former local master commit `f55e5e1` is preserved in `codex/redesign-revamp` and in the original checkout's local backup `codex/preserve-master-popovers`. The popover implementation and migration 0004 remain separate from master.

## Verification and runtime

| Check | Evidence |
| --- | --- |
| Portability | Compared Git history, file paths and migration sets. The update carries documentation, IDE pointers and a blank environment template. |
| TypeScript on the identical preview code | `pnpm exec next typegen` then `npm run typecheck` passed after stale Next.js route types were set aside. |
| Lint on the preview | `npm run lint` reported seven explicit `any` errors and two unused imports in quick capture, archive list, task table and repository files. |
| Preview HTTP checks | Webpack compiled. GET requests to `/` and `/projects` returned 500 with PostgreSQL `ECONNREFUSED`. The preview was stopped. |
| Master runtime | No master server or database started for this documentation change. Build, browser behavior, attachments and deployment remain unverified. |

## Exact next steps

1. Check `git status -sb` and `git log -1 --oneline`. For new work, branch from up-to-date master and record the new branch in its handoff. For the existing preview, resume `codex/preview-collaborator-refactor`.
2. Follow [local setup](README.md). Use a reachable development PostgreSQL database matching migrations 0000–0003. Verify the intended target before changing data. Configure `BLOB_READ_WRITE_TOKEN` separately for attachment testing.
3. Run `pnpm run dev --webpack --hostname 127.0.0.1 --port 3000`. Verify rendered dashboard, projects, project detail, documents and archive. Address lint findings and rerun typecheck, lint and build before judging release readiness. Record results on the tested branch.
