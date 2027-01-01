import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { useJobProgress } from "@/features/processing/hooks/use-job-progress";
import { ProcessingCard } from "@/features/processing/components/processing-card";
import type { ProcessingStatus } from "@/features/processing/types";
import { resolveApiUrl } from "@/lib/axios";
import { isApiErrorStatus } from "@/lib/api-error";
import { getJobDisplayTitle } from "@/lib/job-display";
import { useProjectCreation } from "@/hooks/use-project-creation";
import { jobKeys } from "@/hooks/use-jobs-query";
import { useQueryClient } from "@tanstack/react-query";

export default function ProcessingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { clearSource } = useProjectCreation();

  const jobId = location.hash.replace(/^#/, "").trim() || null;
  const jobQuery = useJobProgress(jobId);
  const job = jobQuery.data;

  useEffect(() => {
    clearSource();
  }, [clearSource]);

  useEffect(() => {
    if (job?.status === "done" || job?.status === "error") {
      void queryClient.invalidateQueries({ queryKey: jobKeys.list() });
    }
  }, [job?.status, queryClient]);

  useEffect(() => {
    if (job?.status === "done") {
      navigate(`/projects/${job.id}`, { replace: true });
    }
  }, [job?.id, job?.status, navigate]);

  function handleBackToHome() {
    navigate("/");
  }

  function handleRetry() {
    navigate("/");
  }

  if (!jobId) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center bg-background px-4 py-8 sm:px-6">
        <ProcessingCard
          status="error"
          jobId={undefined}
          videoTitle="Job tidak ditemukan"
          errorMessage="ID Job tidak ditemukan pada alamat halaman. Silakan buat proyek baru dari Beranda."
          onBackToHome={handleBackToHome}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  if (jobQuery.isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background px-4 py-8 text-sm text-muted-foreground">
        Memuat status pemrosesan...
      </div>
    );
  }

  const isNotFoundError =
    jobQuery.isError && isApiErrorStatus(jobQuery.error, 404);

  const status: ProcessingStatus = isNotFoundError
    ? "error"
    : job
      ? job.status
      : "queued";

  const errorMessage =
    status === "error"
      ? isNotFoundError
        ? "Proyek tidak ditemukan atau sudah dihapus."
        : job?.errorMessage ??
          "Terjadi kendala saat memproses video Anda."
      : undefined;

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center bg-background px-4 py-8 sm:px-6">
      <ProcessingCard
        status={status}
        progress={job?.progress ?? 0}
        jobId={jobId}
        videoTitle={job ? getJobDisplayTitle(job) : "Video Anda"}
        thumbnailUrl={resolveApiUrl(job?.thumbnailUrl)}
        errorMessage={errorMessage}
        onBackToHome={handleBackToHome}
        onRetry={handleRetry}
      />
    </div>
  );
}
