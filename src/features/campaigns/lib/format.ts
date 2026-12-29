import { resolveApiUrl } from "@/lib/axios";
import type { CampaignCaptionMode, CampaignCtaTiming } from "@/types/campaign";

export interface CampaignFeatureSummary {
  hasLogo: boolean;
  hasPoster: boolean;
  hasCta: boolean;
  ctaTiming: CampaignCtaTiming;
  captionMode: CampaignCaptionMode;
  hookMaxPercent: number | null;
  checklistCount: number;
}

export function formatCampaignDuration(
  minDurationSeconds: number,
  maxDurationSeconds: number,
): string {
  return `${minDurationSeconds}–${maxDurationSeconds} detik`;
}

export function getCampaignFeatureLabels(
  input: CampaignFeatureSummary,
): string[] {
  const labels: string[] = [];

  if (input.hasLogo) {
    labels.push("Logo");
  }
  if (input.hasPoster) {
    labels.push("Poster");
  }
  if (input.hasCta) {
    labels.push(
      input.ctaTiming === "full"
        ? "CTA sepanjang video"
        : "CTA 4 detik terakhir",
    );
  }
  if (input.captionMode === "template") {
    labels.push("Template caption");
  }
  if (input.hookMaxPercent !== null) {
    labels.push(`Batas hook ${input.hookMaxPercent}%`);
  }
  if (input.checklistCount > 0) {
    labels.push(`Checklist ${input.checklistCount} item`);
  }

  return labels;
}

/**
 * Resolves a campaign asset URL and adds a cache-busting version so a
 * replaced logo/poster refreshes immediately after an edit.
 */
export function getCampaignAssetUrl(
  path: string | null | undefined,
  updatedAt: string,
): string | undefined {
  const resolved = resolveApiUrl(path);

  if (!resolved) {
    return undefined;
  }

  return `${resolved}?v=${encodeURIComponent(updatedAt)}`;
}

export function fileSizeLimitLabel(maxMb: number): string {
  return `${maxMb} MB`;
}
