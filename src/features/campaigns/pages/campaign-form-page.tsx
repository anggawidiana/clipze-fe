import { useNavigate, useParams } from "react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import { AlertCircleIcon, ArrowLeft02Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { CampaignForm } from "@/features/campaigns/components/campaign-form";
import { useCampaignQuery } from "@/hooks/use-campaigns-query";
import { getApiErrorMessage, isApiErrorStatus } from "@/lib/api-error";

function CampaignFormMessage({
  title,
  message,
  onBack,
  onRetry,
}: {
  title: string;
  message: string;
  onBack: () => void;
  onRetry?: () => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4 rounded-2xl border border-border/60 bg-card p-8 text-center">
      <HugeiconsIcon
        icon={AlertCircleIcon}
        strokeWidth={2}
        className="size-6 text-destructive"
      />
      <div>
        <h1 className="font-heading text-lg font-semibold text-foreground">
          {title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onBack}
          className="gap-1.5 rounded-full"
        >
          <HugeiconsIcon
            icon={ArrowLeft02Icon}
            strokeWidth={2}
            className="size-3.5"
          />
          <span>Kembali ke Campaigns</span>
        </Button>
        {onRetry && (
          <Button
            type="button"
            size="sm"
            onClick={onRetry}
            className="rounded-full"
          >
            Coba Lagi
          </Button>
        )}
      </div>
    </div>
  );
}

export default function CampaignFormPage() {
  const params = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const id = params.id;
  const isEdit = Boolean(id);
  const campaignQuery = useCampaignQuery(id);

  const handleBack = () => navigate("/campaigns");

  if (!isEdit) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-2 sm:px-0">
        <CampaignForm />
      </div>
    );
  }

  if (campaignQuery.isLoading) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6 sm:px-0">
        <div className="flex justify-center rounded-2xl border border-border/60 bg-card py-16 text-sm text-muted-foreground">
          Memuat campaign...
        </div>
      </div>
    );
  }

  if (isApiErrorStatus(campaignQuery.error, 404)) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6 sm:px-0">
        <CampaignFormMessage
          title="Campaign tidak ditemukan"
          message="Campaign ini mungkin sudah dihapus."
          onBack={handleBack}
        />
      </div>
    );
  }

  if (campaignQuery.isError) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6 sm:px-0">
        <CampaignFormMessage
          title="Gagal memuat campaign"
          message={getApiErrorMessage(campaignQuery.error)}
          onBack={handleBack}
          onRetry={() => void campaignQuery.refetch()}
        />
      </div>
    );
  }

  if (!campaignQuery.data) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6 sm:px-0">
        <CampaignFormMessage
          title="Campaign tidak ditemukan"
          message="Campaign ini mungkin sudah dihapus."
          onBack={handleBack}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-2 sm:px-0">
      <CampaignForm key={campaignQuery.data.id} campaign={campaignQuery.data} />
    </div>
  );
}
