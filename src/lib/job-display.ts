interface JobIdentity {
  id: string;
  title: string | null;
  sourceUrl?: string | null;
}

function sourceHostname(sourceUrl: string): string | null {
  try {
    return new URL(sourceUrl).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export function getJobDisplayTitle(job: JobIdentity): string {
  if (job.title?.trim()) {
    return job.title.trim();
  }

  if (job.sourceUrl) {
    return sourceHostname(job.sourceUrl) ?? "Video Publik";
  }

  return `Proyek ${job.id}`;
}
