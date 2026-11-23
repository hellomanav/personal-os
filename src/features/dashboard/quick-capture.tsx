"use client";

import { useState, useTransition } from "react";
import { CalendarDays, ChevronDown, CircleDot, Flag, Inbox, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { quickCaptureTask } from "@/features/projects/actions";
import { priorities, priorityLabels, taskStatuses, taskStatusLabels, type Priority, type TaskStatus } from "@/types/domain";

export function QuickCapture({ projects }: { projects: { id: string; name: string; isSystemInbox: boolean }[] }) {
  const [title, setTitle] = useState("");
  const [projectId, setProjectId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<Priority>("none");
  const [status, setStatus] = useState<TaskStatus>("todo");
  const [details, setDetails] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const submit = () => {
    if (!title.trim()) return;
    startTransition(async () => {
      try {
        await quickCaptureTask({ title, projectId, dueDate, priority, status });
        setMessage(`Added “${title.trim()}”`); setTitle(""); setProjectId(""); setDueDate(""); setPriority("none"); setStatus("todo");
      } catch (cause) { setMessage(cause instanceof Error ? cause.message : "Could not add this task."); }
    });
  };
  return <section className="surface-panel overflow-hidden rounded-lg" aria-labelledby="quick-capture-heading">
    <div className="flex items-center gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
      <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary/10 text-primary"><Inbox className="size-4" /></span>
      <div><h2 id="quick-capture-heading" className="text-sm font-semibold">Quick capture</h2><p className="text-xs text-muted-foreground">Get it out of your head. Organize it only if needed.</p></div>
    </div>
    <form onSubmit={(event) => { event.preventDefault(); submit(); }} className="p-4 sm:p-5">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input className="h-11 flex-1 border-border bg-muted/40 text-[0.95rem] shadow-none" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What needs your attention?" aria-label="Quick capture task title" />
        <Button className="h-11 px-4" type="submit" disabled={pending || !title.trim()}>{pending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}Add task</Button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className="relative inline-flex items-center gap-1.5 rounded-md border bg-background px-2.5 text-xs text-muted-foreground focus-within:ring-2 focus-within:ring-ring/30"><Inbox className="size-3.5" /><span className="sr-only">Project</span><select value={projectId} onChange={(event) => setProjectId(event.target.value)} className="h-8 appearance-none bg-transparent pr-4 text-xs text-foreground outline-none"><option value="">Inbox</option>{projects.filter((project) => !project.isSystemInbox).map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select><ChevronDown className="pointer-events-none absolute right-2 size-3" /></label>
        <button type="button" aria-expanded={details} onClick={() => setDetails(!details)} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"><CircleDot className="size-3.5" />{details ? "Hide details" : "Add details"}<ChevronDown className={`size-3 transition-transform ${details ? "rotate-180" : ""}`} /></button>
      </div>
      {details && <div className="mt-3 grid gap-3 rounded-md border bg-muted/25 p-3 sm:grid-cols-3">
        <label className="grid gap-1 text-xs font-medium text-muted-foreground"><span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" />Due date</span><Input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className="h-9 bg-background" /></label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground"><span className="inline-flex items-center gap-1"><Flag className="size-3.5" />Priority</span><select value={priority} onChange={(event) => setPriority(event.target.value as Priority)} className="h-9 rounded-md border bg-background px-2.5 text-sm text-foreground">{priorities.map((item) => <option key={item} value={item}>{priorityLabels[item]}</option>)}</select></label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground"><span className="inline-flex items-center gap-1"><CircleDot className="size-3.5" />Status</span><select value={status} onChange={(event) => setStatus(event.target.value as TaskStatus)} className="h-9 rounded-md border bg-background px-2.5 text-sm text-foreground">{taskStatuses.filter((item) => item !== "completed").map((item) => <option key={item} value={item}>{taskStatusLabels[item]}</option>)}</select></label>
      </div>}
      <p aria-live="polite" className="sr-only">{message}</p>
    </form>
  </section>;
}
