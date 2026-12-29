import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  ArrowLeft02Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useCreateCampaign, useUpdateCampaign } from "@/hooks/use-campaigns-mutations";
import { getApiErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import type { Campaign, CampaignCaptionMode, CampaignCtaTiming } from "@/types/campaign";
import {
  buildCampaignPatch,
  campaignFormValuesToFields,
  getCampaignFormDefaults,
} from "../lib/campaign-form";
import { useObjectUrlPreview } from "../lib/asset-preview";
import { getCampaignAssetUrl } from "../lib/format";
import { parseHashtags } from "../lib/parse-hashtags";
import {
  MAX_CAMPAIGN_BRIEF_CHARS,
  MAX_CAPTION_TEMPLATE_CHARS,
  MAX_CHECKLIST_ITEMS,
  MAX_CTA_CHARS,
  MAX_REQUIRED_HASHTAGS,
  campaignFormSchema,
  splitChecklistInput,
  validateCampaignImageFile,
  type CampaignFormValues,
} from "../schemas/campaign-form-schema";
import { AssetUploadField } from "./asset-upload-field";

const IMAGE_ACCEPT = ".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp";

const captionModeOptions: ReadonlyArray<{
  value: CampaignCaptionMode;
  label: string;
  description: string;
}> = [
  {
    value: "ai",
    label: "Caption AI (mengikuti brief)",
    description: "AI menulis caption posting dari brief dan isi klip.",
  },
  {
    value: "template",
    label: "Template caption",
    description: "Caption posting memakai template tetap dengan hook AI.",
  },
];

const ctaTimingOptions: ReadonlyArray<{
  value: CampaignCtaTiming;
  label: string;
}> = [
  { value: "end", label: "4 detik terakhir" },
  { value: "full", label: "Sepanjang video" },
];

interface CampaignFormProps {
  campaign?: Campaign;
}

export function CampaignForm({ campaign }: CampaignFormProps) {
  const navigate = useNavigate();
  const isEdit = Boolean(campaign);
  const createCampaign = useCreateCampaign();
  const updateCampaign = useUpdateCampaign();

  const {
    control,
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues: getCampaignFormDefaults(campaign),
  });

  const brief = watch("brief");
  const hashtagsInput = watch("hashtagsInput");
  const captionMode = watch("captionMode");
  const captionTemplate = watch("captionTemplate");
  const ctaText = watch("ctaText");
  const ctaTiming = watch("ctaTiming");
  const hookLimitEnabled = watch("hookLimitEnabled");
  const checklistInput = watch("checklistInput");

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [removePoster, setRemovePoster] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [posterError, setPosterError] = useState<string | null>(null);

  const logoPreview = useObjectUrlPreview(logoFile);
  const posterPreview = useObjectUrlPreview(posterFile);

  const existingLogoUrl = campaign
    ? getCampaignAssetUrl(campaign.logoUrl, campaign.updatedAt) ?? null
    : null;
  const existingPosterUrl = campaign
    ? getCampaignAssetUrl(campaign.posterUrl, campaign.updatedAt) ?? null
    : null;
  const logoSrc = logoPreview ?? (removeLogo ? null : existingLogoUrl);
  const posterSrc = posterPreview ?? (removePoster ? null : existingPosterUrl);
  const hasExistingLogo = Boolean(existingLogoUrl && !removeLogo);
  const hasExistingPoster = Boolean(existingPosterUrl && !removePoster);

  const parsedHashtags = useMemo(
    () => parseHashtags(hashtagsInput),
    [hashtagsInput],
  );
  const checklistItems = splitChecklistInput(checklistInput);
  const captionPreview = useMemo(() => {
    if (captionMode !== "template") {
      return "";
    }

    const template = captionTemplate.trim();

    return template ? template.replaceAll("{hook}", "Contoh hook dari AI") : "";
  }, [captionMode, captionTemplate]);

  const mutationError = isEdit ? updateCampaign.error : createCampaign.error;
  const isPending = isEdit
    ? updateCampaign.isPending
    : createCampaign.isPending;

  function handleSelectLogo(file: File) {
    const message = validateCampaignImageFile("logo", file);

    if (message) {
      setLogoError(message);
      return;
    }

    setLogoError(null);
    setLogoFile(file);
    setRemoveLogo(false);
  }

  function handleRemoveLogo() {
    setLogoFile(null);
    setLogoError(null);
    setRemoveLogo(Boolean(campaign?.logoUrl));
  }

  function handleSelectPoster(file: File) {
    const message = validateCampaignImageFile("poster", file);

    if (message) {
      setPosterError(message);
      return;
    }

    setPosterError(null);
    setPosterFile(file);
    setRemovePoster(false);
  }

  function handleRemovePoster() {
    setPosterFile(null);
    setPosterError(null);
    setRemovePoster(Boolean(campaign?.posterUrl));
  }

  async function onSubmit(values: CampaignFormValues) {
    if (campaign) {
      const patch = buildCampaignPatch(campaign, values);

      if (logoFile) {
        patch.logo = logoFile;
      } else if (removeLogo && campaign.logoUrl) {
        patch.removeLogo = true;
      }

      if (posterFile) {
        patch.poster = posterFile;
      } else if (removePoster && campaign.posterUrl) {
        patch.removePoster = true;
      }

      if (Object.keys(patch).length === 0) {
        navigate("/campaigns");
        return;
      }

      updateCampaign.reset();

      try {
        await updateCampaign.mutateAsync({ id: campaign.id, input: patch });
        navigate("/campaigns");
      } catch {
        // Error state is surfaced from the mutation below.
      }

      return;
    }

    const fields = campaignFormValuesToFields(values);

    createCampaign.reset();

    try {
      await createCampaign.mutateAsync({
        ...fields,
        logo: logoFile,
        poster: posterFile,
      });
      navigate("/campaigns");
    } catch {
      // Error state is surfaced from the mutation below.
    }
  }

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="flex flex-col gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => navigate("/campaigns")}
          className="-ml-2.5 h-8 gap-1.5 self-start rounded-full px-2.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <HugeiconsIcon
            icon={ArrowLeft02Icon}
            strokeWidth={2}
            className="size-4"
          />
          <span>Kembali ke Campaigns</span>
        </Button>
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {isEdit ? "Edit campaign" : "Campaign baru"}
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Semua aturan di sini dipakai otomatis untuk setiap video yang
            memilih campaign ini.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 sm:gap-5"
        noValidate
      >
        {/* 1. Info campaign */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Info campaign
            </CardTitle>
            <CardDescription className="text-xs">
              Nama dan brief yang menjadi acuan AI saat memilih momen dan
              menulis caption.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Field className="gap-2" data-invalid={Boolean(errors.name)}>
              <FieldLabel
                htmlFor="campaign-name"
                className="text-xs font-semibold"
              >
                Nama campaign
              </FieldLabel>
              <Input
                id="campaign-name"
                placeholder="Contoh: David Noah – TikTok only"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
              />
              <FieldError>{errors.name?.message}</FieldError>
            </Field>

            <Field className="gap-2" data-invalid={Boolean(errors.brief)}>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel
                  htmlFor="campaign-brief"
                  className="text-xs font-semibold"
                >
                  Brief campaign
                </FieldLabel>
                <span
                  className={cn(
                    "font-mono text-[11px] text-muted-foreground",
                    brief.length > MAX_CAMPAIGN_BRIEF_CHARS && "text-destructive",
                  )}
                >
                  {brief.length}/{MAX_CAMPAIGN_BRIEF_CHARS}
                </span>
              </div>
              <Textarea
                id="campaign-brief"
                placeholder={
                  "Fokus:\nAngle/hook:\nWajib disampaikan:\nHindari:\nGaya caption:"
                }
                aria-invalid={Boolean(errors.brief)}
                className="min-h-40"
                {...register("brief")}
              />
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Brief dipakai AI untuk memilih momen dan menulis hook, judul,
                serta caption. Aturan format Clipze tetap berlaku.
              </p>
              <FieldError>{errors.brief?.message}</FieldError>
            </Field>
          </CardContent>
        </Card>

        {/* 2. Durasi klip */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Durasi klip
            </CardTitle>
            <CardDescription className="text-xs">
              Rentang durasi wajib untuk setiap klip (5–180 detik).
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                className="gap-2"
                data-invalid={Boolean(errors.minDurationSeconds)}
              >
                <FieldLabel
                  htmlFor="campaign-min-duration"
                  className="text-xs font-semibold"
                >
                  Durasi minimum (detik)
                </FieldLabel>
                <Input
                  id="campaign-min-duration"
                  type="number"
                  inputMode="numeric"
                  min={5}
                  max={180}
                  step={1}
                  aria-invalid={Boolean(errors.minDurationSeconds)}
                  {...register("minDurationSeconds")}
                />
                <FieldError>{errors.minDurationSeconds?.message}</FieldError>
              </Field>

              <Field
                className="gap-2"
                data-invalid={Boolean(errors.maxDurationSeconds)}
              >
                <FieldLabel
                  htmlFor="campaign-max-duration"
                  className="text-xs font-semibold"
                >
                  Durasi maksimum (detik)
                </FieldLabel>
                <Input
                  id="campaign-max-duration"
                  type="number"
                  inputMode="numeric"
                  min={5}
                  max={180}
                  step={1}
                  aria-invalid={Boolean(errors.maxDurationSeconds)}
                  {...register("maxDurationSeconds")}
                />
                <FieldError>{errors.maxDurationSeconds?.message}</FieldError>
              </Field>
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Klip hanya dibuat dalam rentang ini, tanpa toleransi. Contoh:
              30–90 detik.
            </p>
          </CardContent>
        </Card>

        {/* 3. Hashtag wajib */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Hashtag wajib
            </CardTitle>
            <CardDescription className="text-xs">
              Opsional, maksimal {MAX_REQUIRED_HASHTAGS} hashtag.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Field
              className="gap-2"
              data-invalid={Boolean(errors.hashtagsInput)}
            >
              <FieldLabel
                htmlFor="campaign-hashtags"
                className="text-xs font-semibold"
              >
                Daftar hashtag
              </FieldLabel>
              <Textarea
                id="campaign-hashtags"
                placeholder="#davidnoah #fortiscircle"
                aria-invalid={Boolean(errors.hashtagsInput)}
                className="min-h-20"
                {...register("hashtagsInput")}
              />
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Selalu ditambahkan ke setiap klip, digabung dengan hashtag AI
                maksimal 10. Pisahkan dengan spasi, koma, atau baris baru.
              </p>
              {parsedHashtags.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {parsedHashtags.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-border/60 bg-input/30 px-2 py-0.5 text-[11px] text-foreground/80"
                    >
                      {tag}
                    </span>
                  ))}
                  <span
                    className={cn(
                      "font-mono text-[11px] text-muted-foreground",
                      parsedHashtags.tags.length > MAX_REQUIRED_HASHTAGS &&
                        "text-destructive",
                    )}
                  >
                    {parsedHashtags.tags.length}/{MAX_REQUIRED_HASHTAGS}
                  </span>
                </div>
              )}
              <FieldError>{errors.hashtagsInput?.message}</FieldError>
            </Field>
          </CardContent>
        </Card>

        {/* 4. Caption */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Caption</CardTitle>
            <CardDescription className="text-xs">
              Caption posting per klip. Tetap read-only di halaman hasil.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Controller
              control={control}
              name="captionMode"
              render={({ field }) => (
                <RadioGroup
                  name="caption-mode"
                  value={field.value}
                  onValueChange={(value) => {
                    if (value) field.onChange(value);
                  }}
                  className="grid gap-2 sm:grid-cols-2"
                >
                  {captionModeOptions.map((option) => (
                    <label
                      key={option.value}
                      htmlFor={`caption-mode-${option.value}`}
                      className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-input/20 p-2.5 transition-colors hover:border-muted-foreground/40 hover:bg-input/30 has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:ring-2 has-data-checked:ring-primary/20"
                    >
                      <RadioGroupItem
                        id={`caption-mode-${option.value}`}
                        value={option.value}
                        className="mt-0.5"
                      />
                      <span className="flex flex-col gap-1">
                        <span className="text-xs font-medium">
                          {option.label}
                        </span>
                        <span className="text-[11px] leading-snug text-muted-foreground">
                          {option.description}
                        </span>
                      </span>
                    </label>
                  ))}
                </RadioGroup>
              )}
            />

            {captionMode === "template" && (
              <>
                <Field
                  className="gap-2"
                  data-invalid={Boolean(errors.captionTemplate)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <FieldLabel
                      htmlFor="campaign-caption-template"
                      className="text-xs font-semibold"
                    >
                      Template caption
                    </FieldLabel>
                    <span
                      className={cn(
                        "font-mono text-[11px] text-muted-foreground",
                        captionTemplate.length > MAX_CAPTION_TEMPLATE_CHARS &&
                          "text-destructive",
                      )}
                    >
                      {captionTemplate.length}/{MAX_CAPTION_TEMPLATE_CHARS}
                    </span>
                  </div>
                  <Textarea
                    id="campaign-caption-template"
                    placeholder={"{hook}\n\nSimak lengkapnya di podcast kami."}
                    aria-invalid={Boolean(errors.captionTemplate)}
                    className="min-h-28"
                    {...register("captionTemplate")}
                  />
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    Gunakan {"{hook}"} untuk menyisipkan hook AI, mis.
                    &quot;{"{hook}"}
                    {"\n\n"}Simak lengkapnya di podcast kami.&quot; Hook
                    otomatis dibuat walau title card tidak dipakai. Baris baru
                    dan emoji dipertahankan.
                  </p>
                  <FieldError>{errors.captionTemplate?.message}</FieldError>
                </Field>

                <div className="rounded-xl border border-border/60 bg-input/20 p-3">
                  <p className="mb-1 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                    Pratinjau caption
                  </p>
                  <p className="text-xs leading-relaxed break-words whitespace-pre-line text-foreground/90">
                    {captionPreview || "Template masih kosong."}
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* 5. Branding visual */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Branding visual
            </CardTitle>
            <CardDescription className="text-xs">
              Logo, poster, dan teks CTA ditambahkan otomatis ke video klip.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <AssetUploadField
                id="campaign-logo"
                label="Logo"
                helper="PNG, JPG, atau WebP, maksimal 5 MB. Tampil di pojok atas semua klip. Pojok kiri/kanan dipilih otomatis agar tidak menutupi wajah."
                accept={IMAGE_ACCEPT}
                previewUrl={logoSrc}
                fileName={logoFile?.name ?? null}
                hasExisting={hasExistingLogo}
                error={logoError}
                onSelectFile={handleSelectLogo}
                onRemove={handleRemoveLogo}
              />

              <AssetUploadField
                id="campaign-poster"
                label="Poster"
                helper="PNG, JPG, atau WebP, maksimal 10 MB. Tampil penuh di 4 detik terakhir setiap klip (end card)."
                accept={IMAGE_ACCEPT}
                previewUrl={posterSrc}
                fileName={posterFile?.name ?? null}
                hasExisting={hasExistingPoster}
                error={posterError}
                onSelectFile={handleSelectPoster}
                onRemove={handleRemovePoster}
              />
            </div>

            <Field className="gap-2" data-invalid={Boolean(errors.ctaText)}>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel
                  htmlFor="campaign-cta"
                  className="text-xs font-semibold"
                >
                  Teks CTA (opsional)
                </FieldLabel>
                <span
                  className={cn(
                    "font-mono text-[11px] text-muted-foreground",
                    ctaText.length > MAX_CTA_CHARS && "text-destructive",
                  )}
                >
                  {ctaText.length}/{MAX_CTA_CHARS}
                </span>
              </div>
              <Input
                id="campaign-cta"
                placeholder="Cek Fortis Circle di bio"
                aria-invalid={Boolean(errors.ctaText)}
                {...register("ctaText")}
              />
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Teks overlay di video. Emoji tidak didukung.
              </p>
              <FieldError>{errors.ctaText?.message}</FieldError>
            </Field>

            {ctaText.trim().length > 0 && (
              <Controller
                control={control}
                name="ctaTiming"
                render={({ field }) => (
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold">
                      Waktu tampil CTA
                    </span>
                    <RadioGroup
                      name="cta-timing"
                      value={field.value}
                      onValueChange={(value) => {
                        if (value) field.onChange(value);
                      }}
                      className="grid grid-cols-2 gap-2"
                    >
                      {ctaTimingOptions.map((option) => (
                        <label
                          key={option.value}
                          htmlFor={`cta-timing-${option.value}`}
                          className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-input/20 p-2.5 text-xs font-medium transition-colors hover:border-muted-foreground/40 hover:bg-input/30 has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:ring-2 has-data-checked:ring-primary/20"
                        >
                          <RadioGroupItem
                            id={`cta-timing-${option.value}`}
                            value={option.value}
                          />
                          {option.label}
                        </label>
                      ))}
                    </RadioGroup>
                    <p className="text-[11px] leading-relaxed text-muted-foreground">
                      {ctaTiming === "full"
                        ? "CTA tampil di posisi bawah sepanjang video."
                        : "CTA tampil di posisi bawah pada 4 detik terakhir."}
                    </p>
                  </div>
                )}
              />
            )}

            <div className="flex flex-col gap-3 rounded-xl border border-border/60 bg-input/20 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold">Batas hook title card</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                    Hanya berlaku bila Job memakai template Title card putih.
                    Banner hook tampil di persentase awal durasi klip.
                  </p>
                </div>
                <Controller
                  control={control}
                  name="hookLimitEnabled"
                  render={({ field }) => (
                    <Button
                      type="button"
                      role="switch"
                      aria-checked={field.value}
                      variant={field.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => field.onChange(!field.value)}
                      className="h-8 shrink-0 gap-1.5 rounded-full px-3 text-xs"
                    >
                      {field.value && (
                        <HugeiconsIcon
                          icon={Tick02Icon}
                          strokeWidth={2}
                          className="size-3.5"
                        />
                      )}
                      <span>
                        {field.value ? "Batasi hook aktif" : "Batasi hook"}
                      </span>
                    </Button>
                  )}
                />
              </div>

              {hookLimitEnabled && (
                <Field
                  className="gap-2"
                  data-invalid={Boolean(errors.hookMaxPercent)}
                >
                  <FieldLabel
                    htmlFor="campaign-hook-max"
                    className="text-xs font-semibold"
                  >
                    Persentase awal klip (%)
                  </FieldLabel>
                  <div className="flex items-center gap-2">
                    <Input
                      id="campaign-hook-max"
                      type="number"
                      inputMode="numeric"
                      min={10}
                      max={100}
                      step={1}
                      aria-invalid={Boolean(errors.hookMaxPercent)}
                      className="max-w-32"
                      {...register("hookMaxPercent")}
                    />
                    <span className="text-xs text-muted-foreground">
                      % dari durasi klip (10–100)
                    </span>
                  </div>
                  <FieldError>{errors.hookMaxPercent?.message}</FieldError>
                </Field>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 6. Checklist posting */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Checklist posting
            </CardTitle>
            <CardDescription className="text-xs">
              Pengingat manual sebelum posting. Maksimal {MAX_CHECKLIST_ITEMS}{" "}
              item, satu item per baris.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Field
              className="gap-2"
              data-invalid={Boolean(errors.checklistInput)}
            >
              <div className="flex items-center justify-between gap-2">
                <FieldLabel
                  htmlFor="campaign-checklist"
                  className="text-xs font-semibold"
                >
                  Item checklist
                </FieldLabel>
                <span
                  className={cn(
                    "font-mono text-[11px] text-muted-foreground",
                    checklistItems.length > MAX_CHECKLIST_ITEMS &&
                      "text-destructive",
                  )}
                >
                  {checklistItems.length}/{MAX_CHECKLIST_ITEMS} item
                </span>
              </div>
              <Textarea
                id="campaign-checklist"
                placeholder={
                  "Tag akun @davidnoah\nPasang link di bio\nBalas komentar 1 jam pertama"
                }
                aria-invalid={Boolean(errors.checklistInput)}
                className="min-h-28"
                {...register("checklistInput")}
              />
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Ditampilkan sebagai checklist read-only di halaman hasil klip.
                Clipze tidak mengubah bio atau memposting otomatis.
              </p>
              <FieldError>{errors.checklistInput?.message}</FieldError>
            </Field>
          </CardContent>
        </Card>

        {mutationError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
          >
            <HugeiconsIcon
              icon={AlertCircleIcon}
              strokeWidth={2}
              className="mt-0.5 size-4 shrink-0"
            />
            <span>{getApiErrorMessage(mutationError)}</span>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isPending}
            onClick={() => navigate("/campaigns")}
            className="h-10 rounded-full px-5 text-sm sm:h-11"
          >
            Batal
          </Button>
          <Button
            type="submit"
            size="lg"
            disabled={isPending}
            className="h-10 gap-1.5 rounded-full px-5 text-sm font-semibold sm:h-11"
          >
            {isPending
              ? "Menyimpan..."
              : isEdit
                ? "Simpan perubahan"
                : "Simpan campaign"}
          </Button>
        </div>

        <p className="text-[11px] text-muted-foreground">
          Perubahan campaign tidak mengubah proyek yang sudah dibuat.
        </p>
      </form>
    </div>
  );
}
