import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jobKeys } from "@/hooks/use-jobs-query";
import { jobsService } from "@/services/jobs-service";
import type { CreateJobInput } from "@/types/job";

export function useCreateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateJobInput) => jobsService.createJob(input),
    onSuccess: (job) => {
      queryClient.setQueryData(jobKeys.detail(job.id), job);
      void queryClient.invalidateQueries({ queryKey: jobKeys.all });
    },
  });
}
