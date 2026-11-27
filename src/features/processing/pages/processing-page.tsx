import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { ProcessingCard } from "@/features/processing/components/processing-card";
import type { ProcessingStatus } from "@/features/processing/types";
import { Button } from "@/components/ui/button";

export default function ProcessingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ jobId?: string }>();

  // Extract job ID from URL hash (#<job-id>) or path parameter
  const rawHash = location.hash.replace(/^#/, "");
  const jobId = rawHash || params.jobId || "clipze-7f8a9b";

  // UI state for slicing preview (data fetching will be integrated later)
  const [currentStatus, setCurrentStatus] = useState<ProcessingStatus>("running");
  const [currentProgress, setCurrentProgress] = useState(48);

  function handleBackToHome() {
    navigate("/");
  }

  function handleRetry() {
    navigate("/");
  }

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center bg-background px-4 py-8 sm:px-6">
      <ProcessingCard
        status={currentStatus}
        progress={currentProgress}
        jobId={jobId}
        videoTitle="Kenapa Mereka Bersatu Sih_!!!"
        errorMessage="Format video tidak didukung atau file mengalami kerusakan saat diunggah."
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
          variant={currentStatus === "queued" ? "default" : "ghost"}
          onClick={() => setCurrentStatus("queued")}
          className="rounded-full text-xs"
        >
          Queued
        </Button>
        <Button
          type="button"
          size="xs"
          variant={
            currentStatus === "running" && currentProgress === 48
              ? "default"
              : "ghost"
          }
          onClick={() => {
            setCurrentStatus("running");
            setCurrentProgress(48);
          }}
          className="rounded-full text-xs"
        >
          Running (48%)
        </Button>
        <Button
          type="button"
          size="xs"
          variant={
            currentStatus === "running" && currentProgress === 92
              ? "default"
              : "ghost"
          }
          onClick={() => {
            setCurrentStatus("running");
            setCurrentProgress(92);
          }}
          className="rounded-full text-xs"
        >
          Running (92%)
        </Button>
        <Button
          type="button"
          size="xs"
          variant={currentStatus === "error" ? "destructive" : "ghost"}
          onClick={() => setCurrentStatus("error")}
          className="rounded-full text-xs"
        >
          Error
        </Button>
      </aside>
    </div>
  );
}
