import { useState, useRef } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Download01Icon,
  Maximize02Icon,
  PlayIcon,
  PauseIcon,
} from "@hugeicons/core-free-icons";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ClipAspectRatio, ClipItem } from "../types";

const PREVIEW_FRAME_CLASS: Record<ClipAspectRatio, string> = {
  "9:16": "aspect-9/16 h-72 w-full max-w-[180px] sm:h-80 sm:max-w-[200px]",
  "16:9": "aspect-video w-full max-w-[320px] sm:max-w-[360px]",
  "1:1": "aspect-square w-full max-w-[240px] sm:max-w-[260px]",
};

interface ClipCardProps {
  clip: ClipItem;
  isDownloading?: boolean;
  onDownload?: (clipId: string) => void;
  className?: string;
}

export function ClipCard({
  clip,
  isDownloading = false,
  onDownload,
  className,
}: ClipCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Score styling rule from ARCHITECTURE.md & AGENTS.md:
  // score > 8 uses lime styling; score <= 8 uses white styling.
  const isHighScoring = clip.score > 8;

  function togglePlay() {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  }

  function handleFullscreen() {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  }

  return (
    <Card
      className={cn(
        "group overflow-hidden rounded-2xl border border-border/60 bg-card p-4 shadow-xs sm:p-5 md:p-6",
        className
      )}
    >
      <div className="flex flex-col gap-4 sm:gap-5 md:flex-row md:gap-6">
        {/* Left Column: Video Preview Frame sized to the Job's output ratio */}
        <div
          className={cn(
            "relative mx-auto flex shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-border/70 bg-black p-3 md:mx-0",
            PREVIEW_FRAME_CLASS[clip.aspectRatio ?? "9:16"]
          )}
        >
          {/* Active video player element */}
          {clip.videoUrl ? (
            <video
              ref={videoRef}
              src={clip.videoUrl}
              poster={clip.thumbnailUrl}
              playsInline
              loop
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="absolute inset-0 size-full object-contain"
            />
          ) : clip.thumbnailUrl ? (
            <img
              src={clip.thumbnailUrl}
              alt={clip.title}
              className="absolute inset-0 size-full object-contain"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center opacity-30">
              <div className="size-16 rounded-full bg-foreground/20" />
              <div className="-mt-2 h-16 w-24 rounded-t-3xl bg-foreground/20" />
            </div>
          )}

          {/* Central Play/Pause Overlay Button */}
          <div className="relative z-10 flex flex-1 items-center justify-center">
            <button
              type="button"
              aria-label={isPlaying ? "Pause preview" : `Play preview for ${clip.title}`}
              onClick={togglePlay}
              className={cn(
                "flex size-11 items-center justify-center rounded-xl bg-sky-400/80 text-white shadow-lg backdrop-blur-xs transition-transform hover:scale-105 active:scale-95",
                isPlaying && "opacity-0 hover:opacity-100 transition-opacity"
              )}
            >
              <HugeiconsIcon
                icon={isPlaying ? PauseIcon : PlayIcon}
                strokeWidth={2}
                className={cn("size-5 fill-white", !isPlaying && "ml-0.5")}
              />
            </button>
          </div>

          {/* Bottom Player Overlay Bar */}
          <div className="relative z-10 flex flex-col gap-1.5 pt-2 bg-gradient-to-t from-black/80 to-transparent p-1 -m-1 rounded-b-xl">
            {/* Scrubber timeline bar */}
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
              <div className="h-full w-1/3 rounded-full bg-primary" />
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
                onClick={handleFullscreen}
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
              </div>

              {/* Score badge: > 8 uses lime, <= 8 uses white (No yellow as per AGENTS.md) */}
              <div
                className={cn(
                  "flex shrink-0 items-center justify-center rounded-lg border px-2.5 py-1 font-mono text-xs font-bold sm:text-sm",
                  isHighScoring
                    ? "border-secondary/40 bg-secondary/10 text-secondary"
                    : "border-border/80 bg-input/20 text-foreground"
                )}
              >
                <span>{clip.score.toFixed(1)}</span>
                <span className="text-[10px] opacity-60">/10</span>
              </div>
            </div>

            {/* Timestamp & Duration tags */}
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
              <span className="rounded-md border border-border/60 bg-input/20 px-2 py-0.5">
                {clip.startFormatted} - {clip.endFormatted}
              </span>
              <span>•</span>
              <span>{clip.durationFormatted}</span>
            </div>

            <Separator className="my-1" />

            {/* AI Analysis Reason */}
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Alasan Kurasi AI:
              </span>
              <p className="text-sm leading-relaxed text-foreground/90">
                {clip.reason}
              </p>
            </div>
          </div>

          {/* Action Row */}
          <div className="mt-4 flex items-center justify-end pt-2 sm:mt-6">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isDownloading}
              onClick={() => onDownload?.(clip.id)}
              className="gap-1.5 rounded-full px-4 text-xs font-medium"
            >
              <HugeiconsIcon
                icon={Download01Icon}
                strokeWidth={2}
                className="size-3.5"
              />
              <span>{isDownloading ? "Mengunduh..." : "Download Klip"}</span>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
