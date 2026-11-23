"use client";

import { useMemo, useState } from "react";
import { FolderArchive, RotateCcw, Search, SquareCheckBig } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { restoreProject, restoreTask } from "./actions";

type ArchivedProject = { id: string; name: string; description: string | null; archivedAt: string | null };
type ArchivedTask = { id: string; title: string; projectId: string; projectName: string; archivedAt: string | null };

export function ArchiveWorkspace({ projects, tasks }: { projects: ArchivedProject[]; tasks: ArchivedTask[] }) {
  const [tab, setTab] = useState<"projects" | "tasks">(projects.length ? "projects" : "tasks"); const [term, setTerm] = useState(""); const [restoring, setRestoring] = useState(""); const [message, setMessage] = useState("");
  const items = useMemo(() => tab === "projects" ? projects.filter((item) => [item.name, item.description ?? ""].some((value) => value.toLowerCase().includes(term.toLowerCase()))) : tasks.filter((item) => [item.title, item.projectName].some((value) => value.toLowerCase().includes(term.toLowerCase()))), [projects, tab, tasks, term]);
  const restore = async (id: string, label: string, projectId?: string) => { setRestoring(id); try { if (projectId) await restoreTask(id, projectId); else await restoreProject(id); setMessage(`Restored “${label}”`); } catch (cause) { setMessage(cause instanceof Error ? cause.message : "Could not restore this item."); } finally { setRestoring(""); } };
  const formatArchivedDate = (value: string | null) => value ? new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value)) : "recently";
  return <div className="space-y-4">
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-3 sm:flex-row sm:items-center"><div className="inline-flex rounded-md bg-muted p-1"><button type="button" onClick={() => setTab("projects")} className={`rounded px-3 py-1.5 text-xs font-medium ${tab === "projects" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"}`}>Projects <span className="ml-1 tabular-nums">{projects.length}</span></button><button type="button" onClick={() => setTab("tasks")} className={`rounded px-3 py-1.5 text-xs font-medium ${tab === "tasks" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"}`}>Tasks <span className="ml-1 tabular-nums">{tasks.length}</span></button></div><label className="relative min-w-0 flex-1"><span className="sr-only">Search archive</span><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={term} onChange={(event) => setTerm(event.target.value)} placeholder={`Search archived ${tab}…`} className="h-9 border-0 bg-muted/40 pl-9 shadow-none focus-visible:ring-2" /></label></div>
    <div className="overflow-hidden rounded-lg border bg-card">{items.length ? items.map((item) => { const isProject = "description" in item; return <article key={item.id} className="flex flex-col gap-3 border-b border-border/70 p-4 last:border-0 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">{isProject ? <FolderArchive className="size-4" /> : <SquareCheckBig className="size-4" />}</span><div className="min-w-0"><h2 className="truncate text-sm font-medium">{isProject ? item.name : item.title}</h2><p className="mt-0.5 truncate text-xs text-muted-foreground">{isProject ? item.description || "Project" : item.projectName} · Archived {formatArchivedDate(item.archivedAt)}</p></div></div><Button type="button" size="sm" variant="outline" disabled={restoring === item.id} onClick={() => restore(item.id, isProject ? item.name : item.title, isProject ? undefined : item.projectId)}><RotateCcw className="size-3.5" />{restoring === item.id ? "Restoring…" : "Restore"}</Button></article>; }) : <div className="px-6 py-14 text-center"><Search className="mx-auto size-5 text-muted-foreground" /><p className="mt-3 text-sm font-medium">No archived {tab} match this search</p></div>}</div>
    <p className="sr-only" aria-live="polite">{message}</p>
  </div>;
}
