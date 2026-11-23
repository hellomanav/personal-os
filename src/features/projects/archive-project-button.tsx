"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Archive, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { archiveProject } from "./actions";

export function ArchiveProjectButton({ projectId }: { projectId: string }) {
  const [pending, start] = useTransition(); const router = useRouter();
  return <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => start(async () => { await archiveProject(projectId); router.push("/projects"); })}>{pending ? <Loader2 className="size-3.5 animate-spin" /> : <Archive className="size-3.5" />}Archive</Button>;
}
