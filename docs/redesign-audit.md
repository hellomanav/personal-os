# Personal OS redesign audit

## Existing product and architecture

- Next.js 16 App Router with React 19 Server Components for pages and Client Components for interactive controls.
- PostgreSQL persistence through Drizzle ORM. Server Actions validate mutations with Zod and revalidate affected routes.
- Routes: dashboard (`/`), projects (`/projects`), project workspace (`/projects/[projectId]`), documents (`/documents`), archive (`/archive`), task-upload API, and attachment-download API.
- Core records: projects, nested tasks, task attachments, saved task views, tags, tag assignments, and customizable property colors.
- Existing flows cover project/task CRUD, task completion, nested subtasks, filtering, sorting, saved views, attachments, global task search, archive, and restore.

## Audit findings

- Navigation is a wrapped top bar with no active-location indicator, breadcrumbs, or intentional mobile pattern.
- The dashboard gives capture, views, filters, focus, priority, projects, waiting, and activity similar visual weight; urgent work is not immediately distinct.
- The font theme token references itself, causing a serif fallback instead of the configured Geist family.
- Project cards omit descriptions and risk/overdue context, making comparison slower.
- The project task table requires a 900px minimum width and degrades to horizontal scrolling rather than a mobile task experience.
- Task links highlight rows but do not open a focused detail surface, so users cannot inspect a task without scanning the full table.
- Filter controls are split across two large bordered containers and use a native `details` popover with limited keyboard behavior.
- Global search only returns tasks despite promising projects, tags, and files; it lacks grouped results, recents, and keyboard result navigation.
- Documents are represented as task rows with attachment counts rather than files with type, date, size, and direct actions.
- Archive lacks search, project context for tasks, and clear project/task grouping controls.
- Forms do not surface server errors consistently and several asynchronous actions have no explicit live-region feedback.
- Several visible strings contain encoding artifacts, including apostrophes, ellipses, multiplication signs, and the command-key label.
- No route-level loading, error, or not-found experience exists.

## Redesign plan

- Use a persistent left navigation rail on desktop and a compact header plus bottom navigation on mobile.
- Establish semantic neutral tokens with one indigo accent, restrained radii, two elevation levels, consistent focus rings, and 140–200ms motion.
- Make Today the dashboard anchor, with overdue work and active projects as the next tier and waiting/activity as supporting context.
- Present projects as comparable outcome cards with description, progress, open work, due date, and risk cues.
- Replace the fixed-width task table with a responsive grid/list. Preserve inline completion and property editing, add compact mobile metadata, and open task details in a right-side panel.
- Consolidate saved views, sorting, and filters into one compact toolbar with active-filter count and removable chips.
- Flatten document data into file-first rows and add client-side search, project, and file-type filters.
- Separate archived projects and tasks with search and contextual restore feedback.
- Expand command search across navigation, projects, tasks, and files, with grouped results and arrow-key navigation.
- Add route-level loading, error, and not-found states and preserve reduced-motion and keyboard behavior.

