import { useQuery } from "@tanstack/react-query";
import { isApiErrorStatus } from "@/lib/api-error";
import { campaignsService } from "@/services/campaigns-service";

export const campaignKeys = {
  all: ["campaigns"] as const,
  list: () => [...campaignKeys.all, "list"] as const,
  detail: (id: string) => [...campaignKeys.all, "detail", id] as const,
};

export function useCampaignsQuery() {
  return useQuery({
    queryKey: campaignKeys.list(),
    queryFn: () => campaignsService.getCampaigns(),
    staleTime: 30 * 1000,
  });
}

export function useCampaignQuery(id: string | null | undefined) {
  return useQuery({
    queryKey: campaignKeys.detail(id ?? ""),
    queryFn: () => {
      if (!id) {
        throw new Error("ID campaign tidak tersedia.");
      }
      return campaignsService.getCampaignById(id);
    },
    enabled: Boolean(id),
    staleTime: 30 * 1000,
    retry: (failureCount, error) => {
      if (isApiErrorStatus(error, 404)) {
        return false;
      }
      return failureCount < 2;
    },
  });
}
