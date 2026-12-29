export type CampaignCaptionMode = "ai" | "template";
export type CampaignCtaTiming = "end" | "full";

export interface Campaign {
  id: string;
  name: string;
  brief: string;
  minDurationSeconds: number;
  maxDurationSeconds: number;
  requiredHashtags: string[];
  captionMode: CampaignCaptionMode;
  captionTemplate: string | null;
  ctaText: string | null;
  ctaTiming: CampaignCtaTiming;
  logoUrl: string | null;
  posterUrl: string | null;
  hookMaxPercent: number | null;
  postingChecklist: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CampaignFormFile {
  file: File;
  previewUrl: string;
}

export interface CreateCampaignInput {
  name: string;
  brief: string;
  minDurationSeconds: number;
  maxDurationSeconds: number;
  requiredHashtags: string[];
  captionMode: CampaignCaptionMode;
  captionTemplate: string | null;
  ctaText: string | null;
  ctaTiming: CampaignCtaTiming;
  hookMaxPercent: number | null;
  postingChecklist: string[];
  logo?: File | null;
  poster?: File | null;
}

export interface UpdateCampaignInput {
  name?: string;
  brief?: string;
  minDurationSeconds?: number;
  maxDurationSeconds?: number;
  requiredHashtags?: string[];
  captionMode?: CampaignCaptionMode;
  captionTemplate?: string | null;
  ctaText?: string | null;
  ctaTiming?: CampaignCtaTiming;
  hookMaxPercent?: number | null;
  postingChecklist?: string[];
  logo?: File | null;
  poster?: File | null;
  removeLogo?: boolean;
  removePoster?: boolean;
}

export interface DeleteCampaignResult {
  id: string;
}
