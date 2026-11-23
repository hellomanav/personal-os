import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return <section className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center">
    <span className="grid size-11 place-items-center rounded-lg bg-muted text-muted-foreground"><SearchX className="size-5" /></span>
    <h1 className="mt-4 text-xl font-semibold">This workspace item is unavailable</h1>
    <p className="mt-2 text-sm leading-6 text-muted-foreground">It may have been archived, moved, or removed.</p>
    <Button asChild className="mt-5" variant="outline"><Link href="/projects"><ArrowLeft className="size-4" />Back to projects</Link></Button>
  </section>;
}
