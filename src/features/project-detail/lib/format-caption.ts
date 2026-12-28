import type { ClipItem } from "../types";

const CLIP_SEPARATOR = "\n\n---\n\n";

export function hasCopyableCaption(
  clip: Pick<ClipItem, "caption" | "hashtags">,
): boolean {
  const caption = clip.caption?.trim();
  return Boolean(caption) || clip.hashtags.length > 0;
}

export function getClipCopyText(
  clip: Pick<ClipItem, "caption" | "hashtags">,
): string {
  const caption = clip.caption?.trim() ?? "";
  const hashtags = clip.hashtags.join(" ").trim();
  return [caption, hashtags].filter(Boolean).join("\n\n");
}

export function getAllCaptionsText(
  clips: ReadonlyArray<Pick<ClipItem, "caption" | "hashtags">>,
): string {
  return clips
    .map((clip) => getClipCopyText(clip))
    .filter(Boolean)
    .join(CLIP_SEPARATOR);
}
