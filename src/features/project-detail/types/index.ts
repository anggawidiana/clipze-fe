export interface ClipItem {
  id: string;
  title: string;
  score: number;
  startFormatted: string; // e.g. "11:42"
  endFormatted: string;   // e.g. "12:18"
  durationFormatted: string; // e.g. "00:36 duration"
  currentTimeFormatted?: string; // e.g. "00:00"
  totalTimeFormatted?: string;   // e.g. "00:36"
  reason: string;
  thumbnailUrl?: string;
  videoUrl?: string;
}

export interface ProjectDetailProps {
  projectId?: string;
  clips?: ClipItem[];
  onBackToProjects?: () => void;
  onDownloadAll?: () => void;
  onDownloadClip?: (clipId: string) => void;
}
