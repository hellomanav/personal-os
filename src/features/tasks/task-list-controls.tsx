"use client";

import { ArrowDown, ArrowUp, Filter, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { priorities, priorityLabels, taskStatuses, taskStatusLabels } from "@/types/domain";
import { dueFilters, taskQueryToSearchParams, taskSorts, type TaskQuery } from "./task-query";

const sortLabels = { priority: "Priority", due_date: "Due date", status: "Status", updated_at: "Recently updated" } as const;
const dueLabels = { today: "Today", this_week: "This week", overdue: "Overdue", no_due_date: "No due date" } as const;

export function TaskListControls({ query }: { query: TaskQuery }) {
  const router = useRouter(); const pathname = usePathname(); const params = useSearchParams();
  const update = (key: string, value?: string) => { const next = new URLSearchParams(taskQueryToSearchParams(query, params.get("view") ?? undefined)); if (value) next.set(key, value); else next.delete(key); router.replace(`${pathname}${next.size ? `?${next}` : ""}`); };
  const toggleList = (key: "status" | "priority", value: string) => { const current = key === "status" ? query.statuses : query.priorities; const values = new Set<string>(current); if (values.has(value)) values.delete(value); else values.add(value); update(key, [...values].join(",")); };
  const chips = [
    ...query.statuses.map((status) => ({ key: "status" as const, value: status, label: taskStatusLabels[status] })),
    ...query.priorities.map((priority) => ({ key: "priority" as const, value: priority, label: `${priorityLabels[priority]} priority` })),
    ...(query.due ? [{ key: "due" as const, value: "", label: dueLabels[query.due] }] : []),
    ...(query.hasAttachments ? [{ key: "attachments" as const, value: "", label: "Has attachments" }] : []),
  ];
  return <div className="space-y-2">
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative"><SlidersHorizontal className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" /><select aria-label="Sort tasks" value={query.sort} onChange={(event) => update("sort", event.target.value)} className="h-8 appearance-none rounded-md border bg-background pl-8 pr-7 text-xs font-medium">{taskSorts.map((sort) => <option key={sort} value={sort}>{sortLabels[sort]}</option>)}</select></div>
      <Button type="button" size="sm" variant="outline" onClick={() => update("direction", query.direction === "asc" ? "desc" : "asc")} aria-label={`Sort ${query.direction === "asc" ? "descending" : "ascending"}`} title={`Sort ${query.direction === "asc" ? "descending" : "ascending"}`}>{query.direction === "asc" ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />}<span className="hidden sm:inline">{query.direction === "asc" ? "Ascending" : "Descending"}</span></Button>
      <DropdownMenu><DropdownMenuTrigger asChild><Button type="button" size="sm" variant={chips.length ? "secondary" : "outline"}><Filter className="size-3.5" />Filters{chips.length > 0 && <span className="grid size-4 place-items-center rounded-full bg-primary text-[0.6rem] text-primary-foreground">{chips.length}</span>}</Button></DropdownMenuTrigger><DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Status</DropdownMenuLabel>{taskStatuses.map((status) => <DropdownMenuCheckboxItem key={status} checked={query.statuses.includes(status)} onCheckedChange={() => toggleList("status", status)} onSelect={(event) => event.preventDefault()}>{taskStatusLabels[status]}</DropdownMenuCheckboxItem>)}
        <DropdownMenuSeparator /><DropdownMenuLabel>Priority</DropdownMenuLabel>{priorities.filter((priority) => priority !== "none").map((priority) => <DropdownMenuCheckboxItem key={priority} checked={query.priorities.includes(priority)} onCheckedChange={() => toggleList("priority", priority)} onSelect={(event) => event.preventDefault()}>{priorityLabels[priority]}</DropdownMenuCheckboxItem>)}
        <DropdownMenuSeparator /><DropdownMenuLabel>Due date</DropdownMenuLabel><div className="px-1.5 pb-1"><select value={query.due ?? ""} onChange={(event) => update("due", event.target.value)} className="h-8 w-full rounded-md border bg-background px-2 text-xs"><option value="">Any date</option>{dueFilters.map((due) => <option key={due} value={due}>{dueLabels[due]}</option>)}</select></div>
        <DropdownMenuSeparator /><DropdownMenuCheckboxItem checked={query.hasAttachments} onCheckedChange={(checked) => update("attachments", checked ? "true" : "")} onSelect={(event) => event.preventDefault()}>Has attachments</DropdownMenuCheckboxItem>
      </DropdownMenuContent></DropdownMenu>
      {chips.length > 0 && <Button type="button" size="sm" variant="ghost" onClick={() => router.replace(pathname)}><RotateCcw className="size-3.5" />Clear all</Button>}
    </div>
    {chips.length > 0 && <div className="flex flex-wrap gap-1.5" aria-label="Active filters">{chips.map((chip) => <button key={`${chip.key}-${chip.value}`} type="button" onClick={() => chip.key === "status" || chip.key === "priority" ? toggleList(chip.key, chip.value) : update(chip.key)} className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-1 text-[0.7rem] font-medium text-accent-foreground hover:bg-accent/75">{chip.label}<X className="size-3" /></button>)}</div>}
  </div>;
}
