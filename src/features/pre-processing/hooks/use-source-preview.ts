import { useQuery } from "@tanstack/react-query";
import { jobsService } from "@/services/jobs-service";

export function useSourcePreview(sourceUrl?: string) {
  return useQuery({
    queryKey: ["jobs", "source-preview", sourceUrl],
    queryFn: () => jobsService.getSourcePreview(sourceUrl ?? ""),
    enabled: Boolean(sourceUrl),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
