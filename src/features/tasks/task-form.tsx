"use client";

import { useState, useTransition } from "react";
import { CheckSquare2, Loader2, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createTask, updateTask } from "@/features/projects/actions";
import { priorities, priorityLabels, taskStatuses, taskStatusLabels, type Priority, type TaskStatus } from "@/types/domain";
import { TaskAttachments } from "./task-attachments";
import type { TaskAttachmentRecord } from "./tree";

type Values = { id: string; projectId: string; parentTaskId: string | null; title: string; description: string | null; status: TaskStatus; priority: Priority; dueDate: string | null; focusDate: string | null; attachments: TaskAttachmentRecord[] };

export function TaskForm({ projectId, parentTaskId = null, task }: { projectId: string; parentTaskId?: string | null; task?: Values }) {
  const [open, setOpen] = useState(false); const [error, setError] = useState(""); const [pending, startTransition] = useTransition(); const isEdit = Boolean(task);
  return <Dialog open={open} onOpenChange={(value) => { setOpen(value); if (!value) setError(""); }}><DialogTrigger asChild><Button size="sm" variant="outline">{isEdit ? <><Pencil className="size-3.5" />Edit</> : <><Plus className="size-3.5" />{parentTaskId ? "Add subtask" : "New task"}</>}</Button></DialogTrigger><DialogContent>
    <DialogHeader><span className="mb-1 grid size-9 place-items-center rounded-md bg-primary/10 text-primary"><CheckSquare2 className="size-4" /></span><DialogTitle className="text-lg">{isEdit ? "Edit task" : parentTaskId ? "Add a subtask" : "Create a task"}</DialogTitle><DialogDescription>Keep the title actionable and add only the context needed to move.</DialogDescription></DialogHeader>
    <form onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const input = { projectId, parentTaskId: task?.parentTaskId ?? parentTaskId, title: String(form.get("title") ?? ""), description: String(form.get("description") ?? ""), status: String(form.get("status")) as TaskStatus, priority: String(form.get("priority")) as Priority, dueDate: String(form.get("dueDate") ?? ""), focusDate: String(form.get("focusDate") ?? "") }; setError(""); startTransition(async () => { try { if (task) await updateTask(task.id, input); else await createTask(input); setOpen(false); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save this task."); } }); }} className="space-y-4">
      <Field label="Task title" htmlFor="task-title"><Input id="task-title" name="title" defaultValue={task?.title} placeholder="Start with a verb…" required maxLength={160} autoFocus /></Field>
      <Field label="Notes" htmlFor="task-description" hint="Optional"><Textarea id="task-description" name="description" defaultValue={task?.description ?? ""} placeholder="Add context, a definition of done, or a useful link." /></Field>
      <div className="grid gap-3 sm:grid-cols-2"><Field label="Status" htmlFor="task-status"><select id="task-status" name="status" defaultValue={task?.status ?? "todo"} className="h-10 rounded-md border bg-background px-3 text-sm">{taskStatuses.map((status) => <option key={status} value={status}>{taskStatusLabels[status]}</option>)}</select></Field><Field label="Priority" htmlFor="task-priority"><select id="task-priority" name="priority" defaultValue={task?.priority ?? "none"} className="h-10 rounded-md border bg-background px-3 text-sm">{priorities.map((priority) => <option key={priority} value={priority}>{priorityLabels[priority]}</option>)}</select></Field></div>
      <div className="grid gap-3 sm:grid-cols-2"><Field label="Due date" htmlFor="task-due" hint="Deadline"><Input id="task-due" name="dueDate" type="date" defaultValue={task?.dueDate ?? ""} /></Field><Field label="Focus date" htmlFor="task-focus" hint="When to work"><Input id="task-focus" name="focusDate" type="date" defaultValue={task?.focusDate ?? ""} /></Field></div>
      {task && <TaskAttachments taskId={task.id} projectId={projectId} attachments={task.attachments} />}
      {error && <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive" role="alert">{error}</p>}
      <DialogFooter showCloseButton><Button type="submit" disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" />}{pending ? "Saving…" : isEdit ? "Save changes" : "Create task"}</Button></DialogFooter>
    </form>
  </DialogContent></Dialog>;
}

function Field({ label, htmlFor, hint, children }: { label: string; htmlFor: string; hint?: string; children: React.ReactNode }) { return <div className="grid gap-1.5"><div className="flex items-center justify-between"><label htmlFor={htmlFor} className="text-xs font-medium">{label}</label>{hint && <span className="text-[0.65rem] text-muted-foreground">{hint}</span>}</div>{children}</div>; }
