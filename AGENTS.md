# AGENTS.md

This repository contains the Clipze frontend. Read this file before making changes.

## Project

- Project: Clipze Frontend (`clipze-fe`).
- Scope: Frontend repository only. The backend API and media processing worker are maintained separately in `clipze-be` and must not be implemented in this repository.
- Architecture source of truth: follow the approved [Clipze PRD](https://github.com/anggawidiana/clipze-docs/blob/master/docs/prd.md) and `ARCHITECTURE.md`. If this file conflicts with either, stop and ask for clarification rather than choosing an interpretation.
- Application framework: React 19 with Vite and TypeScript.
- Styling and UI: Tailwind CSS v4 and shadcn/ui (Base Maia style, Hugeicons `@hugeicons/react`, Bricolage Grotesque, Lora, and IBM Plex Mono fonts).
- Routing: React Router (Data Mode).
- Server state and HTTP client: TanStack Query and Axios.
- Local state: React component state (`useState`) and React Context when cross-component state is needed. Do not introduce Redux, Zustand, or other global client-state management libraries into the MVP.
- Form management and validation: React Hook Form with Zod (planned in architecture). Do not assume `react-hook-form` or `zod` are already installed in `package.json`; inspect the repository before using them.
- Testing setup: Vitest and React Testing Library (planned in architecture). Do not assume they are already configured or installed; inspect the repository before using them.
- External communication: Communicate with the NestJS backend exclusively via REST API (`VITE_API_BASE_URL`).
- Do not introduce user accounts/authentication, project search/filtering, a manual subtitle editor, manual video editing controls, client-side video processing, or direct calls to the Python Worker into the MVP unless the PRD is explicitly revised. Subtitle support is limited to the approved fixed automatic preset option below (PRD v2.3, US-28).

## Repository structure and boundaries

- `public/`: static assets served directly.
- `src/app/`: application-level routing (`router.tsx`), providers (`providers.tsx`), and layouts (`layouts/main-layout.tsx`, `layouts/standalone-layout.tsx`).
- `src/components/ui/`: shadcn/ui components.
- `src/features/`: feature-specific folders (`home/`, `pre-processing/`, `projects/`, `processing/`, `project-detail/`, `campaigns/`). Each feature encapsulates its own components, hooks, services, schemas, and pages. Shared campaign query/mutation hooks live in `src/hooks/use-campaigns-*.ts`, campaign types in `src/types/campaign.ts`, and the campaign API client in `src/services/campaigns-service.ts`.
- `src/hooks/`: shared custom hooks used across multiple features.
- `src/lib/`: shared library configurations and utilities, including Axios client setup, TanStack Query client (`query-client.ts`), and helper utilities (`utils.ts`).
- `src/services/`: API services shared across features, if genuinely needed.
- `src/types/`: TypeScript type definitions shared across features, if genuinely needed.
- `src/App.tsx`, `src/main.tsx`, `src/index.css`: application entry points and global styling.
- Feature-local code should remain inside its feature directory unless it is genuinely shared across multiple features. Do not create empty placeholder directories solely to match architectural diagrams.
- Keep the frontend responsible for UI presentation, client-side input validation, submitting Job requests, displaying progress/status via polling, rendering video previews, download actions, and delete confirmation UI.
- Do not access backend storage paths or local filesystem directories directly from browser code.
- Do not communicate directly with the Python Worker; all Job actions and queries must go through the NestJS REST API.
- Do not add unrelated applications, state libraries, or external services without approval.

## Commands

Run frontend commands from the `clipze-fe/` directory. These commands are taken from the current `clipze-fe/package.json`.

| Task | Command |
| --- | --- |
| Install dependencies | `npm install` |
| Dev server | `npm run dev` |
| Build (typecheck + bundle) | `npm run build` |
| Lint | `npm run lint` |
| Preview production build | `npm run preview` |

- The frontend project currently uses npm, Vite, TypeScript, and Oxlint.
- Note that `npm run build` runs `tsc -b && vite build`, which validates TypeScript project types during build.
- There are no `test`, `test:watch`, `format`, or `typecheck` scripts in the current `clipze-fe/package.json`. Do not invent or document scripts like `npm run test` or `npm run typecheck` until they are formally added.
- Inspect `package.json` before running or assuming any scripts exist.
- Add shadcn components using the shadcn CLI according to project conventions (`components.json`), without silently adding unneeded external packages.

## Product and architecture rules

- Routes and layouts follow `clipze-fe/ARCHITECTURE.md`:
  - `/` (Home): Main Layout (includes primary navigation sidebar).
  - `/projects` (My Projects): Main Layout (includes primary navigation sidebar).
  - `/campaigns` (Campaigns list): Main Layout (sidebar "Campaigns" entry with `Megaphone01Icon`).
  - `/campaigns/new` (Create Campaign): Main Layout.
  - `/campaigns/:id/edit` (Edit Campaign): Main Layout.
  - `/processing#<job-id>` (Processing): Standalone Layout (no sidebar; provides "Back to Home" navigation action).
  - `/projects/:id` (Project Detail / Results): Standalone Layout (no sidebar; provides "Back to Projects" and "New Project" actions).
- Route `/processing#<job-id>` uses the URL hash to retain the Job ID across page refreshes. On load or refresh, read the Job ID from the hash and resume tracking; do not submit a new upload simply because the page refreshed. Navigating away from Processing must not cancel the Job.
- Home feature:
  - Supports video file input (file picker or drag-and-drop) and public video URL input.
  - Displays selected file name and file size in MB.
  - Note: the option controls actually live in the Pre-processing feature (`src/features/pre-processing/`), which collects these before `POST /api/jobs`.
  - Processing options:
    - Campaign (optional, PRD v2.2/US-27): "Tanpa campaign (pengaturan manual)" [default] or a campaign from `GET /api/campaigns`. When a campaign is selected, hide the duration preset, show the campaign's strict duration range, required hashtags, and active feature labels, explain the `title_card` hook limit when `hookMaxPercent` is set, send `campaignId` instead of `durationSeconds` on `POST /api/jobs`, and never add campaign-only fields to this form. A stale `campaignId` not present in the loaded campaign list is cleared to `null`; a failed campaign list load must not block a non-campaign Job; refetch campaigns when submission fails while a campaign is selected.
    - Duration preset: Short (15–30s), Medium (30–60s) [default], Long (60–90s). Hidden and not sent when a campaign is selected.
    - Language: Auto [default], Indonesian (`id`), English (`en`).
    - Aspect ratio: `16:9`, `9:16`, `1:1`.
    - Framing mode: `smart` (Smart reframe otomatis) [default], `blur` (Latar blur — full frame without zoom over a blurred background), `pad` (Latar hitam).
    - Clip template: `none` (Tanpa template) [default], `title_card` (Title card putih) — automatic AI hook banner at the top; no position, color, font, or manual text controls.
    - Subtitle preset (PRD v2.3, US-28): `none` (Tanpa subtitle), `bold` (Bold) [default], `clean` (Clean), `classic` (Classic) — fixed automatic subtitle styles selected per Job. Rendered in a "Subtitle" section after "Clip template" as radio cards with illustrative fixed mockups (`SubtitlePresetPreview`, no interactive controls) and Indonesian descriptions. Send as `subtitlePreset` for upload and URL Jobs, including campaign Jobs; it applies to all clips and cannot be changed after Job creation. Helper text explains the all-clips/immutability rule plus CTA shift and poster hiding. No text/timing/position/font/color or per-word controls, no SRT export, and no campaign subtitle defaults/locking.
  - Must not provide a user-configurable clip count input.
  - Manual video-editing controls (manual crop, zoom, focus point, or text hacking) are outside the MVP scope. The approved automatic options (`smart`/`blur`/`pad` framing, `none`/`title_card` clip template, and `none`/`bold`/`clean`/`classic` subtitle preset) are part of Pre-processing; they are not manual editing controls. Template and subtitle preset selection are only available when creating a Job; do not add a template/subtitle picker, editor, re-render action, or backfill to Project Detail.
- My Projects feature:
  - Displays all Jobs returned from `GET /api/jobs`, sorted by creation time (newest first).
  - Displays all statuses: `queued`, `running`, `done`, `error`.
  - Shows progress percentage for running Jobs.
  - Clicking a `queued` or `running` Job navigates to its Processing page (`/processing#<job-id>`).
  - Clicking a `done` Job navigates to its Project Detail / Results page (`/projects/:id`).
  - A failed Job (`error`) displays its error and provides a retry action.
  - Job deletion is allowed from each Job card through a confirmation dialog (permanent deletion of source, clips, and thumbnail). Deleting calls `DELETE /api/jobs/{id}`, then invalidates the Job list query and removes the Job's detail cache; a `404` is treated as already deleted.
  - Delete is available for `queued`, `done`, and `error` Jobs. While a Job is `running`, the delete action is disabled and shows the tooltip "Job sedang diproses dan belum dapat dihapus."
  - Search and status filters are not part of the MVP.
- Processing feature:
  - Displays Job progress percentage from 0 to 100.
  - Does not display internal pipeline stages (`prepare`, `transcribe`, `analyze`, `render`), technical engine details, queue position, ETA, or technical status chips.
  - Polling rules: poll `GET /api/jobs/{id}` every 2 seconds while status is `queued` or `running`.
  - Automatically navigate to Project Detail / Results when status reaches `done`.
  - Stop polling on `error` and display an Indonesian error message with a retry option returning to initial input state.
- Project Detail / Results feature:
  - Displays generated clips with title, score out of 10, start/end timestamps in `mm:ss`, duration in seconds, reason/description, caption posting and hashtags (read-only, when present), and playable video preview.
  - Caption posting is read-only/copy-only (PRD v2.1, US-26): each clip with a non-empty `caption` and/or `hashtags` shows a read-only "Caption posting" block and a "Salin caption" button (feedback "Tersalin" for about 2 seconds) copying `caption` + blank line + hashtags joined with spaces (or whichever exists); the header has "Salin semua caption" (disabled when no clip has caption/hashtags) copying all copyable clips in display order separated by `\n\n---\n\n`. Never render a `textarea`, `input`, or `contentEditable` for caption/hashtags. Do not add caption fields to the Home form or Job options, manual caption editing, caption regeneration, per-platform variants, or auto-upload to social media. Old Jobs return `caption: null`/`hashtags: []` and show no caption block.
  - If clipboard copying fails (for example the Clipboard API rejects outside a secure context), fall back to a temporary textarea + `document.execCommand("copy")`, show a short Indonesian failure message such as "Gagal menyalin. Salin manual.", and never crash. Caption/hashtags are displayed as plain React text (no HTML injection).
  - Campaign summary card (PRD v2.2, US-27): when `job.campaign` is non-null, render `CampaignSummaryCard` below the Job title with a "Campaign" badge, name, a note when `campaign.id === null` (source campaign deleted), strict duration range, required hashtags, active feature labels, and the read-only posting checklist. The checklist is plain text with tick markers (no input/textarea/checkbox/`contentEditable`) and a "Salin checklist" button that copies items as `- item` lines joined by `\n` (feedback "Tersalin" ~2 seconds, fallback "Gagal menyalin. Salin manual."). Empty checklists hide the checklist block; non-campaign/legacy Jobs (`campaign: null`) render no card. The card has no overlay position/size/color/font controls and no auto-posting, auto-bio, or auto-tagging actions.
  - Subtitles are burned into video previews by the backend Worker (surrounding UI does not overlay or render subtitle tracks). The selected preset is available read-only as `subtitlePreset` on Job responses. Never add subtitle text/timing/position/font/color controls, a preset picker, regenerate/re-render action, or old-Job backfill to Project Detail; Phase 1 covers fixed per-Job presets only.
  - Score styling rule: score > 8 uses lime styling; score <= 8 uses white styling. Do not use yellow for score state colors.
  - Actions: individual clip download (`GET /api/jobs/{id}/clips/{clipId}/download`), download-all ZIP (`GET /api/jobs/{id}/download`), and a labeled delete-project action using the same confirmation dialog. After successful deletion, navigate to `/projects`.
  - If no clips meet the quality threshold (backend error), display the backend error message with a retry action.
  - A `404` when loading the Job shows "Proyek tidak ditemukan" / "Proyek ini mungkin sudah dihapus." (Processing shows "Proyek tidak ditemukan atau sudah dihapus.").
- All user-facing error and validation messages must be presented in Indonesian.
- Backend REST API integration:
  - Base URL configured through `VITE_API_BASE_URL`.
  - Endpoints: `POST /api/jobs`, `GET /api/jobs` (paginated), `GET /api/jobs/{id}`, `DELETE /api/jobs/{id}`, `GET /api/jobs/{id}/clips/{clipId}/stream`, `GET /api/jobs/{id}/clips/{clipId}/download`, `GET /api/jobs/{id}/download`, `GET /api/jobs/{id}/thumbnail`, `GET /api/campaigns`, `POST /api/campaigns`, `GET /api/campaigns/{id}`, `PATCH /api/campaigns/{id}`, `DELETE /api/campaigns/{id}`, `GET /api/campaigns/{id}/logo`, `GET /api/campaigns/{id}/poster`.
  - Job responses (detail and list) include `clipTemplate` (`none` or `title_card`), `subtitlePreset` (`none`, `bold`, `clean`, or `classic`), `campaignId`, and `campaignName` (nullable); detail adds `campaign` (`JobCampaign` or `null`). Send the selected `clipTemplate` and `subtitlePreset` on `POST /api/jobs` for both multipart uploads and JSON/URL requests, including campaign Jobs. The frontend form defaults `subtitlePreset` to `bold` (backend defaults to `none` when omitted). The hook title generated for `title_card` is not part of the API response.
  - Campaign API types follow `src/types/campaign.ts` (`Campaign`, `CreateCampaignInput`, `UpdateCampaignInput`) and `src/types/job.ts` (`JobCampaign`). `campaignsService` uses `multipart/form-data`: arrays are JSON-encoded strings, nullable text fields are cleared with `""`, asset removal uses `removeLogo`/`removePoster`. Edit mode sends only changed fields/assets and skips the request entirely when nothing changed. Backend validation messages (Indonesian) are shown directly; an unmapped HTTP 415 falls back to "Format file tidak didukung.".
  - Clip objects in `GET /api/jobs/{id}` (and clip endpoints if used) include `caption` (`string | null`) and `hashtags` (`string[]`); treat missing fields from older responses defensively as `null`/`[]`. `GET /api/jobs/{id}/download` returns a ZIP that also contains `captions.txt`; the frontend only triggers the download and does not read the archive.
- Campaigns feature (PRD v2.2, US-27):
  - `/campaigns` lists campaigns with brief preview, strict duration range, required hashtags, feature labels, and logo/poster previews, plus create/edit/delete actions (delete uses a confirmation dialog explaining that existing Jobs keep their snapshot and assets).
  - `/campaigns/new` and `/campaigns/:id/edit` use `campaign-form-schema.ts` (Zod + React Hook Form) mirroring backend limits and Indonesian messages: name 1–80, brief 1–4000, duration 5–180 with `min < max`, required hashtags max 10 valid tags (max 30 chars after `#`), caption mode `ai`/`template` (template required and ≤1000 chars in template mode; `{hook}` supported with preview), CTA ≤160, CTA timing `end`/`full`, optional `hookMaxPercent` 10–100, checklist one item per line (max 10 items × 200 chars), logo PNG/JPG/WebP ≤5 MB, poster PNG/JPG/WebP ≤10 MB. Existing assets can be replaced or removed. Never add overlay position/size/color/font controls or a video editor to this form.
  - `404` on the edit page shows "Campaign tidak ditemukan"; delete `404` is treated as already deleted. All campaign variation is data-driven from these generic fields; never hardcode campaign-specific names or behavior.

## Code style and implementation

- Follow existing TypeScript and React conventions in neighbouring files.
- Keep TypeScript types explicit. Do not use `any` unless there is a specific, documented reason.
- Keep components focused on UI presentation; put business logic and state orchestration into dedicated hooks or services.
- Use React Hook Form and Zod for forms and validations once installed, providing clear Indonesian validation feedback.
- Use TanStack Query for all server-state fetching, caching, and polling.
- Style components using Tailwind CSS utility classes and shadcn/ui primitives. Follow the theme variables in `src/index.css`.
- Read configuration from `import.meta.env` with `VITE_` prefix. Never commit or expose API secrets, private tokens, or backend filesystem paths in client code.
- Handle expected network or processing failures gracefully with clear user feedback.
- Do not silently add dependencies. Ask first and explain why existing dependencies or standard browser APIs are insufficient.
- Do not change API integration contracts, route behaviors, or layout assignments without checking `ARCHITECTURE.md` and PRD.
- Keep changes focused and reviewable. Do not refactor unrelated code while implementing a feature or fixing a bug.

## Data, files, and media handling

- The frontend does not manage persistent storage (no IndexedDB, SQLite, or localStorage for Job entities); server state is owned by the backend and cached via TanStack Query.
- File uploads must be sent as multipart/form-data using the `file` field to `POST /api/jobs`.
- Video previews stream from the backend stream endpoint (`/api/jobs/{id}/clips/{clipId}/stream`). Never attempt to construct direct local filesystem paths.
- Download actions must use the dedicated backend download endpoints.
- Do not store raw video blobs or large media files in client-side component state or local storage.
- Campaign logo/poster previews use object URLs created and revoked by `useObjectUrlPreview` (React 19 StrictMode-safe) or the backend `/api/campaigns/{id}/logo|poster` URLs; never read backend filesystem paths. Campaign asset uploads are limited to PNG/JPG/WebP and sent with `logo`/`poster` form fields.

## Boundaries

Do not change these without a human deciding first:

- Product scope or acceptance criteria in the PRD and `ARCHITECTURE.md`.
- Layout structure (`MainLayout` vs `StandaloneLayout`) and defined route paths.
- Job statuses, processing polling intervals (2 seconds), or clip scoring rules (> 8 lime, <= 8 white).
- Deletion behavior: confirmation dialog, hard delete of Job + clips + files through `DELETE /api/jobs/{id}`, and the disabled/409 rule while a Job is `running`.
- Communication boundaries: never communicate directly with the Python Worker or access local backend files.
- Introducing user accounts, authentication guards, or project search/filter features into the MVP.
- Introducing client-side video editing, client-side subtitle generation/rendering, or client-side video encoding.
- Changing subtitle preset defaults (`bold` in the form, `none` in API/DB), adding manual subtitle text/timing/position/font/color controls or a subtitle editor, adding Phase 2 subtitle features (SRT sidecar, campaign subtitle defaults/locking, extra presets, broader language/script support), or adding re-render/backfill of old Jobs.
- Turning caption posting into an editor or form feature (manual caption editing, per-platform caption variants, caption regeneration) or adding auto-upload to social media. Caption posting stays read-only/copy-only in the MVP.
- Turning the campaign posting checklist into editable inputs/checkboxes or automation (auto-posting, auto-bio/link changes, auto-tagging/following). It stays read-only/copy-only on Project Detail.
- Adding campaign overlay editor controls (position/size/color/font), campaign template placeholders other than `{hook}`, campaign-specific hardcoded UI/logic, re-render/backfill of old Jobs, or sending `durationSeconds` together with a selected `campaignId`.
- Adding unapproved state management libraries (Redux, Zustand) or styling libraries.
- Dependency additions and package-manager changes.
- Files in `node_modules/`, `dist/`, or `.vite/`.

## Testing

- Testing setup (Vitest and React Testing Library) is planned in `ARCHITECTURE.md`, but is not yet configured in `clipze-fe/package.json`.
- Do not claim tests were run until a test runner is configured and tests have actually been executed.
- Run `npm run lint` and `npm run build` before declaring a frontend change complete.
- Lint or build failure is a blocker. Fix the underlying cause; do not disable lint rules or weaken TypeScript types merely to force a build to pass.

## Git workflow

- Use Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, and other appropriate Conventional Commit types.
- Keep one logical change per commit. Do not bundle unrelated refactors with a feature or bug fix.
- Do not commit directly to the default branch unless explicitly instructed.
- Do not commit secrets, `.env` files, build output (`dist/`), or local environment artifacts.
