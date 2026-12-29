export interface ParsedHashtags {
  tags: string[];
  invalid: string[];
}

export const MAX_REQUIRED_HASHTAGS = 10;
const HASHTAG_BODY_PATTERN = /^[\p{L}\p{N}\p{M}_]{1,30}$/u;

/**
 * Splits raw hashtag input on whitespace/commas/newlines, normalizes each
 * token the same way the API does (`#` prefix, NFKC, lowercase), and reports
 * tokens that are not valid hashtag bodies.
 */
export function parseHashtags(input: string): ParsedHashtags {
  const tokens = input
    .split(/[\s,]+/u)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
  const tags: string[] = [];
  const invalid: string[] = [];
  const seen = new Set<string>();

  for (const raw of tokens) {
    const body = raw
      .normalize("NFKC")
      .trim()
      .toLowerCase()
      .replace(/^#+/, "");

    if (!HASHTAG_BODY_PATTERN.test(body)) {
      invalid.push(raw);
      continue;
    }

    const tag = `#${body}`;

    if (seen.has(tag)) {
      continue;
    }

    seen.add(tag);
    tags.push(tag);
  }

  return { tags, invalid };
}
