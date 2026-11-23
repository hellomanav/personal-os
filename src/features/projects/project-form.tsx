"use client";

import { useState, useTransition } from "react";
import { FolderPlus, Loader2, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createProject, updateProject } from "./actions";
import { priorities, projectStatuses, priorityLabels, projectStatusLabels, type Priority, type ProjectStatus } from "@/types/domain";

type Values = { name: string; description: string | null; status: ProjectStatus; priority: Priority; dueDate: string | null };

export function ProjectForm({ project }: { project?: Values & { id: string } }) {
  const [open, setOpen] = useState(false); const [error, setError] = useState(""); const [pending, startTransition] = useTransition(); const isEdit = Boolean(project);
  return <Dialog open={open} onOpenChange={(value) => { setOpen(value); if (!value) setError(""); }}><DialogTrigger asChild><Button variant={isEdit ? "outline" : "default"} size={isEdit ? "sm" : "default"}>{isEdit ? <><Pencil className="size-3.5" />Edit project</> : <><Plus className="size-4" />New project</>}</Button></DialogTrigger><DialogContent>
    <DialogHeader><span className="mb-1 grid size-9 place-items-center rounded-md bg-primary/10 text-primary"><FolderPlus className="size-4" /></span><DialogTitle className="text-lg">{isEdit ? "Edit project" : "Create a project"}</DialogTitle><DialogDescription>Define the outcome now; the details can evolve with the work.</DialogDescription></DialogHeader>
    <form onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const input = { name: String(form.get("name") ?? ""), description: String(form.get("description") ?? ""), status: String(form.get("status")) as ProjectStatus, priority: String(form.get("priority")) as Priority, dueDate: String(form.get("dueDate") ?? "") }; setError(""); startTransition(async () => { try { if (project) await updateProject(project.id, input); else await createProject(input); setOpen(false); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save this project."); } }); }} className="space-y-4">
      <Field label="Project name" htmlFor="project-name"><Input id="project-name" name="name" defaultValue={project?.name} placeholder="e.g. Launch the new portfolio" required maxLength={120} autoFocus /></Field>
      <Field label="Description" htmlFor="project-description" hint="Optional"><Textarea id="project-description" name="description" defaultValue={project?.description ?? ""} placeholder="What does a successful outcome look like?" /></Field>
      <div className="grid gap-3 sm:grid-cols-2"><Field label="Status" htmlFor="project-status"><select id="project-status" name="status" defaultValue={project?.status ?? "active"} className="h-10 rounded-md border bg-background px-3 text-sm">{projectStatuses.map((status) => <option key={status} value={status}>{projectStatusLabels[status]}</option>)}</select></Field><Field label="Priority" htmlFor="project-priority"><select id="project-priority" name="priority" defaultValue={project?.priority ?? "none"} className="h-10 rounded-md border bg-background px-3 text-sm">{priorities.map((priority) => <option key={priority} value={priority}>{priorityLabels[priority]}</option>)}</select></Field></div>
      <Field label="Target date" htmlFor="project-due" hint="Optional"><Input id="project-due" name="dueDate" type="date" defaultValue={project?.dueDate ?? ""} /></Field>
      {error && <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive" role="alert">{error}</p>}
      <DialogFooter showCloseButton><Button type="submit" disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" />}{pending ? "Saving…" : isEdit ? "Save changes" : "Create project"}</Button></DialogFooter>
    </form>
  </DialogContent></Dialog>;
}

function Field({ label, htmlFor, hint, children }: { label: string; htmlFor: string; hint?: string; children: React.ReactNode }) { return <div className="grid gap-1.5"><div className="flex items-center justify-between"><label htmlFor={htmlFor} className="text-xs font-medium">{label}</label>{hint && <span className="text-[0.65rem] text-muted-foreground">{hint}</span>}</div>{children}</div>; }
