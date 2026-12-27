import { cn } from "@/lib/utils";
import type { ClipTemplate } from "@/types/job";

interface ClipTemplatePreviewProps {
  template: ClipTemplate;
  className?: string;
}

export function ClipTemplatePreview({
  template,
  className,
}: ClipTemplatePreviewProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex h-20 items-center justify-center", className)}
    >
      <div className="relative h-16 overflow-hidden rounded-[0.35rem] bg-muted-foreground/50 ring-1 ring-foreground/10 sm:h-[4.5rem] aspect-[9/16]">
        <div className="absolute inset-0 bg-linear-to-br from-sky-300/60 via-sky-400/40 to-blue-600/50" />
        <span className="absolute top-[38%] left-[26%] aspect-square w-[42%] rounded-full bg-foreground/60" />
        <span className="absolute bottom-[14%] left-[12%] h-[8%] w-[74%] rounded-full bg-foreground/45" />
        <span className="absolute bottom-[4%] left-[24%] h-[6%] w-[50%] rounded-full bg-foreground/35" />

        {template === "title_card" ? (
          <div className="absolute inset-x-0 top-[12%] flex flex-col items-center gap-[3px] bg-white px-[7%] py-[4%] shadow-[0_2px_6px_rgba(0,0,0,0.18)]">
            <span className="h-[2.5px] w-[88%] rounded-full bg-neutral-900" />
            <span className="h-[2.5px] w-[62%] rounded-full bg-neutral-900" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
