export type ProjectStatus = "queued" | "running" | "done" | "error";

export interface ProjectItem {
  id: string;
  title: string;
  clipCount: number;
  createdAt: string;
  status: ProjectStatus;
  progress?: number;
  thumbnailUrl?: string;
}
