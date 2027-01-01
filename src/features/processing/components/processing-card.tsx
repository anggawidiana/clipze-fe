import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  ArrowLeft02Icon,
  Clock01Icon,
  RotateLeft01Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { ProcessingCardProps } from "../types";

export function ProcessingCard({
  status,
  progress = 0,
  jobId,
  videoTitle = "Kenapa Mereka Bersatu Sih_!!!",
  thumbnailUrl,
  errorMessage,
  onRetry,
  onBackToHome,
  className,
}: ProcessingCardProps) {
  const clampedProgress = Math.min(100, Math.max(0, Math.round(progress)));
  const [failedThumbnailUrl, setFailedThumbnailUrl] = useState<string | null>(
    null
  );
  const showThumbnail = Boolean(thumbnailUrl) && failedThumbnailUrl !== thumbnailUrl;

  return (
    <Card
      className={cn(
        "w-full max-w-lg rounded-[1rem]! [--card-spacing:1rem] sm:[--card-spacing:1.5rem]",
        className
      )}
    >
      <CardHeader className="gap-3">
        {/* Navigation / Back to Home Action */}
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onBackToHome}
            className="h-8 -ml-2 gap-1.5 rounded-full px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <HugeiconsIcon
              icon={ArrowLeft02Icon}
              strokeWidth={2}
              className="size-4"
            />
            <span>Kembali ke Beranda</span>
          </Button>

          {jobId && (
            <span className="font-mono text-[11px] text-muted-foreground">
              #{jobId}
            </span>
          )}
        </div>

        <div>
          {status === "queued" && (
            <>
              <CardTitle className="text-xl font-semibold">
                Menunggu Antrean
              </CardTitle>
              <CardDescription className="text-xs">
                Video Anda berada dalam antrean pemrosesan server.
              </CardDescription>
            </>
          )}

          {status === "running" && (
            <>
              <CardTitle className="text-xl font-semibold">
                Memproses Video
              </CardTitle>
              <CardDescription className="text-xs">
                AI sedang menganalisis video dan mencari momen terbaik...
              </CardDescription>
            </>
          )}

          {status === "error" && (
            <>
              <CardTitle className="text-xl font-semibold text-destructive">
                Gagal Memproses Video
              </CardTitle>
              <CardDescription className="text-xs">
                Terjadi kendala saat memproses video Anda.
              </CardDescription>
            </>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        {/* Video Information Header */}
        <div className="flex items-center gap-3 rounded-sm border border-border/60 bg-input/20 p-2.5">
          <div
            aria-hidden="true"
            className="relative size-14 shrink-0 overflow-hidden rounded-sm bg-linear-to-br from-sky-300 via-sky-400 to-blue-600 ring-1 ring-white/10 sm:size-16"
          >
            {showThumbnail && thumbnailUrl ? (
              <img
                src={thumbnailUrl}
                alt=""
                className="absolute inset-0 size-full object-cover"
                onError={() => setFailedThumbnailUrl(thumbnailUrl)}
              />
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{videoTitle}</p>
            <p className="font-mono text-xs text-muted-foreground">
              {jobId ? `ID: ${jobId}` : "Pemrosesan Lokal"}
            </p>
          </div>
        </div>

        {/* State: Queued */}
        {status === "queued" && (
          <div className="flex items-center gap-3.5 rounded-xl border border-border/60 bg-input/10 p-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary/15 text-secondary">
              <HugeiconsIcon
                icon={Clock01Icon}
                strokeWidth={2}
                className="size-5 animate-pulse"
              />
            </div>
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-medium">
                Menunggu giliran pemrosesan...
              </p>
              <p className="text-xs text-muted-foreground">
                Proses akan dimulai secara otomatis begitu antrean tiba.
              </p>
            </div>
          </div>
        )}

        {/* State: Running */}
        {status === "running" && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <HugeiconsIcon
                  icon={SparklesIcon}
                  strokeWidth={2}
                  className="size-3.5 text-primary"
                />
                Progres Pemrosesan
              </span>
              <span className="font-mono text-sm text-foreground">
                {clampedProgress}%
              </span>
            </div>

            <Progress value={clampedProgress} className="h-3 w-full" />

            <p className="text-center text-[11px] text-muted-foreground">
              Harap tunggu beberapa saat. Halaman akan otomatis menampilkan hasil
              setelah selesai.
            </p>
          </div>
        )}

        {/* State: Error */}
        {status === "error" && (
          <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-destructive">
            <HugeiconsIcon
              icon={AlertCircleIcon}
              strokeWidth={2}
              className="size-5 shrink-0 mt-0.5"
            />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">Terjadi Kesalahan</p>
              <p className="text-xs text-destructive/90 leading-relaxed">
                {errorMessage ||
                  "Gagal memproses video. Pastikan format video sesuai dan server pemroses aktif, lalu silakan coba lagi."}
              </p>
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-2 pt-2">
        {status === "error" ? (
          <Button
            type="button"
            size="lg"
            onClick={onRetry}
            className="h-11 w-full rounded-full font-semibold"
          >
            <HugeiconsIcon
              icon={RotateLeft01Icon}
              strokeWidth={2}
              className="size-4"
            />
            Coba Lagi
          </Button>
        ) : (
          <p className="text-center text-[11px] text-muted-foreground">
            Navigasi kembali ke Beranda tidak akan membatalkan pemrosesan video di
            server.
          </p>
        )}
      </CardFooter>
    </Card>
  );
}
