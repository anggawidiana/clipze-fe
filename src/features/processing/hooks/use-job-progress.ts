import { useQuery } from "@tanstack/react-query";
import { isApiErrorStatus } from "@/lib/api-error";
import { jobKeys } from "@/hooks/use-jobs-query";
import { jobsService } from "@/services/jobs-service";

const POLL_INTERVAL_MS = 2000;

function isTerminalPollingError(error: unknown): boolean {
  return isApiErrorStatus(error, 404);
}

export function useJobProgress(jobId: string | null) {
  return useQuery({
    queryKey: jobKeys.detail(jobId ?? ""),
    queryFn: () => {
      if (!jobId) {
        throw new Error("ID Job tidak tersedia.");
      }
      return jobsService.getJobById(jobId);
    },
    enabled: Boolean(jobId),
    staleTime: 0,
    retry: (failureCount, error) => {
      if (isTerminalPollingError(error)) {
        return false;
      }
      return failureCount < 2;
    },
    refetchInterval: (query) => {
      if (isTerminalPollingError(query.state.error)) {
        return false;
      }

      const job = query.state.data;
      if (!job) {
        return POLL_INTERVAL_MS;
      }

      return job.status === "queued" || job.status === "running"
        ? POLL_INTERVAL_MS
        : false;
    },
  });
}
