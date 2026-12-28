export type JobStatus = "queued" | "running" | "done" | "error";
export type JobInputType = "upload" | "url";
export type JobStage = "prepare" | "transcribe" | "analyze" | "render" | "done";

export type DurationPreset = "short" | "medium" | "long";
export type SpokenLanguage = "auto" | "id" | "en";
export type AspectRatio = "16:9" | "9:16" | "1:1";
export type FramingMode = "pad" | "smart";
export type ClipTemplate = "none" | "title_card";

export interface JobClip {
  id: string;
  order: number;
  title: string | null;
  reason: string | null;
  score: number;
  startSeconds: number;
  endSeconds: number;
  streamUrl: string;
  downloadUrl: string;
  caption: string | null;
  hashtags: string[];
  createdAt: string;
}

export interface JobSummary {
  id: string;
  inputType: JobInputType;
  sourceUrl: string | null;
  title: string | null;
  thumbnailUrl: string | null;
  status: JobStatus;
  stage: JobStage | null;
  progress: number;
  durationSeconds: number | null;
  language: string | null;
  aspectRatio: string | null;
  framingMode: FramingMode;
  clipTemplate: ClipTemplate;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
  clipCount: number;
}

export interface JobDetail extends Omit<JobSummary, "clipCount"> {
  engine: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  clips: JobClip[];
}

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  [key: string]: unknown;
}

export interface ApiEnvelope<T> {
  success: true;
  data: T;
  meta: ApiMeta | null;
}

export interface ApiErrorBody {
  code: string;
  message: string;
}

export interface ApiErrorEnvelope {
  success: false;
  error: ApiErrorBody;
}

export interface CreateJobInput {
  sourceType: "file" | "url";
  file?: File;
  sourceUrl?: string;
  durationPreset: DurationPreset;
  language: SpokenLanguage;
  aspectRatio: AspectRatio;
  framingMode: FramingMode;
  clipTemplate: ClipTemplate;
}

export interface DeleteJobResult {
  id: string;
}
