import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { DeleteProjectButton } from "@/components/delete-project-button";
import { Button } from "@/components/ui/button";
import { CampaignSummaryCard } from "@/features/project-detail/components/campaign-summary-card";
import { ClipCard } from "@/features/project-detail/components/clip-card";
import { ProjectDetailHeader } from "@/features/project-detail/components/project-detail-header";
import {
  useDownloadAllClips,
  useDownloadClip,
} from "@/features/project-detail/hooks/use-clip-downloads";
import { getAllCaptionsText } from "@/features/project-detail/lib/format-caption";
import { mapClipsToItems } from "@/features/project-detail/lib/map-clip";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useJobQuery } from "@/hooks/use-job-query";
import { getApiErrorMessage, isApiErrorStatus } from "@/lib/api-error";
import { getJobDisplayTitle } from "@/lib/job-display";

export default function ProjectDetailPage() {
  const navigate = useNavigate();
  const params = useParams<{ id?: string }>();
  const jobId = params.id;
  const jobQuery = useJobQuery(jobId);
  const job = jobQuery.data;

  const downloadClip = useDownloadClip();
  const downloadAll = useDownloadAllClips();
  const {
    copy: copyToClipboard,
    copied: isCopiedAllCaptions,
  } = useCopyToClipboard();
  const [activeClipId, setActiveClipId] = useState<string | null>(null);
  const clips = job ? mapClipsToItems(job) : [];
  const allCaptionsText = getAllCaptionsText(clips);

  const handleClipPlaybackStart = useCallback((clipId: string) => {
    setActiveClipId(clipId);
  }, []);

  const handleClipPlaybackEnd = useCallback((clipId: string) => {
    setActiveClipId((currentClipId) =>
      currentClipId === clipId ? null : currentClipId,
    );
  }, []);

  useEffect(() => {
    if (job?.status === "queued" || job?.status === "running") {
      navigate(`/processing#${job.id}`, { replace: true });
    }
  }, [job?.id, job?.status, navigate]);

  function handleBackToProjects() {
    navigate("/projects");
  }

  function handleRetry() {
    navigate("/");
  }

  function handleDownloadAll() {
    if (job) {
      downloadAll.mutate(job.id);
    }
  }

  function handleDownloadClip(clipId: string) {
    const clip = clips.find((item) => item.id === clipId);

    if (!clip?.downloadUrl) {
      return;
    }

    downloadClip.mutate({
      downloadUrl: clip.downloadUrl,
      fallbackFileName: `clip-${String(clip.order).padStart(2, "0")}.mp4`,
    });
  }

  function handleCopyAllCaptions() {
    if (allCaptionsText) {
      void copyToClipboard(allCaptionsText);
    }
  }

  const downloadError = downloadClip.error ?? downloadAll.error;

  if (!jobId) {
    return (
      <ProjectDetailMessage
        title="Proyek tidak ditemukan"
        message="ID proyek tidak tersedia pada alamat halaman."
        onBackToProjects={handleBackToProjects}
      />
    );
  }

  if (jobQuery.isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background text-sm text-muted-foreground">
        Memuat klip video...
      </div>
    );
  }

  if (isApiErrorStatus(jobQuery.error, 404)) {
    return (
      <ProjectDetailMessage
        title="Proyek tidak ditemukan"
        message="Proyek ini mungkin sudah dihapus."
        onBackToProjects={handleBackToProjects}
      />
    );
  }

  if (jobQuery.isError) {
    return (
      <ProjectDetailMessage
        title="Gagal memuat proyek"
        message={getApiErrorMessage(jobQuery.error)}
        onBackToProjects={handleBackToProjects}
        onRetry={() => void jobQuery.refetch()}
      />
    );
  }

  if (job?.status === "error") {
    return (
      <ProjectDetailMessage
        title="Gagal memproses video"
        message={
          job.errorMessage ??
          "Terjadi kendala saat memproses video Anda. Silakan coba lagi."
        }
        onBackToProjects={handleBackToProjects}
        onRetry={handleRetry}
      />
    );
  }

  if (job?.status === "queued" || job?.status === "running") {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background text-sm text-muted-foreground">
        Mengarahkan ke halaman pemrosesan...
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-background py-8 text-foreground sm:py-12">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 sm:gap-8 sm:px-6 lg:px-8">
        <ProjectDetailHeader
          clipCount={clips.length}
          onBackToProjects={handleBackToProjects}
          onDownloadAll={handleDownloadAll}
          isDownloadingAll={downloadAll.isPending}
          canCopyAllCaptions={allCaptionsText.length > 0}
          isCopiedAllCaptions={isCopiedAllCaptions}
          onCopyAllCaptions={handleCopyAllCaptions}
          deleteAction={
            job ? (
              <DeleteProjectButton
                variant="labeled"
                jobId={job.id}
                projectTitle={getJobDisplayTitle(job)}
                onDeleted={() => navigate("/projects")}
              />
            ) : undefined
          }
        />

        {job && (
          <p className="-mt-2 text-sm text-muted-foreground">
            {getJobDisplayTitle(job)}
          </p>
        )}

        {job?.campaign && <CampaignSummaryCard campaign={job.campaign} />}

        {downloadError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
          >
            <HugeiconsIcon
              icon={AlertCircleIcon}
              strokeWidth={2}
              className="mt-0.5 size-4 shrink-0"
            />
            <span>{getApiErrorMessage(downloadError)}</span>
          </div>
        )}

        {clips.length > 0 ? (
          <div className="flex flex-col gap-4 sm:gap-6">
            {clips.map((clip) => (
              <ClipCard
                key={clip.id}
                clip={clip}
                isActive={activeClipId === clip.id}
                onDownload={handleDownloadClip}
                onPlaybackStart={handleClipPlaybackStart}
                onPlaybackEnd={handleClipPlaybackEnd}
                isDownloading={
                  downloadClip.isPending &&
                  downloadClip.variables?.downloadUrl === clip.downloadUrl
                }
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border py-16 text-center">
            <p className="text-sm font-medium text-foreground">
              Tidak ada klip yang ditemukan
            </p>
            <p className="max-w-md text-xs text-muted-foreground">
              {job?.errorMessage ??
                "Tidak ada momen yang memenuhi ambang batas kualitas."}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRetry}
              className="rounded-full"
            >
              Coba Lagi
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

interface ProjectDetailMessageProps {
  title: string;
  message: string;
  onBackToProjects: () => void;
  onRetry?: () => void;
}

function ProjectDetailMessage({
  title,
  message,
  onBackToProjects,
  onRetry,
}: ProjectDetailMessageProps) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4 py-8">
      <div className="flex w-full max-w-lg flex-col items-center gap-4 rounded-2xl border border-border/60 bg-card p-8 text-center">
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
            onClick={onBackToProjects}
            className="rounded-full"
          >
            Kembali ke Projects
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
    </div>
  );
}
