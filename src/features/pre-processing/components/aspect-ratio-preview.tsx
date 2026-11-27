import { cn } from "@/lib/utils";

export type AspectRatio = "16:9" | "9:16" | "1:1";

const frameClassNames: Record<AspectRatio, string> = {
  "16:9": "aspect-video w-20 sm:w-24",
  "9:16": "aspect-[9/16] h-16 sm:h-[4.5rem]",
  "1:1": "aspect-square w-12 sm:w-16",
};

interface AspectRatioPreviewProps {
  ratio: AspectRatio;
  className?: string;
}

export function AspectRatioPreview({
  ratio,
  className,
}: AspectRatioPreviewProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex h-20 items-center justify-center", className)}
    >
      <div
        className={cn(
          "relative rounded-[0.35rem] bg-muted-foreground/50 ring-1 ring-foreground/10",
          frameClassNames[ratio],
        )}
      >
        <span className="absolute top-[16%] left-[12%] aspect-square w-[20%] rounded-full bg-foreground/60" />
        <span className="absolute bottom-[30%] left-[12%] h-[6%] w-[60%] rounded-full bg-foreground/50" />
        <span className="absolute bottom-[18%] left-[12%] h-[6%] w-[42%] rounded-full bg-foreground/40" />
      </div>
    </div>
  );
}
