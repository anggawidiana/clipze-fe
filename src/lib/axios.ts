import axios from "axios";

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

/**
 * Base URL of the NestJS REST API, including the `/api` prefix.
 * Example: `http://localhost:3000/api`.
 */
export const API_BASE_URL = (configuredBaseUrl || "http://localhost:3000/api").replace(
  /\/+$/,
  "",
);

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json",
  },
});

/**
 * The backend returns root-relative media URLs such as
 * `/api/jobs/<id>/clips/<clipId>/stream`. Browsers resolve those against the
 * frontend origin, so media URLs must be converted to absolute backend URLs.
 */
export function resolveApiUrl(
  path: string | null | undefined,
): string | undefined {
  if (!path) {
    return undefined;
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const base = new URL(API_BASE_URL, window.location.origin);

  if (path.startsWith("/")) {
    return `${base.origin}${path}`;
  }

  return `${API_BASE_URL}/${path.replace(/^\/+/, "")}`;
}
