import { apiClient } from "@/lib/axios";
import type {
  ApiEnvelope,
} from "@/types/job";
import type {
  Campaign,
  CreateCampaignInput,
  DeleteCampaignResult,
  UpdateCampaignInput,
} from "@/types/campaign";

const CAMPAIGNS_PATH = "/campaigns";

function appendListFields(
  formData: FormData,
  input: CreateCampaignInput | UpdateCampaignInput,
): void {
  if (input.requiredHashtags !== undefined) {
    formData.append("requiredHashtags", JSON.stringify(input.requiredHashtags));
  }

  if (input.postingChecklist !== undefined) {
    formData.append("postingChecklist", JSON.stringify(input.postingChecklist));
  }
}

function buildCreateFormData(input: CreateCampaignInput): FormData {
  const formData = new FormData();

  formData.append("name", input.name);
  formData.append("brief", input.brief);
  formData.append("minDurationSeconds", String(input.minDurationSeconds));
  formData.append("maxDurationSeconds", String(input.maxDurationSeconds));
  appendListFields(formData, input);
  formData.append("captionMode", input.captionMode);
  if (input.captionTemplate !== null) {
    formData.append("captionTemplate", input.captionTemplate);
  }
  if (input.ctaText !== null) {
    formData.append("ctaText", input.ctaText);
  }
  formData.append("ctaTiming", input.ctaTiming);
  if (input.hookMaxPercent !== null) {
    formData.append("hookMaxPercent", String(input.hookMaxPercent));
  }
  if (input.logo) {
    formData.append("logo", input.logo);
  }
  if (input.poster) {
    formData.append("poster", input.poster);
  }

  return formData;
}

function buildUpdateFormData(input: UpdateCampaignInput): FormData {
  const formData = new FormData();

  if (input.name !== undefined) {
    formData.append("name", input.name);
  }
  if (input.brief !== undefined) {
    formData.append("brief", input.brief);
  }
  if (input.minDurationSeconds !== undefined) {
    formData.append("minDurationSeconds", String(input.minDurationSeconds));
  }
  if (input.maxDurationSeconds !== undefined) {
    formData.append("maxDurationSeconds", String(input.maxDurationSeconds));
  }
  appendListFields(formData, input);
  if (input.captionMode !== undefined) {
    formData.append("captionMode", input.captionMode);
  }
  if (input.captionTemplate !== undefined) {
    formData.append("captionTemplate", input.captionTemplate ?? "");
  }
  if (input.ctaText !== undefined) {
    formData.append("ctaText", input.ctaText ?? "");
  }
  if (input.ctaTiming !== undefined) {
    formData.append("ctaTiming", input.ctaTiming);
  }
  if (input.hookMaxPercent !== undefined) {
    formData.append(
      "hookMaxPercent",
      input.hookMaxPercent === null ? "" : String(input.hookMaxPercent),
    );
  }
  if (input.logo) {
    formData.append("logo", input.logo);
  }
  if (input.poster) {
    formData.append("poster", input.poster);
  }
  if (input.removeLogo) {
    formData.append("removeLogo", "true");
  }
  if (input.removePoster) {
    formData.append("removePoster", "true");
  }

  return formData;
}

export const campaignsService = {
  async getCampaigns(): Promise<Campaign[]> {
    const { data } = await apiClient.get<ApiEnvelope<Campaign[]>>(
      CAMPAIGNS_PATH,
    );

    return data.data;
  },

  async getCampaignById(id: string): Promise<Campaign> {
    const { data } = await apiClient.get<ApiEnvelope<Campaign>>(
      `${CAMPAIGNS_PATH}/${encodeURIComponent(id)}`,
    );

    return data.data;
  },

  async createCampaign(input: CreateCampaignInput): Promise<Campaign> {
    const { data } = await apiClient.post<ApiEnvelope<Campaign>>(
      CAMPAIGNS_PATH,
      buildCreateFormData(input),
    );

    return data.data;
  },

  async updateCampaign(
    id: string,
    input: UpdateCampaignInput,
  ): Promise<Campaign> {
    const { data } = await apiClient.patch<ApiEnvelope<Campaign>>(
      `${CAMPAIGNS_PATH}/${encodeURIComponent(id)}`,
      buildUpdateFormData(input),
    );

    return data.data;
  },

  async deleteCampaign(id: string): Promise<string> {
    const { data } = await apiClient.delete<ApiEnvelope<DeleteCampaignResult>>(
      `${CAMPAIGNS_PATH}/${encodeURIComponent(id)}`,
    );

    return data.data.id;
  },
};
