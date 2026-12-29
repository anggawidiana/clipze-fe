import { z } from "zod";

import { parseHashtags } from "../lib/parse-hashtags";

export const MAX_CAMPAIGN_NAME_CHARS = 80;
export const MAX_CAMPAIGN_BRIEF_CHARS = 4000;
export const MIN_CAMPAIGN_DURATION_SECONDS = 5;
export const MAX_CAMPAIGN_DURATION_SECONDS = 180;
export const MAX_REQUIRED_HASHTAGS = 10;
export const MAX_CAPTION_TEMPLATE_CHARS = 1000;
export const MAX_CTA_CHARS = 160;
export const HOOK_MAX_PERCENT_MIN = 10;
export const HOOK_MAX_PERCENT_MAX = 100;
export const MAX_CHECKLIST_ITEMS = 10;
export const MAX_CHECKLIST_ITEM_CHARS = 200;
export const LOGO_MAX_MB = 5;
export const POSTER_MAX_MB = 10;

export const CAMPAIGN_FORM_MESSAGES = {
  nameRequired: "Nama campaign wajib diisi.",
  nameTooLong: `Nama campaign maksimal ${MAX_CAMPAIGN_NAME_CHARS} karakter.`,
  briefRequired: "Brief campaign wajib diisi.",
  briefTooLong: `Brief campaign maksimal ${MAX_CAMPAIGN_BRIEF_CHARS} karakter.`,
  durationRange: `Durasi campaign harus antara ${MIN_CAMPAIGN_DURATION_SECONDS} dan ${MAX_CAMPAIGN_DURATION_SECONDS} detik.`,
  durationOrder: "Durasi minimum harus lebih kecil dari durasi maksimum.",
  hashtag:
    "Hashtag wajib maksimal 10 dan hanya boleh berisi huruf, angka, atau underscore (maks 30 karakter).",
  captionTemplateRequired:
    "Template caption wajib diisi saat mode template dipilih.",
  captionTemplateTooLong: `Template caption maksimal ${MAX_CAPTION_TEMPLATE_CHARS} karakter.`,
  ctaTooLong: `Teks CTA maksimal ${MAX_CTA_CHARS} karakter.`,
  hookMaxPercent: `Batas hook harus antara ${HOOK_MAX_PERCENT_MIN} dan ${HOOK_MAX_PERCENT_MAX} persen.`,
  checklist: `Checklist posting maksimal ${MAX_CHECKLIST_ITEMS} item, masing-masing maksimal ${MAX_CHECKLIST_ITEM_CHARS} karakter.`,
} as const;

const ALLOWED_IMAGE_MIME_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const ALLOWED_IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp"] as const;

export function parseIntegerString(value: string): number | null {
  const trimmed = value.trim();

  if (!/^-?\d+$/.test(trimmed)) {
    return null;
  }

  const parsed = Number(trimmed);

  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function splitChecklistInput(input: string): string[] {
  return input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function durationFieldSchema() {
  return z.string().superRefine((value, ctx) => {
    const parsed = parseIntegerString(value);

    if (
      parsed === null ||
      parsed < MIN_CAMPAIGN_DURATION_SECONDS ||
      parsed > MAX_CAMPAIGN_DURATION_SECONDS
    ) {
      ctx.addIssue({
        code: "custom",
        message: CAMPAIGN_FORM_MESSAGES.durationRange,
      });
    }
  });
}

export const campaignFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, CAMPAIGN_FORM_MESSAGES.nameRequired)
      .max(MAX_CAMPAIGN_NAME_CHARS, CAMPAIGN_FORM_MESSAGES.nameTooLong),
    brief: z
      .string()
      .trim()
      .min(1, CAMPAIGN_FORM_MESSAGES.briefRequired)
      .max(MAX_CAMPAIGN_BRIEF_CHARS, CAMPAIGN_FORM_MESSAGES.briefTooLong),
    minDurationSeconds: durationFieldSchema(),
    maxDurationSeconds: durationFieldSchema(),
    hashtagsInput: z.string(),
    captionMode: z.enum(["ai", "template"] as const),
    captionTemplate: z.string(),
    ctaText: z.string(),
    ctaTiming: z.enum(["end", "full"] as const),
    hookLimitEnabled: z.boolean(),
    hookMaxPercent: z.string(),
    checklistInput: z.string(),
  })
  .superRefine((values, ctx) => {
    const min = parseIntegerString(values.minDurationSeconds);
    const max = parseIntegerString(values.maxDurationSeconds);

    if (min !== null && max !== null && min >= max) {
      ctx.addIssue({
        code: "custom",
        path: ["maxDurationSeconds"],
        message: CAMPAIGN_FORM_MESSAGES.durationOrder,
      });
    }

    const hashtags = parseHashtags(values.hashtagsInput);

    if (hashtags.invalid.length > 0) {
      ctx.addIssue({
        code: "custom",
        path: ["hashtagsInput"],
        message: `Hashtag tidak valid: ${
          hashtags.invalid[0].trim() || "(kosong)"
        }. Gunakan huruf, angka, atau underscore maksimal 30 karakter setelah #.`,
      });
    } else if (hashtags.tags.length > MAX_REQUIRED_HASHTAGS) {
      ctx.addIssue({
        code: "custom",
        path: ["hashtagsInput"],
        message: CAMPAIGN_FORM_MESSAGES.hashtag,
      });
    }

    if (values.captionMode === "template") {
      const template = values.captionTemplate.trim();

      if (!template) {
        ctx.addIssue({
          code: "custom",
          path: ["captionTemplate"],
          message: CAMPAIGN_FORM_MESSAGES.captionTemplateRequired,
        });
      } else if (template.length > MAX_CAPTION_TEMPLATE_CHARS) {
        ctx.addIssue({
          code: "custom",
          path: ["captionTemplate"],
          message: CAMPAIGN_FORM_MESSAGES.captionTemplateTooLong,
        });
      }
    }

    if (values.ctaText.trim().length > MAX_CTA_CHARS) {
      ctx.addIssue({
        code: "custom",
        path: ["ctaText"],
        message: CAMPAIGN_FORM_MESSAGES.ctaTooLong,
      });
    }

    if (values.hookLimitEnabled) {
      const percent = parseIntegerString(values.hookMaxPercent);

      if (
        percent === null ||
        percent < HOOK_MAX_PERCENT_MIN ||
        percent > HOOK_MAX_PERCENT_MAX
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["hookMaxPercent"],
          message: CAMPAIGN_FORM_MESSAGES.hookMaxPercent,
        });
      }
    }

    const checklistItems = splitChecklistInput(values.checklistInput);

    if (
      checklistItems.length > MAX_CHECKLIST_ITEMS ||
      checklistItems.some((item) => item.length > MAX_CHECKLIST_ITEM_CHARS)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["checklistInput"],
        message: CAMPAIGN_FORM_MESSAGES.checklist,
      });
    }
  });

export type CampaignFormValues = z.infer<typeof campaignFormSchema>;

export function validateCampaignImageFile(
  kind: "logo" | "poster",
  file: File,
): string | null {
  const label = kind === "logo" ? "logo" : "poster";
  const lowerName = file.name.toLowerCase();
  const extensionAllowed = ALLOWED_IMAGE_EXTENSIONS.some((extension) =>
    lowerName.endsWith(extension),
  );
  const mimeAllowed =
    file.type === "" || ALLOWED_IMAGE_MIME_TYPES.has(file.type);

  if (!extensionAllowed || !mimeAllowed) {
    return `Format ${label} tidak didukung. Gunakan PNG, JPG, atau WebP.`;
  }

  const maxMb = kind === "logo" ? LOGO_MAX_MB : POSTER_MAX_MB;

  if (file.size > maxMb * 1024 * 1024) {
    return `Ukuran ${label} maksimal ${maxMb} MB.`;
  }

  return null;
}
