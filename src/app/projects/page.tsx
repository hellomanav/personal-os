import { FolderKanban, FolderPlus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ProjectDirectory } from "@/features/projects/project-directory";
import { ProjectForm } from "@/features/projects/project-form";
import { getProjectSummaries } from "@/features/projects/queries";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await getProjectSummaries();
  const visible = projects.filter((project) => !project.isSystemInbox);
  return <section className="space-y-6">
    <PageHeader eyebrow="Workspace" title="Projects" description="Track outcomes, understand risk, and move the right work forward." icon={FolderKanban} actions={<ProjectForm />} />
    {visible.length ? <ProjectDirectory projects={projects} /> : <EmptyState icon={FolderPlus} title="Create your first project" description="Projects collect the tasks, files, and decisions behind a meaningful outcome." action={<ProjectForm />} />}
  </section>;
}
