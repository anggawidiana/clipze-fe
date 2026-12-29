import { HugeiconsIcon } from "@hugeicons/react";
import {
  Copy01Icon,
  Megaphone01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  formatCampaignDuration,
  getCampaignFeatureLabels,
} from "@/features/campaigns/lib/format";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import type { JobCampaign } from "@/types/job";

interface CampaignSummaryCardProps {
  campaign: JobCampaign;
}

export function CampaignSummaryCard({ campaign }: CampaignSummaryCardProps) {
  const { copy, copied, error } = useCopyToClipboard();
  const featureLabels = getCampaignFeatureLabels({
    hasLogo: campaign.hasLogo,
    hasPoster: campaign.hasPoster,
    hasCta: Boolean(campaign.ctaText),
    ctaTiming: campaign.ctaTiming,
    captionMode: campaign.captionMode,
    hookMaxPercent: campaign.hookMaxPercent,
    checklistCount: campaign.postingChecklist.length,
  });
  const checklistText = campaign.postingChecklist
    .map((item) => `- ${item}`)
    .join("\n");

  return (
    <Card className="gap-4 rounded-2xl">
      <div className="flex flex-col gap-1.5 px-4 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
            <HugeiconsIcon
              icon={Megaphone01Icon}
              strokeWidth={2}
              className="size-3.5"
            />
            <span>Campaign</span>
          </span>
          <h2 className="min-w-0 text-sm font-semibold break-words text-foreground">
            {campaign.name}
          </h2>
        </div>
        {campaign.id === null && (
          <p className="text-[11px] text-muted-foreground">
            Campaign asal sudah dihapus; pengaturan ini tersimpan di proyek.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2.5 px-4 sm:px-5">
        <p className="text-xs font-medium text-foreground">
          Durasi klip:{" "}
          {formatCampaignDuration(
            campaign.minDurationSeconds,
            campaign.maxDurationSeconds,
          )}{" "}
          (ketat)
        </p>

        {campaign.requiredHashtags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-muted-foreground">
              Hashtag wajib:
            </span>
            {campaign.requiredHashtags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border/60 bg-input/30 px-2 py-0.5 text-[11px] text-foreground/80"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {featureLabels.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {featureLabels.map((label) => (
              <span
                key={label}
                className="rounded-full border border-border/60 px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
              >
                {label}
              </span>
            ))}
          </div>
        )}

        {campaign.postingChecklist.length > 0 && (
          <div className="flex flex-col gap-2 rounded-xl border border-border/60 bg-input/20 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Checklist posting
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void copy(checklistText)}
                aria-label={
                  copied
                    ? "Checklist posting tersalin"
                    : "Salin checklist posting"
                }
                className="h-7 gap-1.5 rounded-full px-3 text-xs font-medium"
              >
                <HugeiconsIcon
                  icon={copied ? Tick02Icon : Copy01Icon}
                  strokeWidth={2}
                  className="size-3.5"
                />
                <span>{copied ? "Tersalin" : "Salin checklist"}</span>
              </Button>
            </div>
            <ul className="flex flex-col gap-1.5">
              {campaign.postingChecklist.map((item, index) => (
                <li
                  key={`${index}-${item}`}
                  className="flex items-start gap-2 text-xs leading-relaxed text-foreground/90"
                >
                  <HugeiconsIcon
                    icon={Tick02Icon}
                    strokeWidth={2}
                    className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                  />
                  <span className="break-words">{item}</span>
                </li>
              ))}
            </ul>
            {error && (
              <p role="alert" className="text-xs text-destructive">
                Gagal menyalin. Salin manual.
              </p>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
