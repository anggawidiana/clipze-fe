import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jobKeys } from "@/hooks/use-jobs-query";
import { isApiErrorStatus } from "@/lib/api-error";
import { jobsService } from "@/services/jobs-service";

export function useDeleteJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      try {
        return await jobsService.deleteJob(id);
      } catch (error) {
        // A 404 means the Job is already gone, so the outcome is the same.
        if (isApiErrorStatus(error, 404)) {
          return id;
        }
        throw error;
      }
    },
    onSuccess: (id) => {
      queryClient.removeQueries({ queryKey: jobKeys.detail(id) });
      // Also refreshes the Recent Projects strip on Home.
      void queryClient.invalidateQueries({ queryKey: jobKeys.list() });
    },
  });
}
