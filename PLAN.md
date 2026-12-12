# Personal OS • Plan and decisions

## Goal

Keep a small, single-user workspace for projects, nested tasks, daily focus and documents. **Verify the collaborator preview** before deciding how to combine it with the redesign. The user chose this milestone on 2026-12-13. [HANDOFF.md](HANDOFF.md) has the current blocker and exact steps.

## Architecture and branch boundaries

All three branches use Next.js pages and attachment handlers in `src/app`, Drizzle with PostgreSQL in `src/db`, and Server Actions that refresh affected routes. The dashboard, projects, project detail, documents and archive share the same workspace.

- **Master and collaborator preview** use presentation actions, domain validation, services and repositories. Follow the aliases in `tsconfig.json` and use pnpm.
- **Redesign** groups queries, actions and UI by feature under `src/features` and shares UI in `src/components`. Use npm and review `docs/redesign-audit.md` on that branch.

| Line of work | Evidence | Implication |
| --- | --- | --- |
| Shared baseline | `bbddedd` is the merge base of the preview and redesign. | Both have saved views, search, tags, attachments and a task table. |
| Master and collaborator preview | `master` and `codex/preview-collaborator-refactor` share application baseline `c73f1c6`, including `66d246a`. | Layered code, presentation aliases, migrations 0000–0003. The task service (`src/services/task.service.ts`) caps several dashboard lists at six. |
| Property editors | Former local master commit `f55e5e1` remains in the redesign history. | Popovers and favorite tag colors include `drizzle/0004_zippy_dracula.sql`. Check migration history before any integration. |
| Redesign | `codex/redesign-revamp` uses application checkpoint `e6e3c69`. | The checkpoint contains `docs/redesign-audit.md`, the responsive shell, task detail and full filtered dashboard totals. Its feature paths differ from the preview. |

## Approaches chosen

| Decision | Reason and scope | Source |
| --- | --- | --- |
| Use Next.js Server Components, Zod-validated actions and Drizzle/PostgreSQL. Archive and restore records. | Keep the initial workspace simple, persistent and recoverable. A child task must belong to an active parent in the same project. | [MVP](.agents/handoffs/archive/2026-07-17-mvp.md) |
| Sort siblings by priority with unfinished work first, preserve matching paths in filtered trees and save queries in URLs. | Keep hierarchy visible and filters reusable. Built-in Overdue, This Week and Waiting views live in code. Custom views can be workspace-wide or project-specific. | MVP, `src/domain/task/query.ts` or `src/features/tasks/task-query.ts` on the redesign |
| Use a protected Inbox for quick capture and direct client uploads to private Blob storage. | Capture without selecting a project and avoid routing large upload bodies through the application. Private storage alone gives no per-user access control. | MVP, `src/app/api/` |
| Use stable task columns, visible subtask creation and compact property editors. | Status and priority remain distinct from tags. Pastel pills with dark text keep the table readable. Some editors are branch-specific. | MVP and [redesign](.agents/handoffs/archive/2026-07-18-redesign.md) |
| Count all filtered matches before truncating dashboard rows and deduplicate overlapping attention groups. | A preview list can hide additional tasks. Preserve these semantics if porting the redesign. | [Dashboard](.agents/handoffs/archive/2026-07-18-dashboard.md) |
| Follow the preview's existing separation of presentation, domain, services and repositories while assessing it. | The collaborator refactor moved these boundaries after the original feature-first design. The long-term merge direction is open. | [Architecture](.agents/handoffs/archive/2026-07-25-architecture.md), [preview](.agents/handoffs/archive/2026-11-27-preview.md) |
| Use pnpm on master and the preview, npm on the redesign. | The layered app's pnpm lock declares dependency-cruiser and its npm lock omits it. The redesign has only the npm lock and does not declare dependency-cruiser. | [Portability review](.agents/handoffs/archive/2026-12-13-portability.md) |
| Start new branches from updated `master`. Share the plan, IDE pointers and session history. Refresh the handoff and check setup instructions on each branch. | New branches inherit the project decisions. Runtime checks, schema versions and paths depend on the checkout. | User-approved branch policy, 2026-12-13 |

## Approaches deliberately rejected

| Decision and scope | Reason |
| --- | --- |
| Exclude Redux, complex state management, Prisma, Supabase, Clerk, Better Auth, AI SDKs, Docker, Redis, background workers and notifications from the original MVP. | The user asked for minimal dependencies and a single personal workspace. Authentication and additional modules were deferred. |
| Avoid file-type-only organization in the original MVP. | Keep feature ownership clear. The later collaborator branch uses layers and groups UI by feature. Its evaluation is still open. |
| Drop the strong purple accent, metadata stacked beneath task titles and dots on property pills. | The user found the design hard to scan and chose understated contrast, aligned columns and soft fills. |
| Avoid copying reference products, decorative metrics, permanently expanded filters, cosmetic-only or homepage-only redesigns, inert controls and a compressed desktop table on mobile. | The redesign brief required original, working flows across screens, responsive layouts and progressive disclosure. Preserve working infrastructure and integrations. |
| A flattened reference image cannot complete the editable Figma request. | The user wants to edit individual components. The prior quota interruption was a blocker, not a decision to abandon design work. |

## Milestones

- [x] Build the project/task foundation and add search, tags, saved views, Inbox and document flows.
- [x] Preserve the redesign and isolate the collaborator branch for review.
- [x] Consolidate the five project chats and this session into portable project instructions and handoff notes.
- [ ] Verify the collaborator preview against a reachable development database, including rendered pages and task interactions.
- [ ] Resolve the recorded lint issues and verify the production build before treating the preview as release-ready.
- [ ] Compare the two branches and decide which UI and architecture changes to integrate. No merge decision has been made.
- [ ] Resume the existing editable dashboard design if design work continues. Component construction remains unverified.

Earlier backlog ideas include manual ordering and reparenting, board and calendar views, Next Action, recurrence, authentication and per-workspace attachment permissions. Broader personal modules, AI and external sync remain future proposals. No delivery order was agreed for these items.
