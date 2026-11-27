import { HugeiconsIcon } from "@hugeicons/react";
import { SparklesIcon } from "@hugeicons/core-free-icons";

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

export function PreProcessingForm() {
  return (
    <form
      aria-labelledby="pre-processing-title"
      className="w-full max-w-lg"
      onSubmit={(event) => event.preventDefault()}
    >
      <Card className="w-full rounded-[1rem]! [--card-spacing:1rem] sm:[--card-spacing:1.5rem]">
        <CardHeader>
          <CardTitle
            id="pre-processing-title"
            className="text-xl font-semibold"
          >
            Get your video ready
          </CardTitle>
          <CardDescription className="text-xs">
            Choose your settings so Clipze can find the best moments in your
            video.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          <div className="flex items-center gap-3 rounded-sm border border-border/60 bg-input/20 p-2.5">
            <div
              aria-hidden="true"
              className="size-14 shrink-0 rounded-sm bg-linear-to-br from-sky-300 via-sky-400 to-blue-600 ring-1 ring-white/10 sm:size-16"
            />
            <p className="min-w-0 flex-1 truncate text-sm font-medium">
              Kenapa Mereka Bersatu Sih_!!!
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field className="gap-2">
              <FieldLabel
                htmlFor="spoken-language"
                className="text-xs font-semibold"
              >
                Spoken language
              </FieldLabel>
              <Select
                items={languageItems}
                defaultValue="auto"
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
                      <SelectItem
                        key={item.value}
                        value={item.value}
                      >
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldDescription
                id="spoken-language-description"
                className="text-[11px]"
              >
                Bahasa ucapan untuk transkripsi Whisper.
              </FieldDescription>
            </Field>

            <Field className="gap-2">
              <FieldLabel
                htmlFor="clip-duration"
                className="text-xs font-semibold"
              >
                Clip duration
              </FieldLabel>
              <Select
                items={durationItems}
                defaultValue="medium"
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
                      <SelectItem
                        key={item.value}
                        value={item.value}
                      >
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldDescription
                id="clip-duration-description"
                className="text-[11px]"
              >
                Rentang durasi untuk setiap klip hasil.
              </FieldDescription>
            </Field>
          </div>

          <FieldSet>
            <FieldLegend className="mb-0 text-xs font-semibold">
              Clip aspect ratio
            </FieldLegend>
            <RadioGroup
              name="aspect-ratio"
              defaultValue="16:9"
              className="grid grid-cols-3 gap-2 sm:gap-3"
            >
              {aspectRatioOptions.map((option) => (
                <label
                  key={option.value}
                  htmlFor={`aspect-ratio-${option.value}`}
                  className="group flex h-full cursor-pointer flex-col gap-2 rounded-sm border border-border bg-input/20 p-1.5 transition-colors hover:border-muted-foreground/40 hover:bg-input/30 has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:shadow-[0_0_18px_-6px_var(--primary)] has-data-checked:ring-2 has-data-checked:ring-primary/20 sm:p-2"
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
          </FieldSet>
        </CardContent>

        <CardFooter>
          <Button
            type="button"
            size="lg"
            className="h-11 w-full rounded-full font-semibold"
          >
            <HugeiconsIcon
              icon={SparklesIcon}
              strokeWidth={2}
              className="size-4"
            />
            Find clips
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
