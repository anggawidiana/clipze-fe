import { useQuery } from "@tanstack/react-query";
import { jobsService } from "@/services/jobs-service";

export const jobKeys = {
  all: ["jobs"] as const,
  list: () => [...jobKeys.all, "list"] as const,
  detail: (id: string) => [...jobKeys.all, "detail", id] as const,
};

export function useJobsQuery() {
  return useQuery({
    queryKey: jobKeys.list(),
    queryFn: () => jobsService.getJobs(),
    staleTime: 30 * 1000,
  });
}
