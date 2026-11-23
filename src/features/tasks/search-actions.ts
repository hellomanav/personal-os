"use server";

import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { projects, taskAttachments, tasks } from "@/db/schema";
import { withAttachmentCounts } from "@/features/projects/queries";

export type WorkspaceSearchResult = {
  id: string;
  type: "task" | "project" | "document";
  label: string;
  description: string;
  href: string;
  meta?: string;
};

export async function searchWorkspace(term: string): Promise<WorkspaceSearchResult[]> {
  const query = z.string().trim().min(1).max(100).parse(term).toLowerCase();
  const [projectRows, joinedTasks, attachmentRows] = await Promise.all([
    db.select().from(projects).where(isNull(projects.archivedAt)),
    db.select({ task: tasks, projectName: projects.name }).from(tasks).innerJoin(projects, eq(tasks.projectId, projects.id)).where(and(isNull(tasks.archivedAt), isNull(projects.archivedAt))),
    db.select({ attachment: taskAttachments, taskTitle: tasks.title, projectId: tasks.projectId }).from(taskAttachments).innerJoin(tasks, eq(taskAttachments.taskId, tasks.id)).where(isNull(tasks.archivedAt)),
  ]);
  const taskRows = await withAttachmentCounts(joinedTasks.map((row) => row.task));
  const projectNames = new Map(projectRows.map((project) => [project.id, project.name]));
  const taskResults: WorkspaceSearchResult[] = taskRows.filter((task) => [task.title, task.description ?? "", projectNames.get(task.projectId) ?? "", ...task.tags.map((tag) => tag.name)].some((value) => value.toLowerCase().includes(query))).slice(0, 8).map((task) => ({
    id: task.id, type: "task", label: task.title, description: projectNames.get(task.projectId) ?? "Task", href: `/projects/${task.projectId}?task=${task.id}`, meta: task.status.replace("_", " "),
  }));
  const projectResults: WorkspaceSearchResult[] = projectRows.filter((project) => [project.name, project.description ?? "", project.status].some((value) => value.toLowerCase().includes(query))).slice(0, 6).map((project) => ({
    id: project.id, type: "project", label: project.name, description: project.description || "Project workspace", href: `/projects/${project.id}`, meta: project.status.replace("_", " "),
  }));
  const documentResults: WorkspaceSearchResult[] = attachmentRows.filter(({ attachment, taskTitle, projectId }) => [attachment.fileName, attachment.contentType, taskTitle, projectNames.get(projectId) ?? ""].some((value) => value.toLowerCase().includes(query))).slice(0, 6).map(({ attachment, taskTitle, projectId }) => ({
    id: attachment.id, type: "document", label: attachment.fileName, description: `${taskTitle} · ${projectNames.get(projectId) ?? "Project"}`, href: `/api/attachments/${attachment.id}/download`, meta: attachment.contentType.split("/").at(-1)?.toUpperCase(),
  }));
  return [...projectResults, ...taskResults, ...documentResults];
}
