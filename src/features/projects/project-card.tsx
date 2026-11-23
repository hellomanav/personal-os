import Link from "next/link";
import { ArrowUpRight, CalendarDays, ListChecks, TriangleAlert } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { PriorityBadge, ProjectStatusBadge } from "@/components/status-badge";
import { formatDate, todayIso } from "@/lib/date";
import type { ProjectSummary } from "./queries";

export function ProjectCard({ project }: { project: ProjectSummary }) {
  const overdue = Boolean(project.dueDate && project.dueDate < todayIso() && project.status !== "completed");
  return <Link href={`/projects/${project.id}`} className="group block h-full rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/30">
    <article className="surface-panel flex h-full flex-col rounded-lg p-4 transition duration-150 group-hover:-translate-y-0.5 group-hover:border-primary/30 group-hover:shadow-[0_8px_24px_rgb(15_23_42/0.06)] sm:p-5">
      <div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="flex flex-wrap gap-1.5"><ProjectStatusBadge status={project.status} /><PriorityBadge priority={project.priority} /></div><h3 className="mt-3 truncate text-[0.95rem] font-semibold tracking-tight group-hover:text-primary">{project.name}</h3></div><ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" /></div>
      <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-muted-foreground">{project.description || "No description added yet."}</p>
      <div className="mt-5"><div className="mb-2 flex items-center justify-between text-xs"><span className="font-medium text-muted-foreground">Progress</span><span className="font-semibold tabular-nums">{project.progress}%</span></div><Progress className="h-1.5" value={project.progress} aria-label={`${project.name} is ${project.progress}% complete`} /></div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border/70 pt-3 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1.5"><ListChecks className="size-3.5" />{project.openTaskCount} open</span><span className={`inline-flex items-center gap-1.5 ${overdue ? "font-medium text-destructive" : ""}`}>{overdue ? <TriangleAlert className="size-3.5" /> : <CalendarDays className="size-3.5" />}{overdue ? "Overdue · " : ""}{formatDate(project.dueDate)}</span></div>
    </article>
  </Link>;
}
