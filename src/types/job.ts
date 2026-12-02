import type { ClipItem } from "@/features/project-detail/types";

export type JobStatus = "queued" | "running" | "done" | "error";

export type DurationPreset = "short" | "medium" | "long";
export type SpokenLanguage = "auto" | "id" | "en";
export type AspectRatio = "16:9" | "9:16" | "1:1";

export interface Job {
  id: string;
  title: string;
  status: JobStatus;
  progress: number;
  createdAt: string;
  sourceType: "file" | "url";
  sourceUrl?: string;
  previewUrl?: string;
  durationPreset: DurationPreset;
  language: SpokenLanguage;
  aspectRatio: AspectRatio;
  errorMessage?: string;
  clips: ClipItem[];
}

export interface CreateJobInput {
  title: string;
  sourceType: "file" | "url";
  file?: File;
  previewUrl?: string;
  url?: string;
  durationPreset: DurationPreset;
  language: SpokenLanguage;
  aspectRatio: AspectRatio;
}
