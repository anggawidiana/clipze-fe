export type ProcessingStatus = "queued" | "running" | "error";

export interface ProcessingCardProps {
  status: ProcessingStatus;
  progress?: number;
  jobId?: string;
  videoTitle?: string;
  errorMessage?: string;
  onRetry?: () => void;
  onBackToHome?: () => void;
  className?: string;
}
