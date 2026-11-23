import Link from "next/link";
import { ArrowRight, CalendarDays, CheckCircle2, Clock3, FolderKanban, Hourglass, Sparkles, TriangleAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/date";
import { getDashboardData } from "@/features/dashboard/queries";
import { QuickCapture } from "@/features/dashboard/quick-capture";
import { ProjectCard } from "@/features/projects/project-card";

export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await getDashboardData();
  const activeProjects = data.activeProjects.filter((project) => !project.isSystemInbox);
  const hour = Number(new Intl.DateTimeFormat("en", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Kolkata" }).format(new Date()));
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const dateLabel = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric", timeZone: "Asia/Kolkata" }).format(new Date());
  return <section className="space-y-7">
    <header className="flex flex-col gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="eyebrow mb-2">{dateLabel}</p><h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-[2rem]">{greeting}, Manav.</h1><p className="mt-2 text-sm leading-6 text-muted-foreground">A clear view of what deserves your attention next.</p></div>
      <div className="flex items-center gap-5 rounded-lg border bg-card px-4 py-3 text-sm shadow-[0_1px_2px_rgb(15_23_42/0.04)]">
        <SummaryValue value={data.focusCount} label="Today" />
        <span className="h-7 w-px bg-border" />
        <SummaryValue value={data.attentionCount} label="Attention" warning={data.attentionCount > 0} />
        <span className="h-7 w-px bg-border" />
        <SummaryValue value={activeProjects.length} label="Projects" />
      </div>
    </header>

    <QuickCapture projects={data.activeProjects} />

    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(19rem,0.75fr)]">
      <Card className="min-h-[22rem] border-primary/20 shadow-[0_8px_30px_rgb(79_70_229/0.06)]">
        <CardHeader className="flex-row items-center justify-between gap-3 border-b border-border/70 pb-4">
          <div><p className="eyebrow mb-1.5 text-primary">Primary focus</p><CardTitle className="flex items-center gap-2 text-lg font-semibold"><span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground"><Sparkles className="size-3.5" /></span>Today’s Focus</CardTitle></div>
          <span className="rounded-md bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">{data.focusCount} items</span>
        </CardHeader>
        <CardContent className="pt-1">{data.focusTasks.length ? <div className="divide-y divide-border/70">{data.focusTasks.map((task, index) => <TaskLink key={task.id} href={`/projects/${task.projectId}?task=${task.id}`} title={task.title} detail={task.source} index={index + 1} />)}</div> : <EmptyCompact icon={CheckCircle2} title="Today is clear" description="Choose a task to focus on or add a due date for today." />}</CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
        <DashboardList title="Needs attention" icon={TriangleAlert} count={data.overdueCount} emptyTitle="Nothing overdue" empty="You’re caught up. High-priority work will still appear in your projects." tone="danger">{data.overdueTasks.map((task) => <TaskLink key={task.id} href={`/projects/${task.projectId}?task=${task.id}`} title={task.title} detail={`Overdue · ${formatDate(task.dueDate)}`} compact />)}</DashboardList>
        <DashboardList title="Waiting on" icon={Hourglass} count={data.waitingCount} emptyTitle="No blockers waiting" empty="Items delegated or awaiting a response will appear here.">{data.waitingTasks.map((task) => <TaskLink key={task.id} href={`/projects/${task.projectId}?task=${task.id}`} title={task.title} detail={task.dueDate ? formatDate(task.dueDate) : "No due date"} compact />)}</DashboardList>
      </div>
    </div>

    <section aria-labelledby="active-projects-heading">
      <div className="mb-4 flex items-end justify-between gap-4"><div><p className="eyebrow mb-1.5">Outcomes in motion</p><h2 id="active-projects-heading" className="text-lg font-semibold tracking-tight">Active projects</h2></div><Link href="/projects" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">View all <ArrowRight className="size-3.5" /></Link></div>
      {activeProjects.length ? <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{activeProjects.slice(0, 3).map((project) => <ProjectCard key={project.id} project={project} />)}</div> : <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">Create a project to organize the work that matters.</div>}
    </section>

    <div className="grid gap-4 lg:grid-cols-2">
      <DashboardList title="High priority" icon={CalendarDays} count={data.highPriorityCount} emptyTitle="No high-priority tasks" empty="Use priority only when it meaningfully changes what you do next.">{data.highPriorityTasks.slice(0, 5).map((task) => <TaskLink key={task.id} href={`/projects/${task.projectId}?task=${task.id}`} title={task.title} detail={task.dueDate ? formatDate(task.dueDate) : "No due date"} compact />)}</DashboardList>
      <DashboardList title="Recently updated" icon={Clock3} count={data.recent.length} emptyTitle="No recent activity" empty="Items you edit will appear here for quick return.">{data.recent.map((item) => <Link key={`${item.type}-${item.id}`} href={item.href} className="group flex items-center gap-3 border-b border-border/70 px-1 py-3 last:border-0"><span className="grid size-7 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">{item.type === "Task" ? <CheckCircle2 className="size-3.5" /> : <FolderKanban className="size-3.5" />}</span><span className="min-w-0 flex-1 truncate text-sm font-medium group-hover:text-primary">{item.label}</span><span className="text-[0.65rem] text-muted-foreground">{item.type}</span></Link>)}</DashboardList>
    </div>
  </section>;
}

function SummaryValue({ value, label, warning = false }: { value: number; label: string; warning?: boolean }) { return <span className="text-center"><span className={`block text-base font-semibold leading-none ${warning ? "text-destructive" : "text-foreground"}`}>{value}</span><span className="mt-1 block text-[0.65rem] font-medium text-muted-foreground">{label}</span></span>; }

function DashboardList({ title, icon: Icon, count, emptyTitle, empty, children, tone = "default" }: { title: string; icon: typeof CalendarDays; count: number; emptyTitle: string; empty: string; children: React.ReactNode; tone?: "default" | "danger" }) {
  return <Card><CardHeader className="flex-row items-center justify-between gap-3 border-b border-border/70 pb-3"><CardTitle className="flex items-center gap-2 text-sm font-semibold"><span className={`grid size-7 place-items-center rounded-md ${tone === "danger" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}><Icon className="size-3.5" /></span>{title}</CardTitle><span className="text-xs font-medium text-muted-foreground">{count}</span></CardHeader><CardContent>{count ? <div>{children}</div> : <EmptyCompact icon={Icon} title={emptyTitle} description={empty} />}</CardContent></Card>;
}

function TaskLink({ href, title, detail, index, compact = false }: { href: string; title: string; detail: string; index?: number; compact?: boolean }) {
  return <Link href={href} className={`group flex items-center gap-3 ${compact ? "border-b border-border/70 px-1 py-3 last:border-0" : "px-1 py-4"}`}>
    {index ? <span className="grid size-7 shrink-0 place-items-center rounded-full border text-[0.65rem] font-semibold text-muted-foreground">{String(index).padStart(2, "0")}</span> : <span className="size-2 shrink-0 rounded-full bg-primary/55" />}
    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium group-hover:text-primary">{title}</span><span className="mt-0.5 block text-xs text-muted-foreground">{detail}</span></span><ArrowRight className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
  </Link>;
}

function EmptyCompact({ icon: Icon, title, description }: { icon: typeof CheckCircle2; title: string; description: string }) { return <div className="flex min-h-32 flex-col items-center justify-center px-4 py-8 text-center"><Icon className="size-5 text-muted-foreground" /><p className="mt-3 text-sm font-medium">{title}</p><p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">{description}</p></div>; }
