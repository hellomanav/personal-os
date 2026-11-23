import { ArchiveRestore } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ArchiveWorkspace } from "@/features/projects/archive-workspace";
import { getArchivedProjects } from "@/features/projects/queries";

export const dynamic = "force-dynamic";

export default async function ArchivePage() {
  const { archivedProjects, archivedTasks } = await getArchivedProjects();
  return <section className="space-y-6"><PageHeader eyebrow="Recovery" title="Archive" description="Review past work and restore it to the context it came from." icon={ArchiveRestore} />{!archivedProjects.length && !archivedTasks.length ? <EmptyState icon={ArchiveRestore} title="Your archive is empty" description="Archived projects and tasks remain recoverable here whenever you need them." /> : <ArchiveWorkspace projects={archivedProjects.map((project) => ({ id: project.id, name: project.name, description: project.description, archivedAt: project.archivedAt?.toISOString() ?? null }))} tasks={archivedTasks.map((task) => ({ id: task.id, title: task.title, projectId: task.projectId, projectName: task.projectName, archivedAt: task.archivedAt?.toISOString() ?? null }))} />}</section>;
}
