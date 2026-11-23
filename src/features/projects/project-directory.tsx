"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ProjectCard } from "./project-card";
import type { ProjectSummary } from "./queries";
import type { ProjectStatus } from "@/types/domain";

export function ProjectDirectory({ projects }: { projects: ProjectSummary[] }) {
  const [term, setTerm] = useState("");
  const [status, setStatus] = useState<ProjectStatus | "all">("all");
  const visible = useMemo(() => projects.filter((project) => !project.isSystemInbox && (status === "all" || project.status === status) && [project.name, project.description ?? ""].some((value) => value.toLowerCase().includes(term.trim().toLowerCase()))), [projects, status, term]);
  return <div className="space-y-5">
    <div className="flex flex-col gap-2 rounded-lg border bg-card p-3 sm:flex-row sm:items-center">
      <label className="relative flex-1"><span className="sr-only">Search projects</span><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={term} onChange={(event) => setTerm(event.target.value)} placeholder="Search projects…" className="h-9 border-0 bg-muted/45 pl-9 shadow-none focus-visible:ring-2" /></label>
      <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><span>Status</span><select value={status} onChange={(event) => setStatus(event.target.value as ProjectStatus | "all")} className="h-9 rounded-md border bg-background px-2.5 text-sm text-foreground"><option value="all">All projects</option><option value="active">Active</option><option value="planned">Planned</option><option value="on_hold">On hold</option><option value="completed">Completed</option></select></label>
      <span className="ml-auto text-xs tabular-nums text-muted-foreground">{visible.length} {visible.length === 1 ? "project" : "projects"}</span>
    </div>
    {visible.length ? <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{visible.map((project) => <ProjectCard key={project.id} project={project} />)}</div> : <div className="rounded-lg border border-dashed px-6 py-16 text-center"><p className="text-sm font-medium">No projects match these filters</p><button type="button" onClick={() => { setTerm(""); setStatus("all"); }} className="mt-2 text-sm text-primary hover:underline">Clear filters</button></div>}
  </div>;
}
