import { z } from "zod";

export const createJobSchema = z.object({
  campaignId: z.string().nullable(),
  language: z.enum(["auto", "id", "en"] as const),
  durationPreset: z.enum(["short", "medium", "long"] as const),
  aspectRatio: z.enum(["16:9", "9:16", "1:1"] as const),
  framingMode: z.enum(["pad", "smart", "blur"] as const),
  clipTemplate: z.enum(["none", "title_card"] as const),
  subtitlePreset: z.enum(["none", "bold", "clean", "classic"] as const),
});

export type CreateJobFormValues = z.infer<typeof createJobSchema>;
