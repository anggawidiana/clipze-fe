import { useMutation } from "@tanstack/react-query";
import { jobsService } from "@/services/jobs-service";

interface DownloadClipInput {
  downloadUrl: string;
  fallbackFileName: string;
}

export function useDownloadClip() {
  return useMutation({
    mutationFn: ({ downloadUrl, fallbackFileName }: DownloadClipInput) =>
      jobsService.downloadClip(downloadUrl, fallbackFileName),
  });
}

export function useDownloadAllClips() {
  return useMutation({
    mutationFn: (jobId: string) => jobsService.downloadAllClips(jobId),
  });
}
