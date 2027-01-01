import { cn } from "@/lib/utils";
import type { FramingMode } from "@/types/job";

interface FramingModePreviewProps {
  mode: FramingMode;
  className?: string;
}

export function FramingModePreview({
  mode,
  className,
}: FramingModePreviewProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex h-20 items-center justify-center", className)}
    >
      {mode === "smart" ? (
        <div className="relative h-16 overflow-hidden rounded-[0.35rem] ring-1 ring-foreground/10 sm:h-[4.5rem] aspect-[9/16]">
          <div className="absolute inset-0 bg-linear-to-br from-sky-300/70 via-sky-400/60 to-blue-600/70 blur-[3px]" />
          <span className="absolute top-[20%] left-[32%] aspect-square w-[34%] rounded-full bg-foreground/70" />
          <span className="absolute bottom-[18%] left-[18%] h-[8%] w-[64%] rounded-full bg-foreground/55" />
          <span className="absolute bottom-[7%] left-[26%] h-[7%] w-[48%] rounded-full bg-foreground/45" />
        </div>
      ) : mode === "blur" ? (
        <div className="relative h-16 overflow-hidden rounded-[0.35rem] ring-1 ring-foreground/10 sm:h-[4.5rem] aspect-[9/16]">
          <div className="absolute inset-0 bg-linear-to-br from-sky-300/70 via-sky-400/60 to-blue-600/70 blur-[3px]" />
          <div className="absolute inset-x-0 top-1/2 h-[56%] -translate-y-1/2 bg-muted-foreground/60">
            <span className="absolute top-[16%] left-[8%] aspect-square w-[22%] rounded-full bg-foreground/60" />
            <span className="absolute bottom-[22%] left-[8%] h-[10%] w-[62%] rounded-full bg-foreground/50" />
            <span className="absolute bottom-[6%] left-[8%] h-[10%] w-[42%] rounded-full bg-foreground/40" />
          </div>
        </div>
      ) : (
        <div className="relative h-16 overflow-hidden rounded-[0.35rem] bg-black ring-1 ring-foreground/10 sm:h-[4.5rem] aspect-[9/16]">
          <div className="absolute inset-x-0 top-1/2 h-[56%] -translate-y-1/2 bg-muted-foreground/60">
            <span className="absolute top-[16%] left-[8%] aspect-square w-[22%] rounded-full bg-foreground/60" />
            <span className="absolute bottom-[22%] left-[8%] h-[10%] w-[62%] rounded-full bg-foreground/50" />
            <span className="absolute bottom-[6%] left-[8%] h-[10%] w-[42%] rounded-full bg-foreground/40" />
          </div>
        </div>
      )}
    </div>
  );
}
