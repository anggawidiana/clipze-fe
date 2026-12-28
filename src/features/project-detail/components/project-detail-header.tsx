import type { ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft02Icon,
  Copy01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";

interface ProjectDetailHeaderProps {
  clipCount: number;
  isDownloadingAll?: boolean;
  canCopyAllCaptions?: boolean;
  isCopiedAllCaptions?: boolean;
  onBackToProjects?: () => void;
  onDownloadAll?: () => void;
  onCopyAllCaptions?: () => void;
  deleteAction?: ReactNode;
}

export function ProjectDetailHeader({
  clipCount,
  isDownloadingAll = false,
  canCopyAllCaptions = false,
  isCopiedAllCaptions = false,
  onBackToProjects,
  onDownloadAll,
  onCopyAllCaptions,
  deleteAction,
}: ProjectDetailHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      {/* Back to Projects link */}
      <div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBackToProjects}
          className="-ml-2.5 h-8 gap-1 rounded-full px-2.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <HugeiconsIcon
            icon={ArrowLeft02Icon}
            strokeWidth={2}
            className="size-4"
          />
          <span>My Projects</span>
        </Button>
      </div>

      {/* Title & Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Your clips
        </h1>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <span className="font-mono text-xs text-muted-foreground sm:text-sm">
            {clipCount} {clipCount === 1 ? "clip" : "clips"} found
          </span>

          {deleteAction}

          <Button
            type="button"
            variant="outline"
            onClick={onCopyAllCaptions}
            disabled={!canCopyAllCaptions}
            aria-label={
              isCopiedAllCaptions
                ? "Semua caption tersalin"
                : "Salin semua caption"
            }
            className="h-9 gap-1.5 rounded-full px-4 text-xs font-medium sm:h-10 sm:px-5 sm:text-sm"
          >
            <HugeiconsIcon
              icon={isCopiedAllCaptions ? Tick02Icon : Copy01Icon}
              strokeWidth={2}
              className="size-4"
            />
            <span>
              {isCopiedAllCaptions
                ? "Semua caption tersalin"
                : "Salin semua caption"}
            </span>
          </Button>

          <Button
            type="button"
            onClick={onDownloadAll}
            disabled={isDownloadingAll || clipCount === 0}
            className="h-9 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 sm:h-10 sm:px-5 sm:text-sm"
          >
            {isDownloadingAll ? "Menyiapkan ZIP..." : "Download all ZIP"}
          </Button>
        </div>
      </div>
    </div>
  );
}
