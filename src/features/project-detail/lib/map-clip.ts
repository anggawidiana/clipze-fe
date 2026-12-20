import { resolveApiUrl } from "@/lib/axios";
import { formatClock } from "@/lib/time";
import type {
  ClipAspectRatio,
  ClipItem,
} from "@/features/project-detail/types";
import type { JobClip, JobDetail } from "@/types/job";

function resolveAspectRatio(value: string | null): ClipAspectRatio {
  if (value === "16:9" || value === "9:16" || value === "1:1") {
    return value;
  }

  return "9:16";
}

export function mapClipToItem(
  job: JobDetail,
  clip: JobClip,
): ClipItem {
  const durationSeconds = Math.max(
    0,
    Math.round(clip.endSeconds - clip.startSeconds),
  );
  const startFormatted = formatClock(clip.startSeconds);
  const durationFormatted = formatClock(durationSeconds);

  return {
    id: clip.id,
    order: clip.order,
    title: clip.title?.trim() || `Klip ${clip.order}`,
    score: clip.score,
    aspectRatio: resolveAspectRatio(job.aspectRatio),
    startFormatted,
    endFormatted: formatClock(clip.endSeconds),
    durationFormatted: `${durationSeconds} detik`,
    currentTimeFormatted: "00:00",
    totalTimeFormatted: durationFormatted,
    reason: clip.reason?.trim() || "Tidak ada alasan kurasi yang tersedia.",
    thumbnailUrl: resolveApiUrl(job.thumbnailUrl),
    videoUrl: resolveApiUrl(clip.streamUrl),
    downloadUrl: resolveApiUrl(clip.downloadUrl),
  };
}

export function mapClipsToItems(job: JobDetail): ClipItem[] {
  return [...job.clips]
    .sort((left, right) => left.order - right.order)
    .map((clip) => mapClipToItem(job, clip));
}
