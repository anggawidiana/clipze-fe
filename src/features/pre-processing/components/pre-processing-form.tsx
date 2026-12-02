import { useState } from "react";
import { useNavigate } from "react-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft02Icon,
  SparklesIcon,
  FileVideoIcon,
  Link01Icon,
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
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AspectRatioPreview,
  type AspectRatio,
} from "@/features/pre-processing/components/aspect-ratio-preview";
import { useProjectCreation } from "@/hooks/use-project-creation";
import { jobsService } from "@/services/jobs-service";
import type { DurationPreset, SpokenLanguage } from "@/types/job";

const languageItems = [
  { value: "auto", label: "Deteksi otomatis" },
  { value: "id", label: "Bahasa Indonesia" },
  { value: "en", label: "Bahasa Inggris" },
];

const durationItems = [
  { value: "short", label: "Singkat: 15-30 detik" },
  { value: "medium", label: "Sedang: 30-60 detik" },
  { value: "long", label: "Panjang: 60-90 detik" },
];

const aspectRatioOptions: ReadonlyArray<{
  value: AspectRatio;
  label: string;
}> = [
  { value: "16:9", label: "16:9" },
  { value: "9:16", label: "9:16" },
  { value: "1:1", label: "1:1" },
];

const formSchema = z.object({
  language: z.enum(["auto", "id", "en"] as const),
  durationPreset: z.enum(["short", "medium", "long"] as const),
  aspectRatio: z.enum(["16:9", "9:16", "1:1"] as const),
});

type FormValues = z.infer<typeof formSchema>;

export function PreProcessingForm() {
  const navigate = useNavigate();
  const { videoSource } = useProjectCreation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const defaultTitle = videoSource?.title || "Kenapa Mereka Bersatu Sih_!!!";

  const { control, handleSubmit } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      language: "auto",
      durationPreset: "medium",
      aspectRatio: "16:9",
    },
  });

  async function onSubmit(values: FormValues) {
    setIsSubmitting(true);
    try {
      const createdJob = await jobsService.createJob({
        title: defaultTitle,
        sourceType: videoSource?.type === "file" ? "file" : "url",
        file: videoSource?.file,
        previewUrl: videoSource?.previewUrl,
        url: videoSource?.url,
        durationPreset: values.durationPreset as DurationPreset,
        language: values.language as SpokenLanguage,
        aspectRatio: values.aspectRatio as AspectRatio,
      });

      // Navigate to /processing with URL hash #<job-id> as required by ARCHITECTURE.md
      navigate(`/processing#${createdJob.id}`);
    } catch (error) {
      console.error("Gagal membuat job:", error);
      setIsSubmitting(false);
    }
  }

  function handleBackToHome() {
    navigate("/");
  }

  return (
    <form
      aria-labelledby="pre-processing-title"
      className="w-full max-w-lg"
      onSubmit={handleSubmit(onSubmit)}
    >
      <Card className="w-full rounded-[1rem]! [--card-spacing:1rem] sm:[--card-spacing:1.5rem]">
        <CardHeader className="gap-2">
          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleBackToHome}
              className="h-8 -ml-2 gap-1.5 rounded-full px-2.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <HugeiconsIcon
                icon={ArrowLeft02Icon}
                strokeWidth={2}
                className="size-4"
              />
              <span>Kembali ke Beranda</span>
            </Button>
          </div>

          <div>
            <CardTitle
              id="pre-processing-title"
              className="text-xl font-semibold"
            >
              Get your video ready
            </CardTitle>
            <CardDescription className="text-xs">
              Pilih pengaturan agar Clipze dapat menemukan momen terbaik di video Anda.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          {/* Selected Video Info */}
          <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-input/20 p-2.5">
            {videoSource?.previewUrl ? (
              <video
                src={videoSource.previewUrl}
                className="size-14 shrink-0 rounded-md object-cover ring-1 ring-white/10 sm:size-16"
                muted
                playsInline
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex size-14 shrink-0 items-center justify-center rounded-md bg-linear-to-br from-sky-300 via-sky-400 to-blue-600 text-white ring-1 ring-white/10 sm:size-16"
              >
                <HugeiconsIcon
                  icon={videoSource?.type === "file" ? FileVideoIcon : Link01Icon}
                  className="size-6"
                />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{defaultTitle}</p>
              <p className="text-xs text-muted-foreground">
                {videoSource?.sizeFormatted
                  ? `Ukuran: ${videoSource.sizeFormatted}`
                  : videoSource?.url
                  ? videoSource.url
                  : "Video Sumber Siap"}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Spoken Language */}
            <Field className="gap-2">
              <FieldLabel
                htmlFor="spoken-language"
                className="text-xs font-semibold"
              >
                Spoken language
              </FieldLabel>
              <Controller
                control={control}
                name="language"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      if (val) field.onChange(val);
                    }}
                  >
                    <SelectTrigger
                      id="spoken-language"
                      aria-describedby="spoken-language-description"
                      className="w-full!"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {languageItems.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldDescription
                id="spoken-language-description"
                className="text-[11px]"
              >
                Bahasa ucapan untuk transkripsi AI.
              </FieldDescription>
            </Field>

            {/* Duration Preset */}
            <Field className="gap-2">
              <FieldLabel
                htmlFor="clip-duration"
                className="text-xs font-semibold"
              >
                Clip duration
              </FieldLabel>
              <Controller
                control={control}
                name="durationPreset"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      if (val) field.onChange(val);
                    }}
                  >
                    <SelectTrigger
                      id="clip-duration"
                      aria-describedby="clip-duration-description"
                      className="w-full!"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {durationItems.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldDescription
                id="clip-duration-description"
                className="text-[11px]"
              >
                Rentang durasi untuk setiap klip hasil.
              </FieldDescription>
            </Field>
          </div>

          {/* Aspect Ratio */}
          <FieldSet>
            <FieldLegend className="mb-0 text-xs font-semibold">
              Clip aspect ratio
            </FieldLegend>
            <Controller
              control={control}
              name="aspectRatio"
              render={({ field }) => (
                <RadioGroup
                  name="aspect-ratio"
                  value={field.value}
                  onValueChange={(val) => {
                    if (val) field.onChange(val);
                  }}
                  className="grid grid-cols-3 gap-2 sm:gap-3"
                >
                  {aspectRatioOptions.map((option) => (
                    <label
                      key={option.value}
                      htmlFor={`aspect-ratio-${option.value}`}
                      className="group flex h-full cursor-pointer flex-col gap-2 rounded-lg border border-border bg-input/20 p-1.5 transition-colors hover:border-muted-foreground/40 hover:bg-input/30 has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:shadow-[0_0_18px_-6px_var(--primary)] has-data-checked:ring-2 has-data-checked:ring-primary/20 sm:p-2"
                    >
                      <AspectRatioPreview ratio={option.value} />
                      <span className="flex items-center gap-2 text-xs font-medium">
                        <RadioGroupItem
                          id={`aspect-ratio-${option.value}`}
                          value={option.value}
                        />
                        {option.label}
                      </span>
                    </label>
                  ))}
                </RadioGroup>
              )}
            />
          </FieldSet>
        </CardContent>

        <CardFooter>
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="h-11 w-full rounded-full font-semibold"
          >
            <HugeiconsIcon
              icon={SparklesIcon}
              strokeWidth={2}
              className="size-4"
            />
            {isSubmitting ? "Memproses..." : "Find clips"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
