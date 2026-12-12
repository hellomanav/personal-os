# Personal OS handoff • redesign

Updated 2026-12-13 02:50 IST · Codex · [Plan and decisions](PLAN.md)

**Preserve this redesign for comparison.** The next project milestone is to verify the collaborator preview on its own branch. The redesign still uses feature-based code, a different dashboard and an additional migration.

## Checkout and changes

- `codex/redesign-revamp` tracks `origin/codex/redesign-revamp`. The application checkpoint is `e6e3c69`, which includes property editors from `f55e5e1`. See the [redesign audit](docs/redesign-audit.md).
- The portability update adapts `AGENTS.md`, `README.md` and `HANDOFF.md` to this tree. It adds the shared `PLAN.md`, [six archived historical notes](.agents/handoffs/archive/), `CLAUDE.md`, `GEMINI.md`, `.cursor/rules/project.mdc`, a blank `.env.example` and its `.gitignore` exception. Both `CLAUDE.md` and `GEMINI.md` import `AGENTS.md` and point to `PLAN.md` and `HANDOFF.md`.
- Dashboard totals come from `src/features/dashboard/queries.ts`. Task editing lives in `src/features/tasks/task-table.tsx`. The shell is `src/components/app-shell.tsx`. The layered collaborator code remains on master and the preview.

## Verification and runtime

| Check | Evidence |
| --- | --- |
| Repository inspection | Compared the branch's paths, aliases, migration journal and npm lockfile with the manifest. The root dependency specifications match. |
| Earlier redesign work | The [redesign session](.agents/handoffs/archive/2026-07-18-redesign.md) reported typecheck, lint, build and responsive checks. These predate the checkpoint. |
| This documentation update | No redesign server or database started. No fresh install, application tests, build or browser run. The preview's PostgreSQL and lint results are specific to that checkout. |

## Exact next steps

1. Check `git status -sb` and `git log -1 --oneline`. Follow [local setup](README.md) in a checkout with its own dependencies and generated Next.js files. Use a development database matching migrations 0000–0004. The last migration creates `favorite_tag_colors`.
2. Run `npm run typecheck`, `npm run lint`, `npm run build` and `npm run dev`. Verify the app at the reported local URL, normally port 3000. Check dashboard totals with more than six matches, nested tasks, popovers, keyboard search, document flows and mobile detail.
3. Compare results with the collaborator preview once it renders. Review the schema and feature paths before choosing an integration direction. The [editable dashboard design](.agents/handoffs/archive/2026-07-18-dashboard.md) remains a separate open item.
