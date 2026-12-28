import type { CSSProperties } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Copy01Icon,
  Download01Icon,
  Maximize02Icon,
  Minimize02Icon,
  PlayIcon,
  PauseIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { formatClock } from "@/lib/time";
import { cn } from "@/lib/utils";
import { useClipPlayer } from "../hooks/use-clip-player";
import {
  getClipCopyText,
  hasCopyableCaption,
} from "../lib/format-caption";
import type { ClipAspectRatio, ClipItem } from "../types";

const PREVIEW_FRAME_CLASS: Record<ClipAspectRatio, string> = {
  "9:16": "aspect-9/16 h-72 w-full max-w-[180px] sm:h-80 sm:max-w-[200px]",
  "16:9": "aspect-video w-full max-w-[320px] sm:max-w-[360px]",
  "1:1": "aspect-square w-full max-w-[240px] sm:max-w-[260px]",
};

interface ClipCardProps {
  clip: ClipItem;
  isDownloading?: boolean;
  isActive?: boolean;
  onDownload?: (clipId: string) => void;
  onPlaybackStart?: (clipId: string) => void;
  onPlaybackEnd?: (clipId: string) => void;
  className?: string;
}

export function ClipCard({
  clip,
  isDownloading = false,
  isActive = true,
  onDownload,
  onPlaybackStart,
  onPlaybackEnd,
  className,
}: ClipCardProps) {
  // Score styling rule from ARCHITECTURE.md & AGENTS.md:
  // score > 8 uses lime styling; score <= 8 uses white styling.
  const isHighScoring = clip.score > 8;
  const hasCaption = hasCopyableCaption(clip);
  const { copy, copied, error: copyError } = useCopyToClipboard();

  function handleCopyCaption() {
    void copy(getClipCopyText(clip));
  }

  const {
    containerRef,
    videoRef,
    isPlaying,
    currentTime,
    duration,
    progressPercent,
    canSeek,
    isFullscreen,
    areControlsVisible,
    errorMessage,
    showControls,
    togglePlay,
    beginScrub,
    seekTo,
    endScrub,
    toggleFullscreen,
    videoHandlers,
  } = useClipPlayer({
    fallbackDurationSeconds: clip.durationSeconds,
    isActive,
    onPlaybackStart: onPlaybackStart
      ? () => onPlaybackStart(clip.id)
      : undefined,
    onPlaybackEnd: onPlaybackEnd ? () => onPlaybackEnd(clip.id) : undefined,
  });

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
          ref={containerRef}
          onPointerMove={showControls}
          onPointerDown={showControls}
          onKeyDown={showControls}
          onFocusCapture={showControls}
          onBlurCapture={showControls}
          className={cn(
            "group relative mx-auto flex shrink-0 flex-col justify-between overflow-hidden bg-black",
            isFullscreen
              ? "h-screen w-screen max-w-none rounded-none border-0"
              : cn(
                  "rounded-xl border border-border/70 md:mx-0",
                  PREVIEW_FRAME_CLASS[clip.aspectRatio ?? "9:16"]
                )
          )}
        >
          {/* Active video player element */}
          {clip.videoUrl ? (
            <>
              <video
                ref={videoRef}
                src={clip.videoUrl}
                poster={clip.thumbnailUrl}
                preload="metadata"
                playsInline
                loop
                {...videoHandlers}
                className="absolute inset-0 size-full object-contain"
              />

              {/* Full-surface click target for play/pause */}
              <button
                type="button"
                aria-label={
                  isPlaying
                    ? `Jeda video ${clip.title}`
                    : `Putar video ${clip.title}`
                }
                onClick={togglePlay}
                className={cn(
                  "group/overlay absolute inset-0 z-10 flex items-center justify-center focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-inset focus-visible:outline-none",
                  isFullscreen && !areControlsVisible
                    ? "cursor-none"
                    : "cursor-pointer"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none flex size-11 items-center justify-center rounded-xl bg-sky-400/80 text-white shadow-lg backdrop-blur-xs transition-opacity duration-200",
                    isPlaying
                      ? areControlsVisible
                        ? "opacity-0 group-hover/overlay:opacity-100 group-focus-visible/overlay:opacity-100"
                        : "opacity-0"
                      : "opacity-100"
                  )}
                >
                  <HugeiconsIcon
                    icon={isPlaying ? PauseIcon : PlayIcon}
                    strokeWidth={2}
                    className={cn("size-5 fill-white", !isPlaying && "ml-0.5")}
                  />
                </span>
              </button>

              {errorMessage && (
                <p
                  role="alert"
                  className="pointer-events-none absolute inset-x-3 top-3 z-30 rounded-lg bg-black/85 px-2.5 py-1.5 text-center text-[11px] font-medium text-white"
                >
                  {errorMessage}
                </p>
              )}

              {/* Bottom Player Overlay Bar */}
              <div
                inert={!areControlsVisible}
                aria-hidden={!areControlsVisible}
                className={cn(
                  "pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col gap-0.5 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-2.5 pt-9 pb-2 transition-opacity duration-200",
                  !isFullscreen && "rounded-b-xl",
                  !areControlsVisible && "opacity-0"
                )}
              >
                {/* Scrubber timeline bar */}
                <input
                  type="range"
                  min={0}
                  max={duration > 0 ? duration : 0}
                  step={0.1}
                  value={Math.min(currentTime, duration)}
                  disabled={!canSeek}
                  aria-label={`Posisi waktu video ${clip.title}`}
                  aria-valuetext={`${formatClock(currentTime)} dari ${formatClock(duration)}`}
                  onChange={(event) =>
                    seekTo(Number(event.currentTarget.value))
                  }
                  onPointerDown={beginScrub}
                  onPointerUp={endScrub}
                  onPointerCancel={endScrub}
                  onLostPointerCapture={endScrub}
                  onKeyUp={endScrub}
                  onBlur={endScrub}
                  className={cn(
                    "clip-scrubber",
                    areControlsVisible && "pointer-events-auto"
                  )}
                  style={
                    {
                      "--clip-progress": `${progressPercent}%`,
                    } as CSSProperties
                  }
                />

                {/* Time display & Fullscreen action */}
                <div className="flex items-center justify-between font-mono text-[11px] text-white/90">
                  <span>
                    {formatClock(currentTime)} / {formatClock(duration)}
                  </span>
                  <button
                    type="button"
                    aria-label={
                      isFullscreen
                        ? "Keluar dari layar penuh"
                        : "Tampilkan video dalam layar penuh"
                    }
                    aria-pressed={isFullscreen}
                    onClick={toggleFullscreen}
                    className={cn(
                      "flex size-7 items-center justify-center rounded-md text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none",
                      areControlsVisible && "pointer-events-auto"
                    )}
                  >
                    <HugeiconsIcon
                      icon={isFullscreen ? Minimize02Icon : Maximize02Icon}
                      strokeWidth={2}
                      className="size-3.5"
                    />
                  </button>
                </div>
              </div>
            </>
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

            {/* Read-only post caption & hashtags */}
            {hasCaption && (
              <>
                <Separator className="my-1" />
                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Caption posting
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleCopyCaption}
                      aria-label={
                        copied
                          ? `Caption ${clip.title} tersalin`
                          : `Salin caption ${clip.title}`
                      }
                      className="h-7 gap-1.5 rounded-full px-3 text-xs font-medium"
                    >
                      <HugeiconsIcon
                        icon={copied ? Tick02Icon : Copy01Icon}
                        strokeWidth={2}
                        className="size-3.5"
                      />
                      <span>{copied ? "Tersalin" : "Salin caption"}</span>
                    </Button>
                  </div>
                  {clip.caption && (
                    <p className="text-sm leading-relaxed whitespace-pre-line break-words text-foreground/90">
                      {clip.caption}
                    </p>
                  )}
                  {clip.hashtags.length > 0 && (
                    <p className="text-xs leading-relaxed break-words text-muted-foreground sm:text-sm">
                      {clip.hashtags.join(" ")}
                    </p>
                  )}
                  {copyError && (
                    <p role="alert" className="text-xs text-destructive">
                      Gagal menyalin. Salin manual.
                    </p>
                  )}
                </div>
              </>
            )}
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
