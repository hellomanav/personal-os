"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, File, FileImage, FileSpreadsheet, FileText, FolderKanban, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export type DocumentItem = { id: string; fileName: string; contentType: string; size: number; createdAt: string; taskId: string; taskTitle: string; projectId: string; projectName: string };

function kindFor(type: string) { if (type.startsWith("image/")) return "Image"; if (type.includes("sheet") || type.includes("excel") || type === "text/csv") return "Spreadsheet"; if (type.includes("word")) return "Document"; if (type === "application/pdf") return "PDF"; return "File"; }
function iconFor(type: string) { const kind = kindFor(type); return kind === "Image" ? FileImage : kind === "Spreadsheet" ? FileSpreadsheet : kind === "PDF" || kind === "Document" ? FileText : File; }
function sizeLabel(bytes: number) { if (bytes < 1024) return `${bytes} B`; if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`; return `${(bytes / (1024 * 1024)).toFixed(1)} MB`; }

export function DocumentInbox({ documents }: { documents: DocumentItem[] }) {
  const [term, setTerm] = useState(""); const [project, setProject] = useState("all"); const [kind, setKind] = useState("all");
  const projects = useMemo(() => [...new Map(documents.map((item) => [item.projectId, item.projectName])).entries()], [documents]);
  const visible = useMemo(() => documents.filter((item) => (project === "all" || item.projectId === project) && (kind === "all" || kindFor(item.contentType) === kind) && [item.fileName, item.taskTitle, item.projectName].some((value) => value.toLowerCase().includes(term.trim().toLowerCase()))), [documents, kind, project, term]);
  return <div className="space-y-4">
    <div className="flex flex-col gap-2 rounded-lg border bg-card p-3 lg:flex-row lg:items-center">
      <label className="relative min-w-0 flex-1"><span className="sr-only">Search documents</span><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={term} onChange={(event) => setTerm(event.target.value)} placeholder="Search files, tasks, or projects…" className="h-9 border-0 bg-muted/45 pl-9 shadow-none focus-visible:ring-2" /></label>
      <div className="grid grid-cols-2 gap-2 sm:flex"><label className="sr-only" htmlFor="document-project">Project</label><select id="document-project" value={project} onChange={(event) => setProject(event.target.value)} className="h-9 min-w-0 rounded-md border bg-background px-2.5 text-sm"><option value="all">All projects</option>{projects.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select><label className="sr-only" htmlFor="document-type">File type</label><select id="document-type" value={kind} onChange={(event) => setKind(event.target.value)} className="h-9 min-w-0 rounded-md border bg-background px-2.5 text-sm"><option value="all">All file types</option>{["PDF", "Document", "Spreadsheet", "Image", "File"].map((value) => <option key={value}>{value}</option>)}</select></div>
      <span className="text-xs tabular-nums text-muted-foreground">{visible.length} {visible.length === 1 ? "file" : "files"}</span>
    </div>
    {visible.length ? <div className="overflow-hidden rounded-lg border bg-card">
      <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(10rem,0.8fr)_8rem_7rem_2.5rem] gap-4 border-b bg-muted/40 px-4 py-2.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground md:grid"><span>File</span><span>Context</span><span>Updated</span><span>Size</span><span /></div>
      {visible.map((item) => { const Icon = iconFor(item.contentType); return <article key={item.id} className="grid gap-3 border-b border-border/70 p-4 last:border-0 hover:bg-muted/25 md:grid-cols-[minmax(0,1.3fr)_minmax(10rem,0.8fr)_8rem_7rem_2.5rem] md:items-center md:gap-4">
        <div className="flex min-w-0 items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-md border bg-background text-primary"><Icon className="size-4" /></span><span className="min-w-0"><span className="block truncate text-sm font-medium">{item.fileName}</span><span className="mt-0.5 block text-xs text-muted-foreground">{kindFor(item.contentType)}</span></span></div>
        <div className="min-w-0 text-xs"><Link href={`/projects/${item.projectId}?task=${item.taskId}`} className="block truncate font-medium hover:text-primary">{item.taskTitle}</Link><span className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-muted-foreground"><FolderKanban className="size-3" />{item.projectName}</span></div>
        <time className="text-xs text-muted-foreground" dateTime={item.createdAt}>{new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(item.createdAt))}</time><span className="text-xs text-muted-foreground">{sizeLabel(item.size)}</span>
        <a href={`/api/attachments/${item.id}/download`} aria-label={`Download ${item.fileName}`} className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><Download className="size-4" /></a>
      </article>; })}
    </div> : <div className="rounded-lg border border-dashed px-6 py-14 text-center"><Search className="mx-auto size-5 text-muted-foreground" /><p className="mt-3 text-sm font-medium">No files match these filters</p><button type="button" className="mt-2 text-sm text-primary hover:underline" onClick={() => { setTerm(""); setProject("all"); setKind("all"); }}>Clear filters</button></div>}
  </div>;
}
