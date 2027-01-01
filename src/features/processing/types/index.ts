export type ProcessingStatus = "queued" | "running" | "done" | "error";

export interface ProcessingCardProps {
  status: ProcessingStatus;
  progress?: number;
  jobId?: string;
  videoTitle?: string;
  thumbnailUrl?: string;
  errorMessage?: string;
  onRetry?: () => void;
  onBackToHome?: () => void;
  className?: string;
}
