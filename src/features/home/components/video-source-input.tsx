import { useState, type ChangeEvent, type DragEvent } from "react";
import { useNavigate } from "react-router";
import { z } from "zod";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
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
import { useProjectCreation } from "@/hooks/use-project-creation";

const urlSchema = z
  .string()
  .trim()
  .min(1, "Silakan masukkan link video terlebih dahulu.")
  .url("Format URL tidak valid. Pastikan diawali dengan https:// atau http://")
  .max(2048, "Link video maksimal 2048 karakter.")
  .refine(
    (value) => /^https?:\/\//i.test(value),
    "Link video harus menggunakan http:// atau https://.",
  );

const ALLOWED_VIDEO_EXTENSIONS = new Set([
  ".mp4",
  ".mov",
  ".mkv",
  ".webm",
  ".m4v",
]);

const UNSUPPORTED_VIDEO_MESSAGE =
  "Format video tidak didukung. Gunakan MP4, MOV, MKV, WEBM, atau M4V.";

function formatFileSize(bytes: number) {
  const megabytes = bytes / (1024 * 1024);
  const formatted = megabytes.toFixed(1).replace(/\.0$/, "");

  return `${formatted} MB`;
}

function isSupportedVideoFile(file: File) {
  const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;

  return file.type.startsWith("video/") && ALLOWED_VIDEO_EXTENSIONS.has(extension);
}

interface VideoSourceInputProps {
  className?: string;
}

export function VideoSourceInput({ className }: VideoSourceInputProps) {
  const navigate = useNavigate();
  const { setFileSource, setLinkSource } = useProjectCreation();

  const [sourceType, setSourceType] = useState<VideoSourceType>("link");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setErrorMessage(null);
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (!isSupportedVideoFile(selectedFile)) {
      setErrorMessage(UNSUPPORTED_VIDEO_MESSAGE);
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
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
    setErrorMessage(null);

    const droppedFile = event.dataTransfer.files?.[0];
    if (!droppedFile) return;

    if (!isSupportedVideoFile(droppedFile)) {
      setErrorMessage(UNSUPPORTED_VIDEO_MESSAGE);
      return;
    }

    setFile(droppedFile);
  }

  function handleRemoveFile() {
    setFile(null);
    setErrorMessage(null);
  }

  function handleContinueLink() {
    setErrorMessage(null);
    const result = urlSchema.safeParse(url);
    if (!result.success) {
      setErrorMessage(result.error.issues[0]?.message || "URL tidak valid.");
      return;
    }

    setLinkSource(result.data);
    navigate("/pre-processing");
  }

  function handleContinueFile() {
    if (!file) {
      setErrorMessage("Silakan pilih file video terlebih dahulu.");
      return;
    }

    setFileSource(file);
    navigate("/pre-processing");
  }

  return (
    <div className={cn("flex flex-col", className)}>
      {sourceType === "link" ? (
        <div className="flex flex-col gap-1.5">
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
              onChange={(event) => {
                setUrl(event.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleContinueLink();
                }
              }}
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
                onClick={handleContinueLink}
                className="h-9 rounded-full px-3 sm:h-11 sm:px-5"
              >
                <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} />
                <span className="hidden sm:inline">Continue</span>
              </Button>
            </InputGroupAddon>
          </InputGroup>
        </div>
      ) : file ? (
        <div className="flex flex-col gap-2">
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
                {formatFileSize(file.size)} · Siap diproses
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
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
              <Button
                type="button"
                size="sm"
                onClick={handleContinueFile}
                className="rounded-full px-3 text-xs sm:px-4"
              >
                <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} className="size-3.5" />
                <span>Continue</span>
              </Button>
            </div>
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

      {errorMessage && (
        <div className="mt-2 flex items-center gap-1.5 text-xs text-destructive">
          <HugeiconsIcon icon={AlertCircleIcon} strokeWidth={2} className="size-3.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <SourceTypeToggle
        value={sourceType}
        onChange={(val) => {
          setSourceType(val);
          setErrorMessage(null);
        }}
        className="mt-3 sm:mt-4"
      />
    </div>
  );
}
