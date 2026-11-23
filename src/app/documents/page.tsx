import { FileText } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { DocumentInbox, type DocumentItem } from "@/features/projects/document-inbox";
import { getDocumentInbox } from "@/features/projects/queries";

export const dynamic = "force-dynamic";

export default async function DocumentsPage() {
  const tasks = await getDocumentInbox();
  const documents: DocumentItem[] = tasks.flatMap((task) => task.attachments.map((attachment) => ({ id: attachment.id, fileName: attachment.fileName, contentType: attachment.contentType, size: attachment.size, createdAt: attachment.createdAt.toISOString(), taskId: task.id, taskTitle: task.title, projectId: task.projectId, projectName: task.projectName })));
  return <section className="space-y-6"><PageHeader eyebrow="Knowledge & files" title="Documents" description="Find every attachment by file, task, or project without retracing your steps." icon={FileText} />{documents.length ? <DocumentInbox documents={documents} /> : <EmptyState icon={FileText} title="Your document workspace is empty" description="Attach a PDF, image, spreadsheet, or note to any task. It will appear here with its project context." />}</section>;
}
