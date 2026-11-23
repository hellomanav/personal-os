"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { Archive, ArrowRight, File, FolderKanban, LayoutDashboard, Loader2, Search, SquareCheckBig } from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { searchWorkspace, type WorkspaceSearchResult } from "./search-actions";

const navigation: WorkspaceSearchResult[] = [
  { id: "nav-today", type: "project", label: "Today", description: "Daily focus and priorities", href: "/" },
  { id: "nav-projects", type: "project", label: "Projects", description: "All active outcomes", href: "/projects" },
  { id: "nav-documents", type: "document", label: "Documents", description: "Files across your work", href: "/documents" },
  { id: "nav-archive", type: "project", label: "Archive", description: "Restore past work", href: "/archive" },
];

const iconFor = { task: SquareCheckBig, project: FolderKanban, document: File } as const;

export function GlobalSearch({ mode = "default" }: { mode?: "default" | "sidebar" | "icon" }) {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<WorkspaceSearchResult[]>([]);
  const [recent, setRecent] = useState<WorkspaceSearchResult[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pending, start] = useTransition();
  const router = useRouter();
  const visible = term.trim() ? results : recent.length ? recent : navigation;

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); try { setRecent(JSON.parse(localStorage.getItem("personal-os-recent-search") ?? "[]")); } catch { setRecent([]); } setOpen(true); }
    };
    addEventListener("keydown", handler);
    return () => removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!term.trim()) setResults([]);
      else start(async () => setResults(await searchWorkspace(term)));
    }, term.trim() ? 160 : 0);
    return () => clearTimeout(timeout);
  }, [term]);

  const grouped = useMemo(() => ({
    Projects: visible.filter((item) => item.type === "project"),
    Tasks: visible.filter((item) => item.type === "task"),
    Documents: visible.filter((item) => item.type === "document"),
  }), [visible]);

  const openResult = (result: WorkspaceSearchResult) => {
    const next = [result, ...recent.filter((item) => item.href !== result.href)].slice(0, 5);
    setRecent(next);
    localStorage.setItem("personal-os-recent-search", JSON.stringify(next));
    setOpen(false); setTerm("");
    if (result.href.startsWith("/api/")) window.location.assign(result.href);
    else router.push(result.href);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") { event.preventDefault(); setActiveIndex((index) => Math.min(index + 1, Math.max(visible.length - 1, 0))); }
    if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex((index) => Math.max(index - 1, 0)); }
    if (event.key === "Enter" && visible[activeIndex]) { event.preventDefault(); openResult(visible[activeIndex]); }
  };

  return <>
    <button type="button" onClick={() => { try { setRecent(JSON.parse(localStorage.getItem("personal-os-recent-search") ?? "[]")); } catch { setRecent([]); } setOpen(true); }} className={cn("inline-flex items-center text-sm text-muted-foreground outline-none transition hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring", mode === "sidebar" && "h-9 w-full gap-2 rounded-md border border-sidebar-border bg-background/60 px-2.5 shadow-sm", mode === "icon" && "grid size-9 place-items-center rounded-md", mode === "default" && "gap-2 rounded-md border px-3 py-1.5")} aria-label="Search workspace">
      <Search className="size-4" />{mode !== "icon" && <><span>Search</span><kbd className="ml-auto rounded border bg-muted/60 px-1.5 py-0.5 text-[0.625rem] font-medium">⌘K</kbd></>}
    </button>
    <Dialog open={open} onOpenChange={(value) => { setOpen(value); if (!value) setTerm(""); }}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-2xl" showCloseButton={false}>
        <DialogHeader className="sr-only"><DialogTitle>Search workspace</DialogTitle><DialogDescription>Search projects, tasks, documents, and navigation.</DialogDescription></DialogHeader>
        <div className="flex items-center gap-3 border-b px-4"><Search className="size-4 text-muted-foreground" /><Input autoFocus value={term} onChange={(event) => { setTerm(event.target.value); setActiveIndex(0); }} onKeyDown={onKeyDown} placeholder="Search projects, tasks, files, or navigation…" aria-label="Search projects, tasks, files, or navigation" className="h-13 border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0" />{pending && <Loader2 className="size-4 animate-spin text-muted-foreground" />}</div>
        <div className="max-h-[min(65vh,30rem)] overflow-y-auto p-2" role="listbox" aria-label="Search results">
          {!term && <p className="px-2 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{recent.length ? "Recently opened" : "Quick navigation"}</p>}
          {Object.entries(grouped).map(([group, items]) => items.length > 0 && <section key={group} aria-label={group} className="mb-2 last:mb-0">
            {term && <p className="px-2 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{group}</p>}
            {items.map((result) => {
              const Icon = result.id === "nav-today" ? LayoutDashboard : result.id === "nav-archive" ? Archive : iconFor[result.type];
              const index = visible.findIndex((item) => item.id === result.id && item.type === result.type);
              return <button key={`${result.type}-${result.id}`} type="button" role="option" aria-selected={index === activeIndex} onMouseEnter={() => setActiveIndex(index)} onClick={() => openResult(result)} className={cn("flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left outline-none", index === activeIndex ? "bg-accent text-accent-foreground" : "hover:bg-muted/70")}>
                <span className="grid size-8 shrink-0 place-items-center rounded-md border border-border/70 bg-background text-muted-foreground"><Icon className="size-4" /></span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{result.label}</span><span className="block truncate text-xs text-muted-foreground">{result.description}</span></span>
                {result.meta ? <span className="rounded bg-muted px-1.5 py-0.5 text-[0.65rem] capitalize text-muted-foreground">{result.meta}</span> : <ArrowRight className="size-3.5 text-muted-foreground" />}
              </button>;
            })}
          </section>)}
          {term && !pending && !results.length && <div className="px-6 py-12 text-center"><Search className="mx-auto size-5 text-muted-foreground" /><p className="mt-3 text-sm font-medium">No matches for “{term}”</p><p className="mt-1 text-xs text-muted-foreground">Try a project name, task title, tag, or file.</p></div>}
        </div>
        <div className="hidden items-center gap-3 border-t bg-muted/40 px-4 py-2 text-[0.65rem] text-muted-foreground sm:flex"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div>
      </DialogContent>
    </Dialog>
  </>;
}
