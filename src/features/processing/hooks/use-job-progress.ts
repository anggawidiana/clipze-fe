import { useQuery } from "@tanstack/react-query";
import { isApiErrorStatus } from "@/lib/api-error";
import { jobKeys } from "@/hooks/use-jobs-query";
import { jobsService } from "@/services/jobs-service";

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
      if (isApiErrorStatus(error, 404)) {
        return false;
      }
      return failureCount < 2;
    },
    refetchInterval: (query) => {
      if (query.state.status === "error") {
        return false;
      }

      const job = query.state.data;
      if (!job) {
        return 2000;
      }

      return job.status === "queued" || job.status === "running" ? 2000 : false;
    },
  });
}
