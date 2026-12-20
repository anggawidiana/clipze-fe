export type ClipAspectRatio = "16:9" | "9:16" | "1:1";

export interface ClipItem {
  id: string;
  order: number;
  title: string;
  score: number;
  aspectRatio?: ClipAspectRatio;
  startFormatted: string; // e.g. "11:42"
  endFormatted: string; // e.g. "12:18"
  durationFormatted: string; // e.g. "36 detik"
  currentTimeFormatted?: string; // e.g. "00:00"
  totalTimeFormatted?: string; // e.g. "00:36"
  reason: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  downloadUrl?: string;
}

export interface ProjectDetailProps {
  projectId?: string;
  clips?: ClipItem[];
  onBackToProjects?: () => void;
  onDownloadAll?: () => void;
  onDownloadClip?: (clipId: string) => void;
}
