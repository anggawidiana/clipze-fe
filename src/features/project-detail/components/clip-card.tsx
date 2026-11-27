import { HugeiconsIcon } from "@hugeicons/react";
import {
  Download01Icon,
  Maximize02Icon,
  PlayIcon,
} from "@hugeicons/core-free-icons";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ClipItem } from "../types";

interface ClipCardProps {
  clip: ClipItem;
  onDownload?: (clipId: string) => void;
  className?: string;
}

export function ClipCard({ clip, onDownload, className }: ClipCardProps) {
  // Score styling rule from ARCHITECTURE.md & AGENTS.md:
  // score > 8 uses lime styling; score <= 8 uses white styling.
  const isHighScoring = clip.score > 8;

  return (
    <Card
      className={cn(
        "group overflow-hidden rounded-2xl border border-border/60 bg-card p-4 shadow-xs sm:p-5 md:p-6",
        className
      )}
    >
      <div className="flex flex-col gap-4 sm:gap-5 md:flex-row md:gap-6">
        {/* Left Column: Video Preview Frame (9:16 portrait format) */}
        <div className="relative mx-auto flex aspect-9/16 h-72 w-full max-w-[180px] shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-border/70 bg-input/40 p-3 sm:h-80 sm:max-w-[200px] md:mx-0">
          {/* Background Poster / Silhouette Placeholder */}
          <div className="absolute inset-0 flex items-center justify-center">
            {clip.thumbnailUrl ? (
              <img
                src={clip.thumbnailUrl}
                alt={clip.title}
                className="size-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center opacity-30">
                <div className="size-16 rounded-full bg-foreground/20" />
                <div className="-mt-2 h-16 w-24 rounded-t-3xl bg-foreground/20" />
              </div>
            )}
          </div>

          {/* Central Play Overlay Button */}
          <div className="relative z-10 flex flex-1 items-center justify-center">
            <button
              type="button"
              aria-label={`Play preview for ${clip.title}`}
              className="flex size-11 items-center justify-center rounded-xl bg-sky-400/80 text-white shadow-lg backdrop-blur-xs transition-transform hover:scale-105 active:scale-95"
            >
              <HugeiconsIcon
                icon={PlayIcon}
                strokeWidth={2}
                className="ml-0.5 size-5 fill-white"
              />
            </button>
          </div>

          {/* Bottom Player Overlay Bar */}
          <div className="relative z-10 flex flex-col gap-1.5 pt-2">
            {/* Scrubber timeline bar */}
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
              <div className="h-full w-1/4 rounded-full bg-primary" />
            </div>

            {/* Time display & Fullscreen action */}
            <div className="flex items-center justify-between text-[11px] font-mono text-white/90">
              <span>
                {clip.currentTimeFormatted || "00:00"} /{" "}
                {clip.totalTimeFormatted || "00:36"}
              </span>
              <button
                type="button"
                aria-label="Fullscreen"
                className="p-0.5 text-white/80 transition-colors hover:text-white"
              >
                <HugeiconsIcon
                  icon={Maximize02Icon}
                  strokeWidth={2}
                  className="size-3.5"
                />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Metadata, Analysis Reason & Download Action */}
        <div className="flex flex-1 flex-col justify-between py-0.5">
          <div className="flex flex-col gap-3">
            {/* Top row: Title & Score badge */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                  {clip.title}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-3 font-mono text-xs text-muted-foreground sm:gap-4">
                  <span>
                    {clip.startFormatted} – {clip.endFormatted}
                  </span>
                  <span>{clip.durationFormatted}</span>
                </div>
              </div>

              {/* Score Badge: score > 8 lime, <= 8 white */}
              <div
                className={cn(
                  "shrink-0 rounded-md border border-border/60 bg-input/50 px-2.5 py-1 font-mono text-xs font-semibold sm:text-sm",
                  isHighScoring ? "text-secondary" : "text-foreground"
                )}
              >
                {clip.score.toFixed(1)} / 10
              </div>
            </div>

            <Separator className="my-2 border-border/40" />

            {/* Why This Moment Section */}
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Why this moment
              </span>
              <p className="text-xs leading-relaxed text-foreground/90 sm:text-sm">
                {clip.reason}
              </p>
            </div>
          </div>

          {/* Bottom Download Action */}
          <div className="mt-4 flex items-center justify-end pt-2 sm:mt-6">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onDownload?.(clip.id)}
              className="h-8 gap-2 rounded-full px-3 text-xs font-medium text-foreground hover:bg-input/40 hover:text-primary sm:text-sm"
            >
              <HugeiconsIcon
                icon={Download01Icon}
                strokeWidth={2}
                className="size-4"
              />
              <span>Download</span>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
