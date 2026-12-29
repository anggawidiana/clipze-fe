import { resolveApiUrl } from "@/lib/axios";
import { getJobDisplayTitle } from "@/lib/job-display";
import type { ProjectItem } from "@/features/projects/types";
import type { JobSummary } from "@/types/job";

export function mapJobToProjectItem(job: JobSummary): ProjectItem {
  return {
    id: job.id,
    title: getJobDisplayTitle(job),
    campaignName: job.campaignName,
    clipCount: job.clipCount,
    createdAt: job.createdAt,
    status: job.status,
    progress: job.progress,
    thumbnailUrl: resolveApiUrl(job.thumbnailUrl),
  };
}
