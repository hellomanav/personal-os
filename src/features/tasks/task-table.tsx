"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Archive, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, MoreHorizontal, Paperclip, Plus, SlidersHorizontal, Star, Upload, X } from "lucide-react";
import { upload } from "@vercel/blob/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PriorityBadge, TaskStatusBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/date";
import { archiveTask, createTag, createTask, duplicateTask, removeTaskAttachment, setTaskTags, toggleFavoriteTagColor, toggleTaskCompletion, updateTag, updateTaskProperty } from "@/features/projects/actions";
import { priorities, priorityLabels, taskStatuses, taskStatusLabels, type Priority, type TaskStatus } from "@/types/domain";
import type { TaskTreeNode } from "./tree";
import { TaskForm } from "./task-form";

type Tag = { id: string; name: string; color: string; projectId: string | null };
type Color = { property: "status" | "priority"; value: string; color: string };

const tagPalette = ["#E8E8E8", "#DCEEFF", "#DDF3E2", "#FBE6D7", "#F8E9F2", "#FDE0E0"];
const statusBackgrounds: Record<TaskStatus, string> = { todo: "#E8E8E8", in_progress: "#DCEEFF", waiting: "#DDF3E2", blocked: "#FDE0E0", completed: "#DDF3E2" };
const priorityBackgrounds: Record<Priority, string> = { none: "#E8E8E8", high: "#FDE0E0", medium: "#DDF3E2", low: "#FBE6D7" };

export function TaskTable({ projectId, tasks, availableTags, colors, favoriteColors, highlightedTaskId }: { projectId: string; tasks: TaskTreeNode[]; availableTags: Tag[]; colors: Color[]; favoriteColors: string[]; highlightedTaskId?: string }) {
  const [rootComposer, setRootComposer] = useState(false);
  const router = useRouter(); const pathname = usePathname(); const searchParams = useSearchParams();
  const openTask = (taskId: string) => { const next = new URLSearchParams(searchParams); next.set("task", taskId); router.push(`${pathname}?${next}`); };
  const closeTask = () => { const next = new URLSearchParams(searchParams); next.delete("task"); router.replace(`${pathname}${next.size ? `?${next}` : ""}`); };
  const selectedTask = highlightedTaskId ? findTask(tasks, highlightedTaskId) : undefined;
  return <div className="space-y-3">
    <div className="flex items-center justify-between border-b border-border/70 pb-3">
      <Button size="sm" onClick={() => setRootComposer(true)}><Plus className="size-4" />New task</Button>
      <span className="hidden items-center gap-2 text-xs text-muted-foreground sm:inline-flex"><SlidersHorizontal className="size-3.5" />Select a property to edit</span>
    </div>
    {rootComposer && <Composer projectId={projectId} onClose={() => setRootComposer(false)} />}
    <div className="hidden overflow-x-auto xl:block">
      <table className="w-full min-w-[900px] border-collapse text-left text-sm">
        <thead className="border-b text-muted-foreground"><tr>
          <th className="h-13 w-[38%] px-3 text-sm font-medium">Task</th>
          <th className="h-13 px-3 text-sm font-medium">Status</th>
          <th className="h-13 px-3 text-sm font-medium">Priority</th>
          <th className="h-13 px-3 text-sm font-medium">Tags</th>
          <th className="h-13 px-3 text-sm font-medium">Due date</th>
          <th className="h-13 px-3 text-sm font-medium">Attachments</th>
          <th className="h-13 w-10 px-3" />
        </tr></thead>
        <tbody>{tasks.map((task) => <TaskRow key={task.id} task={task} projectId={projectId} depth={0} tags={availableTags} colors={colors} favoriteColors={favoriteColors} highlightedTaskId={highlightedTaskId} onOpen={openTask} />)}</tbody>
      </table>
      <div className="border-t px-3 py-3 text-sm text-muted-foreground"><button type="button" className="inline-flex items-center gap-2 hover:text-foreground" onClick={() => setRootComposer(true)}><Plus className="size-4" />New task</button></div>
    </div>
    <div className="overflow-hidden rounded-lg border bg-card xl:hidden">{tasks.length ? tasks.map((task) => <MobileTaskRow key={task.id} task={task} projectId={projectId} depth={0} onOpen={openTask} />) : <p className="px-5 py-12 text-center text-sm text-muted-foreground">No tasks match this view.</p>}</div>
    {selectedTask && <TaskDetailPanel task={selectedTask} projectId={projectId} tags={availableTags} colors={colors} favoriteColors={favoriteColors} onClose={closeTask} />}
  </div>;
}

function TaskRow({ task, projectId, depth, tags, colors, favoriteColors, highlightedTaskId, onOpen }: { task: TaskTreeNode; projectId: string; depth: number; tags: Tag[]; colors: Color[]; favoriteColors: string[]; highlightedTaskId?: string; onOpen: (taskId: string) => void }) {
  const containsHighlight = (node: TaskTreeNode): boolean => node.id === highlightedTaskId || node.children.some(containsHighlight);
  const highlighted = task.id === highlightedTaskId;
  const [expanded, setExpanded] = useState(() => containsHighlight(task));
  const [adding, setAdding] = useState(false);
  const [pending, start] = useTransition();
  const rowRef = useRef<HTMLTableRowElement>(null);
  const done = task.status === "completed";
  useEffect(() => { if (highlighted) rowRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }, [highlighted]);
  return <>
    <tr ref={rowRef} className={`group border-b transition-colors hover:bg-muted/35 ${highlighted ? "bg-primary/10" : ""}`}>
      <td className="h-13 px-3 py-2"><div className="flex min-w-75 items-center gap-2.5" style={{ paddingLeft: `${depth * 28}px` }}>
        {task.children.length ? <button type="button" className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground" onClick={() => setExpanded(!expanded)} aria-label="Toggle subtasks">{expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}</button> : <span className="size-5" />}
        <input type="checkbox" checked={done} disabled={pending} onChange={(event) => start(() => toggleTaskCompletion(task.id, projectId, event.target.checked))} aria-label={`Complete ${task.title}`} />
        <button type="button" onClick={() => onOpen(task.id)} className={`min-w-0 flex-1 truncate text-left hover:text-primary ${done ? "text-muted-foreground line-through" : depth === 0 ? "font-medium" : ""}`}>{task.title}</button>
        <button type="button" onClick={() => setAdding(true)} className="invisible grid size-6 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground group-hover:visible focus-visible:visible" aria-label={`Add subtask to ${task.title}`}><Plus className="size-4" /></button>
      </div></td>
      <td className="px-3 py-2"><PropertyMenu value={task.status} values={taskStatuses} labels={taskStatusLabels} background={propertyBackground("status", task.status, colors)} onChange={(value) => start(() => updateTaskProperty(task.id, projectId, "status", value))} /></td>
      <td className="px-3 py-2"><PropertyMenu value={task.priority} values={priorities} labels={priorityLabels} background={propertyBackground("priority", task.priority, colors)} onChange={(value) => start(() => updateTaskProperty(task.id, projectId, "priority", value))} /></td>
      <td className="px-3 py-2"><TagCell task={task} projectId={projectId} available={tags} favoriteColors={favoriteColors} /></td>
      <td className="px-3 py-2"><DateCell value={task.dueDate} onChange={(value) => start(() => updateTaskProperty(task.id, projectId, "dueDate", value))} /></td>
      <td className="px-3 py-2"><AttachmentCell task={task} projectId={projectId} /></td>
      <td className="px-3 py-2"><details className="relative"><summary className="grid size-7 cursor-pointer list-none place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"><MoreHorizontal className="size-4" /></summary><div className="absolute right-0 z-30 mt-1 w-40 rounded-lg border bg-popover p-1 shadow-lg"><MenuButton onClick={() => setAdding(true)}>Add subtask</MenuButton><MenuButton onClick={() => start(() => duplicateTask(task.id, projectId))}>Duplicate</MenuButton><MenuButton onClick={() => navigator.clipboard.writeText(`${location.origin}/projects/${projectId}?task=${task.id}`)}>Copy link</MenuButton><MenuButton danger onClick={() => confirm(`Archive ${task.title}?`) && start(() => archiveTask(task.id, projectId))}><Archive className="size-3.5" />Archive</MenuButton></div></details></td>
    </tr>
    {adding && <Composer projectId={projectId} parentTaskId={task.id} depth={depth + 1} onClose={() => setAdding(false)} />}
    {expanded && task.children.map((child) => <TaskRow key={child.id} task={child} projectId={projectId} depth={depth + 1} tags={tags} colors={colors} favoriteColors={favoriteColors} highlightedTaskId={highlightedTaskId} onOpen={onOpen} />)}
  </>;
}

function MobileTaskRow({ task, projectId, depth, onOpen }: { task: TaskTreeNode; projectId: string; depth: number; onOpen: (taskId: string) => void }) {
  const [expanded, setExpanded] = useState(false); const [pending, start] = useTransition(); const done = task.status === "completed";
  return <>
    <article className="border-b border-border/70 p-3 last:border-0" style={{ paddingLeft: `${12 + Math.min(depth, 4) * 14}px` }}>
      <div className="flex items-start gap-2.5">
        <input type="checkbox" className="mt-0.5 size-4.5 shrink-0" checked={done} disabled={pending} onChange={(event) => start(() => toggleTaskCompletion(task.id, projectId, event.target.checked))} aria-label={`Complete ${task.title}`} />
        <button type="button" onClick={() => onOpen(task.id)} className="min-w-0 flex-1 text-left"><span className={`block truncate text-sm ${depth === 0 ? "font-medium" : ""} ${done ? "text-muted-foreground line-through" : ""}`}>{task.title}</span><span className="mt-1.5 flex flex-wrap items-center gap-1.5"><TaskStatusBadge status={task.status} /><PriorityBadge priority={task.priority} />{task.dueDate && <span className="inline-flex items-center gap-1 text-[0.65rem] text-muted-foreground"><CalendarDays className="size-3" />{formatDate(task.dueDate)}</span>}{task.attachmentCount > 0 && <span className="inline-flex items-center gap-1 text-[0.65rem] text-muted-foreground"><Paperclip className="size-3" />{task.attachmentCount}</span>}</span></button>
        {task.children.length > 0 && <button type="button" onClick={() => setExpanded(!expanded)} className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted" aria-label={expanded ? "Collapse subtasks" : "Expand subtasks"}>{expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}</button>}
      </div>
    </article>
    {expanded && task.children.map((child) => <MobileTaskRow key={child.id} task={child} projectId={projectId} depth={depth + 1} onOpen={onOpen} />)}
  </>;
}

function TaskDetailPanel({ task, projectId, tags, colors, favoriteColors, onClose }: { task: TaskTreeNode; projectId: string; tags: Tag[]; colors: Color[]; favoriteColors: string[]; onClose: () => void }) {
  const [pending, start] = useTransition(); const done = task.status === "completed";
  return <Dialog open onOpenChange={(value) => !value && onClose()}><DialogContent className="inset-y-0 left-auto right-0 top-0 h-dvh max-h-dvh w-full max-w-full translate-x-0 translate-y-0 content-start overflow-y-auto rounded-none border-y-0 border-r-0 p-0 sm:max-w-lg" showCloseButton>
    <DialogHeader className="border-b px-5 pb-5 pt-6 pr-14"><p className="eyebrow">Task details</p><DialogTitle className={`text-xl font-semibold leading-snug ${done ? "text-muted-foreground line-through" : ""}`}>{task.title}</DialogTitle><DialogDescription>{task.description || "No description has been added yet."}</DialogDescription></DialogHeader>
    <div className="space-y-6 px-5 py-5">
      <div className="flex flex-wrap gap-2"><Button type="button" size="sm" variant={done ? "outline" : "default"} disabled={pending} onClick={() => start(() => toggleTaskCompletion(task.id, projectId, !done))}>{done ? "Mark incomplete" : "Complete task"}</Button><TaskForm projectId={projectId} task={task} /><TaskForm projectId={projectId} parentTaskId={task.id} /></div>
      <section aria-labelledby="task-properties-heading"><h3 id="task-properties-heading" className="eyebrow mb-3">Properties</h3><dl className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-x-3 gap-y-4 rounded-lg border bg-muted/20 p-4 text-sm"><dt className="text-xs text-muted-foreground">Status</dt><dd><PropertyMenu value={task.status} values={taskStatuses} labels={taskStatusLabels} background={propertyBackground("status", task.status, colors)} onChange={(value) => start(() => updateTaskProperty(task.id, projectId, "status", value))} /></dd><dt className="text-xs text-muted-foreground">Priority</dt><dd><PropertyMenu value={task.priority} values={priorities} labels={priorityLabels} background={propertyBackground("priority", task.priority, colors)} onChange={(value) => start(() => updateTaskProperty(task.id, projectId, "priority", value))} /></dd><dt className="text-xs text-muted-foreground">Due date</dt><dd><DateCell value={task.dueDate} onChange={(value) => start(() => updateTaskProperty(task.id, projectId, "dueDate", value))} /></dd><dt className="text-xs text-muted-foreground">Focus date</dt><dd><DateCell value={task.focusDate} onChange={(value) => start(() => updateTaskProperty(task.id, projectId, "focusDate", value))} /></dd><dt className="text-xs text-muted-foreground">Tags</dt><dd><TagCell task={task} projectId={projectId} available={tags} favoriteColors={favoriteColors} /></dd><dt className="text-xs text-muted-foreground">Attachments</dt><dd><AttachmentCell task={task} projectId={projectId} /></dd></dl></section>
      {task.children.length > 0 && <section><h3 className="eyebrow mb-3">Subtasks · {task.children.length}</h3><div className="divide-y rounded-lg border">{task.children.map((child) => <div key={child.id} className="flex items-center gap-2 px-3 py-2.5 text-sm"><span className={`size-2 rounded-full ${child.status === "completed" ? "bg-emerald-500" : "bg-muted-foreground/40"}`} /><span className={child.status === "completed" ? "text-muted-foreground line-through" : ""}>{child.title}</span></div>)}</div></section>}
      <section className="border-t pt-5"><button type="button" disabled={pending} onClick={() => start(async () => { await duplicateTask(task.id, projectId); })} className="mr-4 text-xs font-medium text-muted-foreground hover:text-foreground">Duplicate task</button><button type="button" disabled={pending} onClick={() => start(async () => { await archiveTask(task.id, projectId); onClose(); })} className="text-xs font-medium text-destructive hover:underline">Archive task</button></section>
    </div>
  </DialogContent></Dialog>;
}

function findTask(nodes: TaskTreeNode[], taskId: string): TaskTreeNode | undefined {
  for (const node of nodes) { if (node.id === taskId) return node; const child = findTask(node.children, taskId); if (child) return child; }
}

function PropertyMenu({ value, values, labels, background, onChange }: { value: string; values: readonly string[]; labels: Record<string, string>; background: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  return <div className="relative inline-block"><button type="button" onClick={() => setOpen(!open)} className="rounded-md px-2 py-1 text-xs text-foreground transition-opacity hover:opacity-80" style={{ backgroundColor: background }}>{labels[value]}</button>{open && <div className="absolute left-0 z-30 mt-1 min-w-36 rounded-lg border bg-popover p-1 shadow-lg">{values.map((item) => <button key={item} type="button" className="flex w-full items-center rounded-md px-2 py-1.5 text-left text-xs text-popover-foreground hover:bg-muted" onClick={() => { onChange(item); setOpen(false); }}><span className="rounded px-1.5 py-0.5 text-foreground" style={{ backgroundColor: propertyBackgroundForValue(item) }}>{labels[item]}</span></button>)}</div>}</div>;
}

function TagCell({ task, projectId, available, favoriteColors }: { task: TaskTreeNode; projectId: string; available: Tag[]; favoriteColors: string[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const selected = useMemo(() => new Set(task.tags.map((tag) => tag.id)), [task.tags]);
  const editingTag = available.find((tag) => tag.id === editing);
  const updateSelection = (tagId: string) => { const ids = selected.has(tagId) ? [...selected].filter((id) => id !== tagId) : [...selected, tagId]; start(() => setTaskTags(task.id, projectId, ids)); };
  if (editingTag) return <TagColorEditor tag={editingTag} favoriteColors={favoriteColors} onClose={() => setEditing(null)} />;
  return <div className="relative inline-block"><button type="button" onClick={() => setOpen(!open)} className="flex max-w-40 flex-wrap gap-1 text-left">{task.tags.length ? task.tags.map((tag) => <span key={tag.id} className="rounded-md px-2 py-1 text-xs text-foreground" style={{ backgroundColor: tagBackground(tag.color) }}>{tag.name}</span>) : <span className="text-xs text-muted-foreground">Add tag</span>}</button>{open && <div className="absolute left-0 z-30 mt-1 w-56 rounded-lg border bg-popover p-1 shadow-lg"><div className="max-h-56 overflow-auto">{available.map((tag) => <div key={tag.id} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-muted"><input type="checkbox" checked={selected.has(tag.id)} disabled={pending} onChange={() => updateSelection(tag.id)} aria-label={`Assign ${tag.name}`} /><button type="button" onClick={() => setEditing(tag.id)} className="rounded px-1.5 py-0.5 text-foreground" style={{ backgroundColor: tagBackground(tag.color) }}>{tag.name}</button><button type="button" className="ml-auto text-muted-foreground hover:text-foreground" onClick={() => setEditing(tag.id)} aria-label={`Change ${tag.name} color`}><SlidersHorizontal className="size-3.5" /></button></div>)}</div><button type="button" className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground" onClick={() => start(async () => { await createTag({ name: "New tag", color: tagPalette[1], projectId }); })}><Plus className="size-3.5" />Create tag</button></div>}</div>;
}

function TagColorEditor({ tag, favoriteColors, onClose }: { tag: Tag; favoriteColors: string[]; onClose: () => void }) {
  const [pending, start] = useTransition();
  const colors = [...new Set([...favoriteColors, ...tagPalette])];
  return <div className="relative inline-block"><button type="button" className="rounded-md px-2 py-1 text-xs text-foreground" style={{ backgroundColor: tagBackground(tag.color) }} onClick={onClose}>{tag.name}</button><div className="absolute left-0 z-30 mt-1 w-64 rounded-lg border bg-popover p-3 shadow-lg"><div className="mb-3 flex items-center"><p className="text-sm font-medium">{tag.name}</p><button type="button" className="ml-auto grid size-7 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground" onClick={onClose} aria-label="Close tag color editor"><X className="size-4" /></button></div>{favoriteColors.length > 0 && <Palette title="Favorite colors" colors={favoriteColors} selected={tag.color} pending={pending} onChoose={(color) => start(() => updateTag(tag.id, { ...tag, color }))} onFavorite={(color) => start(() => toggleFavoriteTagColor(color))} />}<Palette title="All colors" colors={colors} selected={tag.color} pending={pending} onChoose={(color) => start(() => updateTag(tag.id, { ...tag, color }))} onFavorite={(color) => start(() => toggleFavoriteTagColor(color))} favoriteColors={favoriteColors} /><p className="mt-3 border-t pt-3 text-xs text-muted-foreground">Favorite colors are saved for every tag.</p></div></div>;
}

function Palette({ title, colors, selected, pending, onChoose, onFavorite, favoriteColors = [] }: { title: string; colors: string[]; selected: string; pending: boolean; onChoose: (color: string) => void; onFavorite: (color: string) => void; favoriteColors?: string[] }) {
  return <section className="border-t py-2.5 first:border-t-0 first:pt-0"><p className="mb-2 text-xs text-muted-foreground">{title}</p><div className="grid grid-cols-6 gap-2">{colors.map((color) => <div key={color} className="relative"><button type="button" className="grid aspect-square w-full place-items-center rounded-md border" style={{ backgroundColor: color, borderColor: selected === color ? "var(--foreground)" : "transparent" }} disabled={pending} onClick={() => onChoose(color)} aria-label={`Choose ${color}`}>{selected === color && <span className="text-xs text-foreground">✓</span>}</button>{title !== "Favorite colors" && <button type="button" className={`absolute -bottom-1 -right-1 grid size-4 place-items-center rounded-full border bg-card ${favoriteColors.includes(color) ? "text-foreground" : "text-muted-foreground"}`} onClick={() => onFavorite(color)} aria-label={`Toggle ${color} favorite`}><Star className="size-2.5" fill={favoriteColors.includes(color) ? "currentColor" : "none"} /></button>}</div>)}</div></section>;
}

function DateCell({ value, onChange }: { value: string | null; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const initial = value ? new Date(`${value}T12:00:00`) : new Date();
  const [month, setMonth] = useState(new Date(initial.getFullYear(), initial.getMonth(), 1));
  const days = calendarDays(month);
  const choose = (date: Date) => { onChange(toIsoDate(date)); setOpen(false); };
  return <div className="relative inline-block"><button type="button" onClick={() => setOpen(!open)} className="inline-flex items-center gap-1 text-xs text-foreground hover:text-primary">{value ? formatCalendarDate(value) : <><Plus className="size-3.5" />Add</>}</button>{open && <div className="absolute left-0 z-30 mt-2 w-72 rounded-xl border bg-popover p-3 shadow-lg"><input type="date" value={value ?? ""} onChange={(event) => { if (event.target.value) choose(new Date(`${event.target.value}T12:00:00`)); }} className="w-full rounded-lg border bg-background px-2.5 py-2 text-sm outline-none" /><div className="mt-3 flex items-center"><p className="font-medium">{month.toLocaleDateString(undefined, { month: "short", year: "numeric" })}</p><button type="button" className="ml-auto px-2 text-xs text-muted-foreground hover:text-foreground" onClick={() => choose(new Date())}>Today</button><button type="button" className="grid size-7 place-items-center rounded hover:bg-muted" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft className="size-4" /></button><button type="button" className="grid size-7 place-items-center rounded hover:bg-muted" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight className="size-4" /></button></div><div className="mt-2 grid grid-cols-7 gap-y-1 text-center text-xs">{["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => <span key={day} className="py-1 text-muted-foreground">{day}</span>)}{days.map((day) => <button key={day.date.toISOString()} type="button" onClick={() => choose(day.date)} className={`mx-auto grid size-8 place-items-center rounded-md ${day.inMonth ? "hover:bg-muted" : "text-muted-foreground"} ${value === toIsoDate(day.date) ? "bg-primary text-primary-foreground hover:bg-primary" : ""}`}>{day.date.getDate()}</button>)}</div><div className="mt-3 border-t pt-3"><button type="button" className="text-sm hover:text-destructive" onClick={() => { onChange(""); setOpen(false); }}>Clear</button></div></div>}</div>;
}

function AttachmentCell({ task, projectId }: { task: TaskTreeNode; projectId: string }) {
  const input = useRef<HTMLInputElement>(null); const [open, setOpen] = useState(false); const [uploading, setUploading] = useState(false); const [pending, start] = useTransition();
  const add = async (files: FileList | null) => { if (!files?.length) return; setUploading(true); try { for (const file of Array.from(files)) await upload(`tasks/${task.id}/${file.name}`, file, { access: "private", handleUploadUrl: "/api/tasks/upload", clientPayload: JSON.stringify({ taskId: task.id, fileName: file.name, fileSize: file.size }) }); location.reload(); } finally { setUploading(false); } };
  return <div className="relative inline-block"><input ref={input} type="file" multiple className="hidden" onChange={(event) => add(event.target.files)} /><button type="button" onClick={() => task.attachments.length ? setOpen(!open) : input.current?.click()} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><Paperclip className="size-3.5" />{task.attachments.length || "Add"}</button>{open && <div className="absolute right-0 z-30 mt-1 w-64 rounded-lg border bg-popover p-2 shadow-lg"><Button size="sm" variant="outline" disabled={uploading} onClick={() => input.current?.click()}><Upload className="size-3.5" />{uploading ? "Uploading" : "Add files"}</Button><div className="mt-2 space-y-1">{task.attachments.map((file) => <div key={file.id} className="flex items-center justify-between gap-2 text-xs"><a className="truncate hover:underline" href={`/api/attachments/${file.id}/download`}>{file.fileName}</a><button disabled={pending} className="text-destructive" onClick={() => start(() => removeTaskAttachment(file.id, projectId))}>Remove</button></div>)}</div></div>}</div>;
}

function Composer({ projectId, parentTaskId = null, depth = 0, onClose }: { projectId: string; parentTaskId?: string | null; depth?: number; onClose: () => void }) {
  const [title, setTitle] = useState(""); const [pending, start] = useTransition(); const save = () => { if (!title.trim()) return; start(async () => { await createTask({ projectId, parentTaskId, title, description: "", status: "todo", priority: "none", dueDate: "", focusDate: "" }); onClose(); }); };
  const controls = <div className="flex gap-2" style={{ paddingLeft: parentTaskId ? `${depth * 28 + 34}px` : undefined }}><Input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") save(); if (event.key === "Escape") onClose(); }} placeholder={parentTaskId ? "Add a subtask…" : "Add a task…"} /><Button size="sm" disabled={pending || !title.trim()} onClick={save}>Add</Button><Button size="sm" variant="ghost" onClick={onClose}>Cancel</Button></div>;
  return parentTaskId ? <tr className="border-b bg-muted/20"><td className="px-3 py-2" colSpan={7}>{controls}</td></tr> : <div className="border-b bg-muted/20 p-2">{controls}</div>;
}

function MenuButton({ children, onClick, danger = false }: { children: React.ReactNode; onClick: () => void; danger?: boolean }) { return <button type="button" className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted ${danger ? "text-destructive" : ""}`} onClick={onClick}>{children}</button>; }
function propertyBackground(property: "status" | "priority", value: string, colors: Color[]) { const override = colors.find((item) => item.property === property && item.value === value)?.color; return override ? `${override}26` : property === "status" ? statusBackgrounds[value as TaskStatus] : priorityBackgrounds[value as Priority]; }
function propertyBackgroundForValue(value: string) { return value in statusBackgrounds ? statusBackgrounds[value as TaskStatus] : priorityBackgrounds[value as Priority]; }
function tagBackground(color: string) { return tagPalette.includes(color) ? color : `${color}26`; }
function toIsoDate(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
function formatCalendarDate(value: string) { return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${value}T12:00:00`)); }
function calendarDays(month: Date) { const start = new Date(month.getFullYear(), month.getMonth(), 1); const first = new Date(start); first.setDate(1 - start.getDay()); return Array.from({ length: 35 }, (_, index) => { const date = new Date(first); date.setDate(first.getDate() + index); return { date, inMonth: date.getMonth() === month.getMonth() }; }); }
