import type { LucideIcon } from "lucide-react";

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description: string; action?: React.ReactNode }) {
  return <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
    <span className="mx-auto grid size-10 place-items-center rounded-lg border border-border bg-background text-muted-foreground"><Icon className="size-4.5" aria-hidden="true" /></span>
    <h2 className="mt-4 text-sm font-semibold">{title}</h2>
    <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
    {action && <div className="mt-5 flex justify-center">{action}</div>}
  </div>;
}
