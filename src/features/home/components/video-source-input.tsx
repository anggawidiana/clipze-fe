import {
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  CloudUploadIcon,
  FileVideoIcon,
  Link01Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";
import {
  SourceTypeToggle,
  type VideoSourceType,
} from "@/features/home/components/source-type-toggle";

const PLACEHOLDER_UPLOAD_PROGRESS = 5;

function formatFileSize(bytes: number) {
  const megabytes = bytes / (1024 * 1024);
  const formatted = megabytes.toFixed(1).replace(/\.0$/, "");

  return `${formatted} MB`;
}

interface VideoSourceInputProps {
  className?: string;
}

export function VideoSourceInput({ className }: VideoSourceInputProps) {
  const [sourceType, setSourceType] = useState<VideoSourceType>("link");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];

    if (selectedFile?.type.startsWith("video/")) {
      setFile(selectedFile);
    }

    event.target.value = "";
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLLabelElement>) {
    const nextTarget = event.relatedTarget;

    if (
      !(nextTarget instanceof Node) ||
      !event.currentTarget.contains(nextTarget)
    ) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);

    const droppedFile = event.dataTransfer.files?.[0];

    if (droppedFile?.type.startsWith("video/")) {
      setFile(droppedFile);
    }
  }

  function handleRemoveFile() {
    setFile(null);
  }

  return (
    <div className={cn("flex flex-col", className)}>
      {sourceType === "link" ? (
        <InputGroup className="h-12 rounded-full pr-1.5 sm:h-14">
          <InputGroupAddon align="inline-start">
            <HugeiconsIcon
              icon={Link01Icon}
              strokeWidth={2}
              className="size-4 sm:size-5"
            />
          </InputGroupAddon>
          <InputGroupInput
            type="url"
            inputMode="url"
            autoComplete="url"
            aria-label="YouTube video link"
            placeholder="Paste your YouTube link here"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            className="h-full text-sm sm:text-base"
          />
          <InputGroupAddon
            align="inline-end"
            className="py-0 pr-0"
          >
            <Button
              type="button"
              size="lg"
              aria-label="Continue"
              className="h-9 rounded-full px-3 sm:h-11 sm:px-5"
            >
              <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} />
              <span className="hidden sm:inline">Continue</span>
            </Button>
          </InputGroupAddon>
        </InputGroup>
      ) : file ? (
        <div className="flex items-center gap-2.5 rounded-3xl border border-dashed border-border bg-input/20 p-2 pr-3 sm:gap-3 sm:p-2.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-chart-5/25 text-chart-5 sm:size-12 sm:rounded-xl">
            <HugeiconsIcon
              icon={FileVideoIcon}
              strokeWidth={1.8}
              className="size-5 sm:size-6"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">
              {formatFileSize(file.size)}
              <span className="sm:hidden">
                {" "}
                · Uploading {PLACEHOLDER_UPLOAD_PROGRESS}%
              </span>
            </p>
            <div className="mt-1.5 h-1 w-full max-w-24 overflow-hidden rounded-full bg-muted sm:mt-2 sm:max-w-40">
              <div
                className="h-full rounded-full bg-secondary transition-[width] duration-300"
                style={{ width: `${PLACEHOLDER_UPLOAD_PROGRESS}%` }}
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <span className="hidden text-xs font-medium whitespace-nowrap text-muted-foreground sm:inline">
              Uploading {PLACEHOLDER_UPLOAD_PROGRESS}%
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Remove file"
              onClick={handleRemoveFile}
              className="rounded-full"
            >
              <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
            </Button>
          </div>
        </div>
      ) : (
        <label
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "flex h-12 w-full cursor-pointer items-center gap-2.5 rounded-full border border-dashed border-border bg-input/20 pr-1.5 pl-3 transition-colors focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 sm:h-14 sm:gap-3 sm:pl-4",
            isDragging && "border-secondary bg-secondary/10",
          )}
        >
          <input
            type="file"
            accept="video/*"
            className="sr-only"
            onChange={handleFileChange}
          />
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground sm:size-8">
            <HugeiconsIcon
              icon={CloudUploadIcon}
              strokeWidth={2}
              className="size-3.5 sm:size-4"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">
              Drag &amp; drop your video here
            </span>
            <span className="block truncate text-[11px] text-muted-foreground sm:text-xs">
              or click to choose a file
            </span>
          </span>
          <span
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "pointer-events-none h-7 shrink-0 px-2 text-xs sm:h-8 sm:px-3 sm:text-sm",
            )}
          >
            Choose File
          </span>
        </label>
      )}

      <SourceTypeToggle
        value={sourceType}
        onChange={setSourceType}
        className="mt-3 sm:mt-4"
      />
    </div>
  );
}
