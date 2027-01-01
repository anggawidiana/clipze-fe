import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  ArrowLeft02Icon,
  Megaphone01Icon,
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
import { ClipTemplatePreview } from "@/features/pre-processing/components/clip-template-preview";
import { FramingModePreview } from "@/features/pre-processing/components/framing-mode-preview";
import { SubtitlePresetPreview } from "@/features/pre-processing/components/subtitle-preset-preview";
import { useCreateJob } from "@/features/pre-processing/hooks/use-create-job";
import { useSourcePreview } from "@/features/pre-processing/hooks/use-source-preview";
import {
  createJobSchema,
  type CreateJobFormValues,
} from "@/features/pre-processing/schemas/create-job-schema";
import {
  formatCampaignDuration,
  getCampaignFeatureLabels,
} from "@/features/campaigns/lib/format";
import { useCampaignsQuery } from "@/hooks/use-campaigns-query";
import { useProjectCreation } from "@/hooks/use-project-creation";
import { getApiErrorMessage } from "@/lib/api-error";
import type {
  ClipTemplate,
  CreateJobInput,
  FramingMode,
  SubtitlePreset,
} from "@/types/job";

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

const framingModeOptions: ReadonlyArray<{
  value: FramingMode;
  label: string;
  description: string;
}> = [
  {
    value: "smart",
    label: "Smart reframe (otomatis)",
    description:
      "Mengikuti subjek. Shot lebar/dua orang ditampilkan utuh dengan latar blur.",
  },
  {
    value: "blur",
    label: "Latar blur",
    description:
      "Video ditampilkan utuh tanpa zoom; latar diisi versi blur dari video yang sama.",
  },
  {
    value: "pad",
    label: "Latar hitam",
    description: "Video ditampilkan utuh dengan bar hitam di sisi kosong.",
  },
];

const clipTemplateOptions: ReadonlyArray<{
  value: ClipTemplate;
  label: string;
  description: string;
}> = [
  {
    value: "none",
    label: "Tanpa template",
    description: "Klip tampil polos tanpa teks tambahan.",
  },
  {
    value: "title_card",
    label: "Title card putih",
    description:
      "Judul hook dari AI tampil di banner putih penuh di bagian atas video.",
  },
];

const subtitlePresetOptions: ReadonlyArray<{
  value: SubtitlePreset;
  label: string;
  description: string;
}> = [
  {
    value: "none",
    label: "Tanpa subtitle",
    description: "Klip tampil tanpa teks ucapan.",
  },
  {
    value: "bold",
    label: "Bold",
    description:
      "Huruf besar putih dengan outline tebal; kata yang sedang diucapkan disorot warna lime.",
  },
  {
    value: "clean",
    label: "Clean",
    description:
      "Huruf kalimat putih dengan outline tipis tanpa kotak dan tanpa sorotan kata.",
  },
  {
    value: "classic",
    label: "Classic",
    description:
      "Huruf kalimat putih di dalam kotak gelap transparan dan tanpa sorotan kata.",
  },
];

export function PreProcessingForm() {
  const navigate = useNavigate();
  const { videoSource } = useProjectCreation();
  const createJob = useCreateJob();
  const sourcePreviewQuery = useSourcePreview(
    videoSource?.type === "link" ? videoSource.url : undefined,
  );
  const [failedPreviewUrl, setFailedPreviewUrl] = useState<string | null>(null);
  const previewTitle = sourcePreviewQuery.data?.title?.trim();
  const previewThumbnailUrl = sourcePreviewQuery.data?.thumbnailUrl ?? undefined;
  const showPreviewThumbnail =
    Boolean(previewThumbnailUrl) && failedPreviewUrl !== previewThumbnailUrl;
  const {
    data: campaigns = [],
    isLoading: isCampaignsLoading,
    isError: isCampaignsError,
    error: campaignsError,
    refetch: refetchCampaigns,
  } = useCampaignsQuery();

  const { control, handleSubmit, watch, setValue } = useForm<CreateJobFormValues>({
    resolver: zodResolver(createJobSchema),
    defaultValues: {
      campaignId: null,
      language: "auto",
      durationPreset: "medium",
      aspectRatio: "9:16",
      framingMode: "smart",
      clipTemplate: "none",
      subtitlePreset: "bold",
    },
  });

  const campaignId = watch("campaignId");
  const clipTemplate = watch("clipTemplate");
  const selectedCampaign = campaignId
    ? campaigns.find((campaign) => campaign.id === campaignId) ?? null
    : null;
  const campaignItems = [
    { value: "none", label: "Tanpa campaign (pengaturan manual)" },
    ...campaigns.map((campaign) => ({
      value: campaign.id,
      label: `${campaign.name} (${formatCampaignDuration(
        campaign.minDurationSeconds,
        campaign.maxDurationSeconds,
      )})`,
    })),
  ];
  const selectedCampaignFeatureLabels = selectedCampaign
    ? getCampaignFeatureLabels({
        hasLogo: Boolean(selectedCampaign.logoUrl),
        hasPoster: Boolean(selectedCampaign.posterUrl),
        hasCta: Boolean(selectedCampaign.ctaText),
        ctaTiming: selectedCampaign.ctaTiming,
        captionMode: selectedCampaign.captionMode,
        hookMaxPercent: selectedCampaign.hookMaxPercent,
        checklistCount: selectedCampaign.postingChecklist.length,
      })
    : [];

  useEffect(() => {
    if (!videoSource) {
      navigate("/", { replace: true });
    }
  }, [navigate, videoSource]);

  useEffect(() => {
    if (
      campaignId &&
      !isCampaignsLoading &&
      !isCampaignsError &&
      !selectedCampaign
    ) {
      setValue("campaignId", null);
    }
  }, [
    campaignId,
    isCampaignsLoading,
    isCampaignsError,
    selectedCampaign,
    setValue,
  ]);

  function onSubmit(values: CreateJobFormValues) {
    if (!videoSource) {
      return;
    }

    const input: CreateJobInput = {
      sourceType: videoSource.type === "file" ? "file" : "url",
      file: videoSource.type === "file" ? videoSource.file : undefined,
      sourceUrl: videoSource.type === "link" ? videoSource.url : undefined,
      durationPreset: values.durationPreset,
      language: values.language,
      aspectRatio: values.aspectRatio,
      framingMode: values.framingMode,
      clipTemplate: values.clipTemplate,
      subtitlePreset: values.subtitlePreset,
      campaignId: values.campaignId,
    };

    createJob.mutate(input, {
      onSuccess: (job) => navigate(`/processing#${job.id}`),
      onError: () => {
        if (input.campaignId) {
          void refetchCampaigns();
        }
      },
    });
  }

  if (!videoSource) {
    return null;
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
                src={`${videoSource.previewUrl}#t=0.1`}
                className="size-14 shrink-0 rounded-md object-cover ring-1 ring-white/10 sm:size-16"
                muted
                playsInline
                preload="metadata"
              />
            ) : showPreviewThumbnail && previewThumbnailUrl ? (
              <img
                src={previewThumbnailUrl}
                alt=""
                className="size-14 shrink-0 rounded-md object-cover ring-1 ring-white/10 sm:size-16"
                onError={() => setFailedPreviewUrl(previewThumbnailUrl)}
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
              <p className="truncate text-sm font-medium">
                {previewTitle || videoSource.title}
              </p>
              <p className="text-xs text-muted-foreground">
                {videoSource.sizeFormatted
                  ? `Ukuran: ${videoSource.sizeFormatted}`
                  : videoSource.url
                  ? videoSource.url
                  : "Video Sumber Siap"}
              </p>
            </div>
          </div>

          {/* Campaign (opsional) */}
          <Field className="gap-2">
            <div className="flex items-center justify-between gap-2">
              <FieldLabel
                htmlFor="campaign"
                className="text-xs font-semibold"
              >
                Campaign (opsional)
              </FieldLabel>
              <Link
                to="/campaigns"
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-input/40 hover:text-foreground"
              >
                <HugeiconsIcon
                  icon={Megaphone01Icon}
                  strokeWidth={2}
                  className="size-3.5"
                />
                <span>Kelola Campaign</span>
              </Link>
            </div>
            <Controller
              control={control}
              name="campaignId"
              render={({ field }) => (
                <Select
                  items={campaignItems}
                  value={field.value ?? "none"}
                  onValueChange={(val) => {
                    if (val) {
                      field.onChange(val === "none" ? null : val);
                    }
                  }}
                >
                  <SelectTrigger
                    id="campaign"
                    aria-describedby="campaign-description"
                    className="w-full!"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="none">
                        Tanpa campaign (pengaturan manual)
                      </SelectItem>
                      {campaigns.map((campaign) => (
                        <SelectItem key={campaign.id} value={campaign.id}>
                          {campaign.name} (
                          {formatCampaignDuration(
                            campaign.minDurationSeconds,
                            campaign.maxDurationSeconds,
                          )}
                          )
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            />
            <FieldDescription
              id="campaign-description"
              className="text-[11px]"
            >
              Pilih campaign untuk memakai brief, durasi, hashtag, dan branding
              otomatis. Tanpa campaign, klip memakai pengaturan manual di
              bawah.
            </FieldDescription>

            {isCampaignsLoading && (
              <p className="text-[11px] text-muted-foreground">
                Memuat campaign...
              </p>
            )}

            {isCampaignsError && (
              <div
                role="alert"
                className="flex items-start justify-between gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-2.5 text-[11px] text-destructive"
              >
                <div className="flex items-start gap-2">
                  <HugeiconsIcon
                    icon={AlertCircleIcon}
                    strokeWidth={2}
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  <span>
                    Daftar campaign gagal dimuat.{" "}
                    {getApiErrorMessage(campaignsError)} Form tetap bisa
                    dikirim tanpa campaign.
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => void refetchCampaigns()}
                  className="h-6 shrink-0 rounded-full px-2 text-[11px]"
                >
                  Coba lagi
                </Button>
              </div>
            )}

            {!isCampaignsLoading &&
              !isCampaignsError &&
              campaigns.length === 0 && (
                <p className="text-[11px] text-muted-foreground">
                  Belum ada campaign.{" "}
                  <Link
                    to="/campaigns/new"
                    className="font-medium text-foreground underline underline-offset-2"
                  >
                    Buat campaign
                  </Link>
                </p>
              )}

            {selectedCampaign && (
              <div className="flex flex-col gap-2.5 rounded-lg border border-primary/20 bg-primary/5 p-3">
                <div className="flex items-center gap-2">
                  <HugeiconsIcon
                    icon={Megaphone01Icon}
                    strokeWidth={2}
                    className="size-4 shrink-0 text-primary"
                  />
                  <p className="min-w-0 truncate text-xs font-semibold">
                    {selectedCampaign.name}
                  </p>
                </div>
                <p className="text-xs font-medium">
                  Durasi klip:{" "}
                  {formatCampaignDuration(
                    selectedCampaign.minDurationSeconds,
                    selectedCampaign.maxDurationSeconds,
                  )}{" "}
                  (wajib)
                </p>
                {selectedCampaign.captionMode === "template" && (
                  <p className="text-[11px] text-muted-foreground">
                    Caption memakai template campaign.
                  </p>
                )}
                {selectedCampaign.requiredHashtags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-muted-foreground">
                      Hashtag wajib:
                    </span>
                    {selectedCampaign.requiredHashtags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-border/60 bg-background/60 px-2 py-0.5 text-[11px]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                {selectedCampaignFeatureLabels.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCampaignFeatureLabels.map((label) => (
                      <span
                        key={label}
                        className="rounded-full border border-border/60 bg-background/60 px-2 py-0.5 text-[11px] text-muted-foreground"
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Field>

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
                    items={languageItems}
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

            {/* Duration: preset for manual Jobs, campaign range when selected */}
            {selectedCampaign ? (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold">Clip duration</span>
                <div className="flex min-h-9 items-center rounded-4xl border border-primary/20 bg-primary/5 px-3 py-2 text-xs">
                  Durasi mengikuti campaign:{" "}
                  {formatCampaignDuration(
                    selectedCampaign.minDurationSeconds,
                    selectedCampaign.maxDurationSeconds,
                  )}
                  .
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Rentang durasi ketat; preset manual tidak dipakai.
                </p>
              </div>
            ) : (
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
                      items={durationItems}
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
            )}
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

          {/* Framing */}
          <FieldSet>
            <FieldLegend className="mb-0 text-xs font-semibold">
              Framing
            </FieldLegend>
            <Controller
              control={control}
              name="framingMode"
              render={({ field }) => (
                <RadioGroup
                  name="framing-mode"
                  value={field.value}
                  onValueChange={(val) => {
                    if (val) field.onChange(val);
                  }}
                  aria-describedby="framing-mode-description"
                  className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3"
                >
                  {framingModeOptions.map((option) => (
                    <label
                      key={option.value}
                      htmlFor={`framing-mode-${option.value}`}
                      className="group flex h-full cursor-pointer flex-col gap-2 rounded-lg border border-border bg-input/20 p-1.5 transition-colors hover:border-muted-foreground/40 hover:bg-input/30 has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:shadow-[0_0_18px_-6px_var(--primary)] has-data-checked:ring-2 has-data-checked:ring-primary/20 sm:p-2"
                    >
                      <FramingModePreview mode={option.value} />
                      <span className="flex items-center gap-2 text-xs font-medium">
                        <RadioGroupItem
                          id={`framing-mode-${option.value}`}
                          value={option.value}
                        />
                        {option.label}
                      </span>
                      <span className="text-[11px] leading-snug text-muted-foreground">
                        {option.description}
                      </span>
                    </label>
                  ))}
                </RadioGroup>
              )}
            />
            <FieldDescription
              id="framing-mode-description"
              className="text-[11px]"
            >
              Semua mode framing tidak mengubah durasi maupun audio klip.
            </FieldDescription>
          </FieldSet>

          {/* Clip template */}
          <FieldSet>
            <FieldLegend className="mb-0 text-xs font-semibold">
              Clip template
            </FieldLegend>
            <Controller
              control={control}
              name="clipTemplate"
              render={({ field }) => (
                <RadioGroup
                  name="clip-template"
                  value={field.value}
                  onValueChange={(val) => {
                    if (val) field.onChange(val);
                  }}
                  aria-describedby="clip-template-description"
                  className="grid grid-cols-2 gap-2 sm:gap-3"
                >
                  {clipTemplateOptions.map((option) => (
                    <label
                      key={option.value}
                      htmlFor={`clip-template-${option.value}`}
                      className="group flex h-full cursor-pointer flex-col gap-2 rounded-lg border border-border bg-input/20 p-1.5 transition-colors hover:border-muted-foreground/40 hover:bg-input/30 has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:shadow-[0_0_18px_-6px_var(--primary)] has-data-checked:ring-2 has-data-checked:ring-primary/20 sm:p-2"
                    >
                      <ClipTemplatePreview template={option.value} />
                      <span className="flex items-center gap-2 text-xs font-medium">
                        <RadioGroupItem
                          id={`clip-template-${option.value}`}
                          value={option.value}
                        />
                        {option.label}
                      </span>
                      <span className="text-[11px] leading-snug text-muted-foreground">
                        {option.description}
                      </span>
                    </label>
                  ))}
                </RadioGroup>
              )}
            />
            <FieldDescription
              id="clip-template-description"
              className="text-[11px]"
            >
              Template hanya dapat dipilih saat membuat klip baru.
            </FieldDescription>
            {selectedCampaign &&
              selectedCampaign.hookMaxPercent !== null &&
              clipTemplate === "title_card" && (
                <p className="text-[11px] leading-relaxed text-primary">
                  Hook title card dibatasi {selectedCampaign.hookMaxPercent}%
                  awal klip oleh campaign.
                </p>
              )}
          </FieldSet>

          {/* Subtitle */}
          <FieldSet>
            <FieldLegend className="mb-0 text-xs font-semibold">
              Subtitle
            </FieldLegend>
            <Controller
              control={control}
              name="subtitlePreset"
              render={({ field }) => (
                <RadioGroup
                  name="subtitle-preset"
                  value={field.value}
                  onValueChange={(val) => {
                    if (val) field.onChange(val);
                  }}
                  aria-describedby="subtitle-preset-description"
                  className="grid grid-cols-2 gap-2 sm:gap-3"
                >
                  {subtitlePresetOptions.map((option) => (
                    <label
                      key={option.value}
                      htmlFor={`subtitle-preset-${option.value}`}
                      className="group flex h-full cursor-pointer flex-col gap-2 rounded-lg border border-border bg-input/20 p-1.5 transition-colors hover:border-muted-foreground/40 hover:bg-input/30 has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:shadow-[0_0_18px_-6px_var(--primary)] has-data-checked:ring-2 has-data-checked:ring-primary/20 sm:p-2"
                    >
                      <SubtitlePresetPreview preset={option.value} />
                      <span className="flex items-center gap-2 text-xs font-medium">
                        <RadioGroupItem
                          id={`subtitle-preset-${option.value}`}
                          value={option.value}
                        />
                        {option.label}
                      </span>
                      <span className="text-[11px] leading-snug text-muted-foreground">
                        {option.description}
                      </span>
                    </label>
                  ))}
                </RadioGroup>
              )}
            />
            <FieldDescription
              id="subtitle-preset-description"
              className="text-[11px]"
            >
              Subtitle otomatis dari ucapan asli (Bahasa Indonesia/Inggris).
              Preset berlaku untuk semua klip dan tidak dapat diubah setelah
              Job dibuat. Saat CTA campaign aktif, subtitle bergeser ke atas
              CTA; saat poster tampil, subtitle disembunyikan.
            </FieldDescription>
          </FieldSet>

          {createJob.isError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
            >
              <HugeiconsIcon
                icon={AlertCircleIcon}
                strokeWidth={2}
                className="mt-0.5 size-4 shrink-0"
              />
              <span>{getApiErrorMessage(createJob.error)}</span>
            </div>
          )}
        </CardContent>

        <CardFooter>
          <Button
            type="submit"
            size="lg"
            disabled={createJob.isPending}
            className="h-11 w-full rounded-full font-semibold"
          >
            <HugeiconsIcon
              icon={SparklesIcon}
              strokeWidth={2}
              className="size-4"
            />
            {createJob.isPending ? "Memproses..." : "Find clips"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
