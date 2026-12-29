import type {
  Campaign,
  CreateCampaignInput,
  UpdateCampaignInput,
} from "@/types/campaign";
import { parseHashtags } from "./parse-hashtags";
import {
  splitChecklistInput,
  type CampaignFormValues,
} from "../schemas/campaign-form-schema";

export const DEFAULT_HOOK_MAX_PERCENT = 20;

export function getCampaignFormDefaults(
  campaign?: Campaign,
): CampaignFormValues {
  if (!campaign) {
    return {
      name: "",
      brief: "",
      minDurationSeconds: "15",
      maxDurationSeconds: "60",
      hashtagsInput: "",
      captionMode: "ai",
      captionTemplate: "",
      ctaText: "",
      ctaTiming: "end",
      hookLimitEnabled: false,
      hookMaxPercent: String(DEFAULT_HOOK_MAX_PERCENT),
      checklistInput: "",
    };
  }

  return {
    name: campaign.name,
    brief: campaign.brief,
    minDurationSeconds: String(campaign.minDurationSeconds),
    maxDurationSeconds: String(campaign.maxDurationSeconds),
    hashtagsInput: campaign.requiredHashtags.join(" "),
    captionMode: campaign.captionMode,
    captionTemplate: campaign.captionTemplate ?? "",
    ctaText: campaign.ctaText ?? "",
    ctaTiming: campaign.ctaTiming,
    hookLimitEnabled: campaign.hookMaxPercent !== null,
    hookMaxPercent: String(
      campaign.hookMaxPercent ?? DEFAULT_HOOK_MAX_PERCENT,
    ),
    checklistInput: campaign.postingChecklist.join("\n"),
  };
}

export type CampaignFormFields = Omit<
  CreateCampaignInput,
  "logo" | "poster"
>;

export function campaignFormValuesToFields(
  values: CampaignFormValues,
): CampaignFormFields {
  const ctaText = values.ctaText.trim() || null;
  const { tags } = parseHashtags(values.hashtagsInput);

  return {
    name: values.name.trim(),
    brief: values.brief.trim(),
    minDurationSeconds: Number(values.minDurationSeconds.trim()),
    maxDurationSeconds: Number(values.maxDurationSeconds.trim()),
    requiredHashtags: tags,
    captionMode: values.captionMode,
    captionTemplate:
      values.captionMode === "template"
        ? values.captionTemplate.trim()
        : null,
    ctaText,
    ctaTiming: ctaText ? values.ctaTiming : "end",
    hookMaxPercent: values.hookLimitEnabled
      ? Number(values.hookMaxPercent.trim())
      : null,
    postingChecklist: splitChecklistInput(values.checklistInput),
  };
}

export function buildCampaignPatch(
  campaign: Campaign,
  values: CampaignFormValues,
): UpdateCampaignInput {
  const next = campaignFormValuesToFields(values);
  const patch: UpdateCampaignInput = {};

  if (next.name !== campaign.name) {
    patch.name = next.name;
  }
  if (next.brief !== campaign.brief) {
    patch.brief = next.brief;
  }
  if (next.minDurationSeconds !== campaign.minDurationSeconds) {
    patch.minDurationSeconds = next.minDurationSeconds;
  }
  if (next.maxDurationSeconds !== campaign.maxDurationSeconds) {
    patch.maxDurationSeconds = next.maxDurationSeconds;
  }
  if (
    JSON.stringify(next.requiredHashtags) !==
    JSON.stringify(campaign.requiredHashtags)
  ) {
    patch.requiredHashtags = next.requiredHashtags;
  }
  if (next.captionMode !== campaign.captionMode) {
    patch.captionMode = next.captionMode;
  }
  if ((next.captionTemplate ?? null) !== (campaign.captionTemplate ?? null)) {
    patch.captionTemplate = next.captionTemplate;
  }
  if ((next.ctaText ?? null) !== (campaign.ctaText ?? null)) {
    patch.ctaText = next.ctaText;
  }
  if (next.ctaTiming !== campaign.ctaTiming) {
    patch.ctaTiming = next.ctaTiming;
  }
  if ((next.hookMaxPercent ?? null) !== (campaign.hookMaxPercent ?? null)) {
    patch.hookMaxPercent = next.hookMaxPercent;
  }
  if (
    JSON.stringify(next.postingChecklist) !==
    JSON.stringify(campaign.postingChecklist)
  ) {
    patch.postingChecklist = next.postingChecklist;
  }

  return patch;
}
