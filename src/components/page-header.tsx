import type { LucideIcon } from "lucide-react";

export function PageHeader({ eyebrow, title, description, actions, icon: Icon }: { eyebrow: string; title: string; description: string; actions?: React.ReactNode; icon?: LucideIcon }) {
  return <header className="flex flex-col gap-5 border-b border-border/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      <div className="mb-2 flex items-center gap-2">
        {Icon && <Icon className="size-3.5 text-primary" aria-hidden="true" />}
        <p className="eyebrow">{eyebrow}</p>
      </div>
      <h1 className="text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-[2rem]">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
    {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
  </header>;
}
