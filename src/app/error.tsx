"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center" role="alert">
    <span className="grid size-11 place-items-center rounded-lg bg-destructive/10 text-destructive"><AlertTriangle className="size-5" /></span>
    <h1 className="mt-4 text-xl font-semibold">This view could not load</h1>
    <p className="mt-2 text-sm leading-6 text-muted-foreground">Your data is safe. Try loading the workspace again.</p>
    <Button className="mt-5" onClick={reset}><RotateCcw className="size-4" />Try again</Button>
  </section>;
}
