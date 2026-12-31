import { cn } from "@/lib/utils";
import type { SubtitlePreset } from "@/types/job";

interface SubtitlePresetPreviewProps {
  preset: SubtitlePreset;
  className?: string;
}

export function SubtitlePresetPreview({
  preset,
  className,
}: SubtitlePresetPreviewProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex h-20 items-center justify-center", className)}
    >
      <div className="relative h-16 overflow-hidden rounded-[0.35rem] bg-muted-foreground/50 ring-1 ring-foreground/10 sm:h-[4.5rem] aspect-[9/16]">
        <div className="absolute inset-0 bg-linear-to-br from-sky-300/60 via-sky-400/40 to-blue-600/50" />
        <span className="absolute top-[30%] left-[26%] aspect-square w-[42%] rounded-full bg-foreground/60" />
        <span className="absolute bottom-[24%] left-[12%] h-[8%] w-[74%] rounded-full bg-foreground/35" />

        {preset === "bold" ? (
          <div className="absolute inset-x-0 bottom-[23%] flex justify-center px-[8%]">
            <span className="text-center text-[5.5px] leading-none font-black tracking-tight text-white uppercase [-webkit-text-stroke:0.8px_black] [paint-order:stroke_fill] sm:text-[6px]">
              HALO <span className="text-[#A3E635]">SEMUA</span>
            </span>
          </div>
        ) : null}

        {preset === "clean" ? (
          <div className="absolute inset-x-0 bottom-[23%] flex justify-center px-[8%]">
            <span className="text-center text-[4.5px] leading-tight font-semibold tracking-tight text-white [text-shadow:0_0.5px_1px_rgba(0,0,0,0.65)] sm:text-[5px]">
              Halo semua
              <br />
              hari ini
            </span>
          </div>
        ) : null}

        {preset === "classic" ? (
          <div className="absolute inset-x-0 bottom-[23%] flex justify-center px-[8%]">
            <span className="rounded-[2px] bg-black/60 px-[3px] py-[1.5px] text-center text-[4.5px] leading-tight font-semibold text-white sm:text-[5px]">
              Halo semua hari ini
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
