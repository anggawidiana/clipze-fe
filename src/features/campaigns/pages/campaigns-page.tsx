import { useNavigate } from "react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  Edit02Icon,
  Megaphone01Icon,
  PlusSignIcon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DeleteCampaignButton } from "@/features/campaigns/components/delete-campaign-button";
import {
  formatCampaignDuration,
  getCampaignAssetUrl,
  getCampaignFeatureLabels,
} from "@/features/campaigns/lib/format";
import { useCampaignsQuery } from "@/hooks/use-campaigns-query";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Campaign } from "@/types/campaign";

function CampaignCardSkeleton() {
  return (
    <Card className="gap-4">
      <Skeleton className="h-32 w-full rounded-none" />
      <CardContent className="flex flex-col gap-3">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-4 w-full" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-16 rounded-full" />
          <Skeleton className="h-8 w-16 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}

function CampaignCard({ campaign }: { campaign: Campaign }) {
  const navigate = useNavigate();
  const logoUrl = getCampaignAssetUrl(campaign.logoUrl, campaign.updatedAt);
  const posterUrl = getCampaignAssetUrl(campaign.posterUrl, campaign.updatedAt);
  const featureLabels = getCampaignFeatureLabels({
    hasLogo: Boolean(campaign.logoUrl),
    hasPoster: Boolean(campaign.posterUrl),
    hasCta: Boolean(campaign.ctaText),
    ctaTiming: campaign.ctaTiming,
    captionMode: campaign.captionMode,
    hookMaxPercent: campaign.hookMaxPercent,
    checklistCount: campaign.postingChecklist.length,
  });

  return (
    <Card className="gap-4 overflow-hidden">
      {(logoUrl || posterUrl) && (
        <div className="flex items-center gap-3 border-b border-border/60 bg-muted/40 px-5 py-4">
          {logoUrl && (
            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-background/70 p-2 ring-1 ring-border/60">
              <img
                src={logoUrl}
                alt={`Logo ${campaign.name}`}
                loading="lazy"
                className="max-h-full max-w-full object-contain"
              />
            </div>
          )}
          {posterUrl && (
            <div className="h-16 min-w-0 flex-1 overflow-hidden rounded-xl bg-background/70 ring-1 ring-border/60">
              <img
                src={posterUrl}
                alt={`Poster ${campaign.name}`}
                loading="lazy"
                className="size-full object-cover"
              />
            </div>
          )}
        </div>
      )}

      <CardHeader className="gap-1.5">
        <CardTitle className="text-base font-semibold break-words">
          {campaign.name}
        </CardTitle>
        <p className="text-xs font-medium text-muted-foreground">
          {formatCampaignDuration(
            campaign.minDurationSeconds,
            campaign.maxDurationSeconds,
          )}{" "}
          (ketat)
        </p>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3">
        <p className="line-clamp-3 text-xs leading-relaxed whitespace-pre-line text-muted-foreground">
          {campaign.brief}
        </p>

        {campaign.requiredHashtags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {campaign.requiredHashtags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-input/40 px-2 py-0.5 text-[11px] text-foreground/80"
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

        <div className="mt-auto flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => navigate(`/campaigns/${campaign.id}/edit`)}
            aria-label={`Edit campaign ${campaign.name}`}
            className="h-8 gap-1.5 rounded-full px-3 text-xs"
          >
            <HugeiconsIcon
              icon={Edit02Icon}
              strokeWidth={2}
              className="size-3.5"
            />
            <span>Edit</span>
          </Button>
          <DeleteCampaignButton
            campaignId={campaign.id}
            campaignName={campaign.name}
          />
        </div>
      </CardContent>
    </Card>
  );
}

export default function CampaignsPage() {
  const navigate = useNavigate();
  const { data: campaigns = [], isLoading, isError, error, refetch } =
    useCampaignsQuery();

  return (
    <div className="flex flex-col gap-6 px-4 sm:gap-8 sm:px-0">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Campaigns
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Simpan brief dan aturan campaign sekali, lalu pakai ulang untuk
            setiap video.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => navigate("/campaigns/new")}
          className="h-10 gap-1.5 self-start rounded-full px-4 text-sm font-semibold sm:self-auto"
        >
          <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} className="size-4" />
          <span>Campaign baru</span>
        </Button>
      </div>

      {isError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-12 text-center">
          <HugeiconsIcon
            icon={AlertCircleIcon}
            strokeWidth={2}
            className="size-5 text-destructive"
          />
          <div>
            <p className="text-sm font-medium text-foreground">
              Gagal memuat campaign
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {getApiErrorMessage(error)}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="gap-1.5 rounded-full"
          >
            <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} className="size-3.5" />
            <span>Coba Lagi</span>
          </Button>
        </div>
      ) : isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <CampaignCardSkeleton />
          <CampaignCardSkeleton />
          <CampaignCardSkeleton />
        </div>
      ) : campaigns.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border px-4 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            <HugeiconsIcon
              icon={Megaphone01Icon}
              strokeWidth={1.8}
              className="size-5 text-muted-foreground"
            />
          </div>
          <div className="max-w-md">
            <p className="text-sm font-medium text-foreground">
              Belum ada campaign
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Buat campaign untuk menyimpan brief, logo, CTA, dan aturan lain
              agar klip berikutnya otomatis mengikutinya.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => navigate("/campaigns/new")}
            className="gap-1.5 rounded-full"
          >
            <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} className="size-3.5" />
            <span>Buat campaign</span>
          </Button>
        </div>
      )}
    </div>
  );
}
