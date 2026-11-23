"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Archive, FileText, LayoutDashboard, Layers3, Plus, Settings2 } from "lucide-react";
import { GlobalSearch } from "@/features/tasks/global-search";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Today", icon: LayoutDashboard },
  { href: "/projects", label: "Projects", icon: Layers3 },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/archive", label: "Archive", icon: Archive },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
      <div className="flex h-16 items-center px-5">
        <Link href="/" className="inline-flex items-center gap-2.5 rounded-md font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="grid size-7 place-items-center rounded-md bg-primary text-xs font-bold text-primary-foreground shadow-sm">P</span>
          <span>Personal OS</span>
        </Link>
      </div>
      <div className="px-3"><GlobalSearch mode="sidebar" /></div>
      <nav aria-label="Primary navigation" className="mt-5 flex-1 space-y-1 px-3">
        <p className="px-2 pb-2 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Workspace</p>
        {links.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn("flex h-9 items-center gap-3 rounded-md px-2.5 text-sm font-medium text-sidebar-foreground/70 outline-none transition hover:bg-sidebar-accent/70 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring", active && "bg-sidebar-accent text-sidebar-accent-foreground shadow-[inset_2px_0_0_var(--sidebar-primary)]")}>
            <Icon className="size-4" strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />{label}
          </Link>;
        })}
      </nav>
      <div className="space-y-1 border-t border-sidebar-border p-3">
        <div className="flex items-center justify-between rounded-md px-2 py-1.5">
          <span className="inline-flex items-center gap-2 text-xs text-muted-foreground"><Settings2 className="size-3.5" />Preferences</span>
          <ThemeToggle />
        </div>
        <div className="flex items-center gap-2 rounded-md px-2 py-2">
          <span className="grid size-7 place-items-center rounded-full bg-foreground text-[0.65rem] font-semibold text-background">MK</span>
          <span className="min-w-0"><span className="block truncate text-xs font-medium">Manav</span><span className="block text-[0.65rem] text-muted-foreground">Personal workspace</span></span>
        </div>
      </div>
    </aside>

    <div className="min-w-0 lg:col-start-2">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border/80 bg-background/92 px-4 backdrop-blur-xl lg:hidden">
        <Link href="/" className="inline-flex items-center gap-2 font-semibold tracking-tight"><span className="grid size-7 place-items-center rounded-md bg-primary text-xs font-bold text-primary-foreground">P</span>Personal OS</Link>
        <div className="flex items-center gap-1"><GlobalSearch mode="icon" /><ThemeToggle /></div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-[84rem] px-4 py-6 pb-24 sm:px-7 sm:py-8 lg:px-10 lg:py-9 lg:pb-10 xl:px-12">{children}</main>
      <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-background/96 px-2 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-xl lg:hidden">
        {links.slice(0, 2).map(({ href, label, icon: Icon }) => <MobileLink key={href} href={href} label={label} icon={Icon} active={isActive(pathname, href)} />)}
        <Link href="/projects" className="mx-auto -mt-5 grid size-12 place-items-center rounded-full border-4 border-background bg-primary text-primary-foreground shadow-md" aria-label="Create a task or project"><Plus className="size-5" /></Link>
        {links.slice(2).map(({ href, label, icon: Icon }) => <MobileLink key={href} href={href} label={label} icon={Icon} active={isActive(pathname, href)} />)}
      </nav>
    </div>
  </div>;
}

function MobileLink({ href, label, icon: Icon, active }: { href: string; label: string; icon: typeof LayoutDashboard; active: boolean }) {
  return <Link href={href} aria-current={active ? "page" : undefined} className={cn("flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-md text-[0.65rem] font-medium text-muted-foreground", active && "text-primary")}><Icon className="size-[1.1rem]" strokeWidth={active ? 2.3 : 1.8} />{label}</Link>;
}
