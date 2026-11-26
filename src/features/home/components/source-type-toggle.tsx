import { HugeiconsIcon } from "@hugeicons/react";
import { Link01Icon, Video01Icon } from "@hugeicons/core-free-icons";

import { cn } from "@/lib/utils";

export type VideoSourceType = "link" | "file";

const sourceOptions = [
  {
    value: "link",
    label: "From Link",
    icon: Link01Icon,
  },
  {
    value: "file",
    label: "From File",
    icon: Video01Icon,
  },
] as const;

interface SourceTypeToggleProps {
  value: VideoSourceType;
  onChange: (value: VideoSourceType) => void;
  className?: string;
}

export function SourceTypeToggle({
  value,
  onChange,
  className,
}: SourceTypeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Video source"
      className={cn("inline-flex w-fit items-center gap-1", className)}
    >
      {sourceOptions.map((option) => {
        const isActive = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:h-9 sm:gap-2 sm:px-4 sm:text-sm",
              isActive
                ? "bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <HugeiconsIcon
              icon={option.icon}
              strokeWidth={2}
              className="size-3.5 sm:size-4"
            />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
