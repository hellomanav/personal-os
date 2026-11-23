import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, ChevronRight, ListChecks, TriangleAlert } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { PriorityBadge, ProjectStatusBadge } from "@/components/status-badge";
import { formatDate, todayIso } from "@/lib/date";
import { ArchiveProjectButton } from "@/features/projects/archive-project-button";
import { ProjectForm } from "@/features/projects/project-form";
import { getProjectDetail, getTaskTableSettings } from "@/features/projects/queries";
import { TaskTable } from "@/features/tasks/task-table";
import { TaskListControls } from "@/features/tasks/task-list-controls";
import { SavedViews } from "@/features/tasks/saved-views";
import { getTaskViews, resolveTaskViewQuery } from "@/features/tasks/task-views";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({ params, searchParams }: { params: Promise<{ projectId: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { projectId } = await params; const raw = await searchParams; const views = await getTaskViews(projectId); const { query, selectedView } = resolveTaskViewQuery(raw, views);
  const [detail, settings] = await Promise.all([getProjectDetail(projectId, query), getTaskTableSettings(projectId)]); if (!detail) notFound();
  const { project, taskTree } = detail; const highlight = Array.isArray(raw.task) ? raw.task[0] : raw.task; const overdue = Boolean(project.dueDate && project.dueDate < todayIso() && project.status !== "completed");
  return <section className="space-y-6">
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-muted-foreground"><Link href="/projects" className="hover:text-foreground">Projects</Link><ChevronRight className="size-3" /><span className="truncate text-foreground">{project.name}</span></nav>
    <header className="border-b border-border/70 pb-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between"><div className="min-w-0"><div className="mb-3 flex flex-wrap items-center gap-2"><ProjectStatusBadge status={project.status} /><PriorityBadge priority={project.priority} />{overdue && <span className="inline-flex items-center gap-1 rounded-md bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive"><TriangleAlert className="size-3" />Past target date</span>}</div><h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-[2rem]">{project.name}</h1>{project.description && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{project.description}</p>}</div><div className="flex shrink-0 gap-2"><ProjectForm project={project} />{!project.isSystemInbox && <ArchiveProjectButton projectId={project.id} />}</div></div>
      <div className="mt-6 grid gap-3 rounded-lg border bg-card p-3 sm:grid-cols-[minmax(12rem,1.4fr)_1fr_1fr]"><div className="rounded-md bg-muted/45 px-3 py-2.5"><div className="flex justify-between text-xs"><span className="font-medium text-muted-foreground">Progress</span><span className="font-semibold tabular-nums">{project.progress}%</span></div><Progress className="mt-2 h-1.5" value={project.progress} /></div><div className="flex items-center gap-2 rounded-md px-3 py-2 text-sm"><ListChecks className="size-4 text-muted-foreground" /><span><strong className="font-semibold">{project.openTaskCount}</strong> <span className="text-muted-foreground">open tasks</span></span></div><div className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${overdue ? "text-destructive" : ""}`}><CalendarDays className="size-4" /><span>{formatDate(project.dueDate)}</span></div></div>
    </header>
    <section aria-labelledby="project-tasks-heading" className="space-y-4"><div className="flex items-end justify-between"><div><p className="eyebrow mb-1.5">Project work</p><h2 id="project-tasks-heading" className="text-lg font-semibold">Tasks</h2></div><span className="text-xs text-muted-foreground">{project.openTaskCount} open</span></div><div className="surface-panel space-y-3 rounded-lg p-3 sm:p-4"><SavedViews query={query} views={views} selectedViewId={selectedView?.id} projectId={project.id} /><div className="border-t pt-3"><TaskListControls query={query} /></div></div><div className="surface-panel rounded-lg p-3 sm:p-4"><TaskTable projectId={project.id} tasks={taskTree} availableTags={settings.availableTags} colors={settings.colors} favoriteColors={settings.favoriteColors} highlightedTaskId={highlight} /></div></section>
  </section>;
}
