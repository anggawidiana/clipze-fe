import { useRef, type ChangeEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Delete02Icon,
  ImageUploadIcon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";

interface AssetUploadFieldProps {
  id: string;
  label: string;
  helper: string;
  accept: string;
  previewUrl: string | null;
  fileName: string | null;
  hasExisting: boolean;
  error: string | null;
  onSelectFile: (file: File) => void;
  onRemove: () => void;
}

export function AssetUploadField({
  id,
  label,
  helper,
  accept,
  previewUrl,
  fileName,
  hasExisting,
  error,
  onSelectFile,
  onRemove,
}: AssetUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const lowerLabel = label.toLowerCase();
  const hasAsset = Boolean(previewUrl || fileName);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    // Reset so selecting the same file again still triggers a change event.
    event.target.value = "";

    if (selected) {
      onSelectFile(selected);
    }
  }

  return (
    <Field className="gap-2" data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id} className="text-xs font-semibold">
        {label}
      </FieldLabel>

      <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-input/20 p-3">
        <div
          className={cn(
            "flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-background/70 ring-1 ring-border/60",
            !hasAsset && "border border-dashed border-border ring-0",
          )}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={`Pratinjau ${lowerLabel}`}
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <HugeiconsIcon
              icon={ImageUploadIcon}
              strokeWidth={1.8}
              className="size-6 text-muted-foreground"
            />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="truncate text-xs font-medium">
            {fileName ?? (hasExisting ? `${label} saat ini` : "Belum ada file dipilih")}
          </p>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            {helper}
          </p>
          <div className="flex flex-wrap gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
              className="h-8 gap-1.5 rounded-full px-3 text-xs"
            >
              <HugeiconsIcon
                icon={ImageUploadIcon}
                strokeWidth={2}
                className="size-3.5"
              />
              <span>{hasAsset ? "Ganti file" : "Pilih file"}</span>
            </Button>
            {hasAsset && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onRemove}
                className="h-8 gap-1.5 rounded-full px-3 text-xs text-muted-foreground hover:text-destructive"
              >
                <HugeiconsIcon
                  icon={Delete02Icon}
                  strokeWidth={2}
                  className="size-3.5"
                />
                <span>Hapus {lowerLabel}</span>
              </Button>
            )}
          </div>
        </div>

        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={handleChange}
        />
      </div>

      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </Field>
  );
}
