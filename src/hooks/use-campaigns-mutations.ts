import { useMutation, useQueryClient } from "@tanstack/react-query";
import { campaignKeys } from "@/hooks/use-campaigns-query";
import { isApiErrorStatus } from "@/lib/api-error";
import { campaignsService } from "@/services/campaigns-service";
import type {
  Campaign,
  CreateCampaignInput,
  UpdateCampaignInput,
} from "@/types/campaign";

export interface UpdateCampaignVariables {
  id: string;
  input: UpdateCampaignInput;
}

function storeCampaign(
  queryClient: ReturnType<typeof useQueryClient>,
  campaign: Campaign,
): void {
  queryClient.setQueryData(campaignKeys.detail(campaign.id), campaign);
  void queryClient.invalidateQueries({ queryKey: campaignKeys.list() });
}

export function useCreateCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateCampaignInput) =>
      campaignsService.createCampaign(input),
    onSuccess: (campaign) => {
      storeCampaign(queryClient, campaign);
    },
  });
}

export function useUpdateCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: UpdateCampaignVariables) =>
      campaignsService.updateCampaign(id, input),
    onSuccess: (campaign) => {
      storeCampaign(queryClient, campaign);
    },
  });
}

export function useDeleteCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      try {
        return await campaignsService.deleteCampaign(id);
      } catch (error) {
        // A 404 means the campaign is already gone, so the outcome is the same.
        if (isApiErrorStatus(error, 404)) {
          return id;
        }
        throw error;
      }
    },
    onSuccess: (id) => {
      queryClient.removeQueries({ queryKey: campaignKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: campaignKeys.list() });
    },
  });
}
