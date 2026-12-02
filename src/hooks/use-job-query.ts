import { useQuery } from "@tanstack/react-query";
import { isApiErrorStatus } from "@/lib/api-error";
import { jobKeys } from "@/hooks/use-jobs-query";
import { jobsService } from "@/services/jobs-service";

export function useJobQuery(jobId: string | null | undefined) {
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
  });
}
