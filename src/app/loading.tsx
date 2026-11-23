export default function Loading() {
  return <div className="animate-pulse space-y-7" role="status" aria-label="Loading workspace">
    <div className="space-y-3 border-b pb-6"><div className="h-3 w-24 rounded bg-muted" /><div className="h-8 w-64 max-w-full rounded bg-muted" /><div className="h-4 w-96 max-w-full rounded bg-muted" /></div>
    <div className="grid gap-4 md:grid-cols-3">{Array.from({ length: 3 }, (_, index) => <div key={index} className="h-28 rounded-lg border bg-card" />)}</div>
    <div className="h-80 rounded-lg border bg-card" />
    <span className="sr-only">Loading…</span>
  </div>;
}
