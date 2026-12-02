import { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ProcessingCard } from "@/features/processing/components/processing-card";
import type { ProcessingStatus } from "@/features/processing/types";
import { Button } from "@/components/ui/button";
import { jobsService } from "@/services/jobs-service";

export default function ProcessingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ jobId?: string }>();

  // Extract job ID from URL hash (#<job-id>) or path parameter
  const rawHash = location.hash.replace(/^#/, "");
  const jobId = rawHash || params.jobId || "recent-3";

  // Optional preview override for manual UI testing
  const [overrideStatus, setOverrideStatus] = useState<ProcessingStatus | null>(null);
  const [overrideProgress, setOverrideProgress] = useState<number | null>(null);

  // Poll job status every 2 seconds while queued or running
  const { data: job } = useQuery({
    queryKey: ["job", jobId],
    queryFn: () => jobsService.getJobById(jobId),
    enabled: !!jobId,
    refetchInterval: (query) => {
      // If manual override is active, stop polling
      if (overrideStatus) return false;
      const data = query.state.data;
      if (!data) return 2000;
      if (data.status === "queued" || data.status === "running") {
        return 2000;
      }
      return false; // Stop polling on done or error
    },
  });

  const effectiveStatus: ProcessingStatus =
    overrideStatus ?? (job?.status as ProcessingStatus) ?? "running";
  const effectiveProgress =
    overrideProgress ?? job?.progress ?? 0;
  const effectiveTitle = job?.title ?? "Kenapa Mereka Bersatu Sih_!!!";
  const effectiveError =
    job?.errorMessage ?? "Format video tidak didukung atau file mengalami kerusakan saat diunggah.";

  // Auto-redirect to Project Detail when job status is done
  useEffect(() => {
    if (job?.status === "done" && !overrideStatus) {
      const timer = setTimeout(() => {
        navigate(`/projects/${job.id}`);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [job?.status, job?.id, navigate, overrideStatus]);

  function handleBackToHome() {
    navigate("/");
  }

  function handleRetry() {
    navigate("/");
  }

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center bg-background px-4 py-8 sm:px-6">
      <ProcessingCard
        status={effectiveStatus}
        progress={effectiveProgress}
        jobId={jobId}
        videoTitle={effectiveTitle}
        errorMessage={effectiveError}
        onBackToHome={handleBackToHome}
        onRetry={handleRetry}
      />

      {/* Development State Preview Toolbar (for testing UI slicing states) */}
      <aside
        aria-label="UI Preview Controller"
        className="mt-6 flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-border/70 bg-card/80 p-1.5 shadow-xs backdrop-blur-md"
      >
        <span className="px-2 text-[11px] font-medium text-muted-foreground">
          Preview State:
        </span>
        <Button
          type="button"
          size="xs"
          variant={effectiveStatus === "queued" ? "default" : "ghost"}
          onClick={() => {
            setOverrideStatus("queued");
            setOverrideProgress(0);
          }}
          className="rounded-full text-xs"
        >
          Queued
        </Button>
        <Button
          type="button"
          size="xs"
          variant={
            effectiveStatus === "running" && effectiveProgress === 48
              ? "default"
              : "ghost"
          }
          onClick={() => {
            setOverrideStatus("running");
            setOverrideProgress(48);
          }}
          className="rounded-full text-xs"
        >
          Running (48%)
        </Button>
        <Button
          type="button"
          size="xs"
          variant={
            effectiveStatus === "running" && effectiveProgress === 92
              ? "default"
              : "ghost"
          }
          onClick={() => {
            setOverrideStatus("running");
            setOverrideProgress(92);
          }}
          className="rounded-full text-xs"
        >
          Running (92%)
        </Button>
        <Button
          type="button"
          size="xs"
          variant={effectiveStatus === "error" ? "destructive" : "ghost"}
          onClick={() => {
            setOverrideStatus("error");
          }}
          className="rounded-full text-xs"
        >
          Error
        </Button>
        {overrideStatus && (
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={() => {
              setOverrideStatus(null);
              setOverrideProgress(null);
            }}
            className="rounded-full text-xs text-secondary"
          >
            Reset to Live
          </Button>
        )}
      </aside>
    </div>
  );
}
