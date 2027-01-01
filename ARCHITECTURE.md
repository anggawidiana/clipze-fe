# ARCHITECTURE.md

> This document describes the frontend architecture of Clipze. It is a living document and should be updated whenever the application structure, technical decisions, or integration contracts change. It is intended to help developers and coding agents understand the codebase and follow its established conventions.
>
> This document describes the **frontend repository (`clipze-fe`) only**. Backend implementation details belong in the backend repository documentation.

## 1. Project Structure

Clipze frontend uses a feature-based architecture. The target structure is defined below; folders and files should be created as implementation requires them. Empty placeholder folders are not required.

```text
clipze-fe/
├── public/
├── src/
│   ├── app/
│   │   ├── layouts/
│   │   │   ├── main-layout.tsx
│   │   │   └── standalone-layout.tsx
│   │   ├── router.tsx
│   │   └── providers.tsx
│   │
│   ├── components/
│   │   └── ui/                    # shadcn/ui components
│   │
│   ├── features/
│   │   ├── home/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   ├── schemas/
│   │   │   └── pages/
│   │   │
│   │   ├── pre-processing/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   ├── schemas/
│   │   │   └── pages/
│   │   │
│   │   ├── projects/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   ├── types/
│   │   │   └── pages/
│   │   │
│   │   ├── processing/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   └── pages/
│   │   │
│   │   ├── project-detail/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   ├── types/
│   │   │   └── pages/
│   │   │
│   │   └── campaigns/
│   │       ├── components/
│   │       ├── lib/
│   │       ├── schemas/
│   │       └── pages/
│   │
│   ├── hooks/                     # Shared custom hooks (including campaign query/mutation hooks)
│   ├── lib/                       # Library setup and shared utilities
│   │   ├── axios.ts
│   │   ├── query-client.ts
│   │   └── utils.ts
│   ├── services/                  # Cross-feature API services, if needed
│   ├── types/                     # Cross-feature TypeScript types
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── .env.example
├── .gitignore
├── components.json
├── package.json
├── tsconfig.json
└── vite.config.ts
```

Folder responsibilities:

- `app/`: application-level routing, providers, and layouts.
- `components/ui/`: shadcn/ui components.
- `features/`: feature-specific pages, components, hooks, services, schemas, and types.
- `hooks/`: custom hooks shared across features.
- `lib/`: shared library configuration and utilities, including the Axios instance and TanStack Query client.
- `services/`: API services shared across features, when needed.
- `types/`: TypeScript types shared across features, when needed.

Feature-local code should remain inside its feature unless it is genuinely shared. Do not create empty folders solely to match this tree.

## 2. High-Level System Diagram

The frontend is a React single-page application. It communicates with the NestJS backend exclusively through its REST API.

```mermaid
flowchart LR
    User[User / Browser] --> FE[Clipze Frontend<br/>React + Vite]
    FE --> Router[React Router]
    FE --> Query[TanStack Query]
    Query --> HTTP[Axios HTTP Client]
    HTTP --> API[NestJS REST API]
    API --> FE
```

Frontend responsibilities:

- Manage reusable Campaign Kit campaigns (`/campaigns`) including optional logo/poster uploads.
- Collect video input and processing options (including framing mode, clip template, subtitle preset, and an optional campaign) through the Home and Pre-processing steps.
- Submit upload or public video URL requests to the backend.
- Display read-only campaign summaries and posting checklists on Project Detail.
- Display project history and job status.
- Poll job status while processing.
- Display completed clip metadata and video previews.
- Provide individual clip downloads and ZIP download actions through backend endpoints.
- Allow deleting a Job from My Projects or Project Detail after confirmation, through the backend delete endpoint.

The frontend does not access backend storage paths, invoke the Python Worker directly, or implement video-processing logic.

## 3. Core Components

### 3.1 Application and routing

Use React Router in Data Mode for application routing.

The agreed route map is:

| Route | Page | Layout |
|---|---|---|
| `/` | Home | Main Layout |
| `/pre-processing` | Pre-processing | Standalone Layout |
| `/projects` | My Projects | Main Layout |
| `/campaigns` | Campaigns (list, create/edit/delete actions) | Main Layout |
| `/campaigns/new` | Create Campaign form | Main Layout |
| `/campaigns/:id/edit` | Edit Campaign form | Main Layout |
| `/processing#<job-id>` | Processing | Standalone Layout |
| `/projects/:id` | Project Detail / Results | Standalone Layout |

Layout behavior:

- Main Layout includes the primary sidebar (links to Home, My Projects, and Campaigns) and is used by Home, My Projects, and the Campaign pages.
- Standalone Layout has no sidebar and is used by Pre-processing, Processing, and Project Detail / Results.
- Pre-processing provides a way to return to Home.
- Processing provides a `Back to Home` navigation action.
- Results provides `Back to Projects` and `New Project` actions.

The route `/processing#<job-id>` uses the URL hash to retain the Job ID. On initial load or refresh, the page reads the Job ID from the hash and requests the existing Job from the backend. It must not submit a new upload merely because the page was refreshed.

### 3.2 Home and job creation

Job creation is a two-step frontend flow: the Home feature selects the video source, then the Pre-processing feature collects the processing options and submits the Job.

**Step 1 — Home: video source**

The Home feature lets the user provide a video using either:

- A local video file through file selection or drag and drop.
- A public video URL.

After selecting a file, the UI displays its filename and file size in MB. Home does not include the processing options; it continues to Pre-processing once a source is selected.

**Step 2 — Pre-processing: options and submission**

Pre-processing collects the processing options:

| Option | Supported values | Default | API field |
|---|---|---|---|
| Campaign (optional) | "Tanpa campaign (pengaturan manual)" or a saved Campaign | Tanpa campaign | `campaignId` (omitted when none) |
| Duration preset | Short (15–30s), Medium (30–60s), Long (60–90s) — hidden when a campaign is selected | Medium | `durationSeconds`: `15`, `30`, or `60` (not sent when a campaign is selected) |
| Language | Auto, Indonesian (`id`), English (`en`) | Auto | `language` |
| Aspect ratio | `16:9`, `9:16`, `1:1` | `16:9` in the current UI | `aspectRatio` |
| Framing mode | `smart` (Smart reframe otomatis), `blur` (Latar blur), `pad` (Latar hitam) | `smart` | `framingMode` |
| Clip template | `none` (Tanpa template), `title_card` (Title card putih) | `none` | `clipTemplate` |
| Subtitle preset | `none` (Tanpa subtitle), `bold` (Bold), `clean` (Clean), `classic` (Classic) | `bold` | `subtitlePreset` |

The selected source card in Pre-processing shows the source title and thumbnail. For a local file the card previews the selected video and uses the file name without extension; for a public URL the frontend requests `POST /api/jobs/source-preview` via TanStack Query and shows the returned original title and thumbnail when available, falling back to the derived title and gradient icon while loading or when metadata cannot be fetched. The preview is best-effort and does not create a Job or upload the file.

Submitting Pre-processing creates the Job through `POST /api/jobs`, then navigates to `/processing#<job-id>`. Without a campaign the request sends `durationSeconds`, `language`, `aspectRatio`, `framingMode`, `clipTemplate`, and `subtitlePreset`. With a campaign selected the request sends `campaignId` instead of `durationSeconds`, and still sends `framingMode`, `clipTemplate`, and `subtitlePreset`. A local file is sent as `multipart/form-data` using the `file` field; a public video is sent as `sourceUrl`. The frontend does not send a Job title: the backend derives it from the uploaded file name (without extension) or, for URL Jobs, from the source video's original title reported by the Worker during `prepare`; the clip title is only a fallback when no source title is available. Thumbnails shown during Processing come from the source video (`source-thumbnail.jpg` on the backend) and are replaced by the rendered clip thumbnail once the Job completes.

Campaign selection (PRD v2.2, US-27):

- The campaign list is loaded through TanStack Query (`GET /api/campaigns`). A failed or pending campaign list never blocks submitting a non-campaign Job; the form shows a short retry notice instead.
- Selecting a campaign hides the duration preset control and replaces it with the campaign's strict duration range (`minDurationSeconds`–`maxDurationSeconds`) plus its required hashtags and active feature labels (logo, poster, CTA, caption template, hook limit). If `title_card` is selected and the campaign has `hookMaxPercent`, the form explains that the banner is limited to that percentage of the clip.
- A stale `campaignId` that is not present in the loaded campaign list is cleared back to "Tanpa campaign" automatically.
- On submission failure while a campaign is selected, the campaign list is refetched so a deleted campaign can be cleared. No new form field is added for campaign-only options (hashtags, overlays, checklist); they are configured only in the Campaign form.

Subtitle preset selection (PRD v2.3, US-28):

- A "Subtitle" section is rendered after "Clip template" in Pre-processing. It contains radio cards `Tanpa subtitle` (`none`), `Bold` (`bold`, default), `Clean` (`clean`), and `Classic` (`classic`). Each card shows an illustrative fixed mockup from `SubtitlePresetPreview` (a 9:16 sample frame, `aria-hidden`) and an Indonesian description; there are no text, timing, position, font, color, or per-word controls.
- The selected preset is sent as `subtitlePreset` for both upload and URL Jobs, including campaign Jobs, and applies to every clip in the Job. The helper text explains that the preset applies to all clips, cannot be changed after the Job is created, shifts above the CTA when a campaign CTA is active, and is hidden when a campaign poster is shown. Phase 1 subtitles cover Indonesian/English speech; the backend skips subtitles for unsupported transcript languages while keeping the Job successful.
- The persisted selection is returned as `subtitlePreset` on Job summaries and detail. Project Detail and My Projects do not add a subtitle picker, editor, re-render action, or backfill for old Jobs.

Pre-processing does not upload the selected video file, create a Job, or call the Python Worker. The video source selected on Home is carried over in frontend state until the Job is submitted; it must not be uploaded before submission. For URL sources, Pre-processing may call NestJS `POST /api/jobs/source-preview` only to fetch best-effort preview metadata (title and thumbnail) before submission.

Use React Hook Form for form state and Zod for validation. Validation feedback should be clear and written in Indonesian.

The frontend must not add a user-configurable clip count, manual crop/zoom/focus controls, or a text/video editor. The approved automatic options are framing mode (`smart`/`blur`/`pad`), clip template (`none`/`title_card`, fixed top banner with an AI hook), and subtitle preset (`none`/`bold`/`clean`/`classic`, fixed automatic styles burned in by the backend). They are part of Pre-processing and are not manual editing controls; no subtitle text/timing/position/font/color or manual video-editing controls are added. Template and subtitle preset selection are only available when creating a Job; do not add a template or subtitle picker, re-render action, or backfill action to Project Detail. SRT sidecars, campaign subtitle defaults/locking, and additional presets/languages are Phase 2 and outside the current scope.

### 3.3 Projects

My Projects displays all Jobs available from the local backend, without user-based ownership or filtering.

- Display all statuses: `queued`, `running`, `done`, and `error`.
- Sort by creation time, newest first.
- Show progress for Jobs that are still running.
- A queued or running Job opens its Processing page.
- A completed Job opens Project Detail / Results.
- A failed Job can be opened to view its error and retry.
- Do not automatically remove Job history.
- A Job created from a campaign shows a `Campaign: {name}` chip on its card (and on the Home recent-projects card); Jobs without a campaign show no chip and keep the v1.3.0 layout.
- Each Job card provides a delete action (icon button in the card corner). Activating it opens a confirmation dialog with the project title that warns deletion is permanent and removes the source video, clips, and thumbnail. Confirming calls `DELETE /api/jobs/{id}` and the Job disappears from the list.
- `queued`, `done`, and `error` Jobs can be deleted. While a Job is `running`, its delete action is disabled and shows a tooltip explaining that the Job is still being processed.
- On successful deletion, invalidate the Job list query (`GET /api/jobs` also feeds the Home Recent Projects strip) and remove the deleted Job's detail query cache. A `404` from the delete endpoint is treated as already deleted.
- Search and status-filter features are not included in the MVP.

The backend provides `GET /api/jobs` for the project list. The endpoint is paginated with `page` and `limit` (default `1`/`20`, maximum `100`) and sorts Jobs by creation time, newest first. The frontend retrieves all pages so that My Projects shows the complete history.

### 3.4 Processing

Processing displays the Job's progress percentage from 0 to 100. It does not display internal pipeline stages, technical engine details, ETA, queue position, or technical status chips.

The Processing card shows the Job's source video information: the thumbnail is taken from `job.thumbnailUrl` (the source video thumbnail or extracted frame reported while processing) inside the fixed thumbnail box, falling back to the gradient placeholder while the URL is empty or fails to load. The title text uses `getJobDisplayTitle(job)`, which prefers `job.title` (upload file name or original source video title) and falls back to the source hostname or `Proyek <id>` until the title is available.

Job statuses:

- `queued`: display a waiting state and a short message.
- `running`: display progress.
- `done`: automatically navigate to Project Detail / Results.
- `error`: display an Indonesian error message and a retry action that returns the user to Home with a fresh form. The frontend does not resubmit the failed Job; creating a new Job requires selecting the video source again.

Polling behavior:

- Request `GET /api/jobs/{id}` using TanStack Query.
- Poll every 2 seconds while status is `queued` or `running`.
- Stop polling when status becomes `done` or `error`.
- Refreshing the page must resume tracking the same Job using the ID in the URL hash.
- Navigating away from Processing must not cancel the Job.
- If the Job returns `404` (for example it was deleted), show a "Proyek tidak ditemukan atau sudah dihapus." message and stop polling.

The backend's recovery behavior for queued/running Jobs after a backend restart is not specified here and remains a backend concern.

### 3.5 Project Detail / Results

Project Detail and Results are a single page in the MVP.

For each generated clip, display:

- Title.
- Score out of 10.
- Start and end timestamps in `mm:ss`.
- Duration in seconds.
- Reason/description.
- Post caption and hashtags, read-only (see below).
- Playable video preview (including burned-in subtitles when the Job selected a subtitle preset).

Caption posting and hashtags (PRD v2.1, US-26):

- `clips[]` items from the backend include `caption` (`string | null`) and `hashtags` (`string[]`). Caption text is Bahasa Indonesia and, for URL Jobs, already ends with `\n\nSumber: <sourceUrl>`; the frontend displays and copies it as-is. Missing fields from responses are treated defensively as `null`/`[]`.
- A clip with a caption and/or hashtags shows a read-only "Caption posting" block on its card: the caption as plain text (`whitespace-pre-line break-words`) and the hashtags joined with spaces on a separate line. No `textarea`, `input`, or `contentEditable` is rendered.
- Each such card has a "Salin caption" button that copies `caption` + blank line + hashtags joined with spaces (or whichever part exists) and shows "Tersalin" for about 2 seconds. The Project Detail header has a "Salin semua caption" button that copies all copyable clips in display order separated by `\n\n---\n\n`; it is disabled when no clip has a caption/hashtag. Clipboard failures show a short Indonesian message and never crash the UI.
- Old Jobs without caption/hashtags show no caption block and leave "Salin semua caption" disabled. There is no caption editor, regenerate action, per-platform caption variant, new form field, or Job option, and no backfill.

Campaign summary card (PRD v2.2, US-27):

- When `job.campaign` is non-null, `CampaignSummaryCard` is rendered below the Job title. It shows a "Campaign" badge, the campaign name, a note when `campaign.id === null` ("Campaign asal sudah dihapus; pengaturan ini tersimpan di proyek."), the strict duration range, required hashtags, labels for active features (logo, poster, CTA + timing, caption template, hook limit), and the read-only posting checklist.
- The checklist is rendered as a plain list (tick icon + text, `break-words`) with no input, textarea, checkbox, or `contentEditable`. When items exist, "Salin checklist" copies each item as `- item` per line joined by `\n` through `useCopyToClipboard`, with "Tersalin" feedback for about 2 seconds and the fallback message "Gagal menyalin. Salin manual." on failure. Empty checklists render no checklist section.
- Legacy and non-campaign Jobs (`campaign: null`) render no campaign card. The card is display/copy-only: there are no overlay position/size/color/font controls and no auto-posting, auto-bio, or auto-tagging actions.

Subtitle display: subtitles are burned into the rendered clips by the backend and are not a frontend overlay. Project Detail shows no subtitle preset picker, text/timing/position/font/color controls, regenerate action, or re-render action; the selected preset is available read-only as `subtitlePreset` on the Job response.

Score styling:

- Score greater than 8: lime styling.
- Score equal to or below 8: white styling.
- Do not use yellow as the score state color.

Provide actions to download an individual clip and download all clips as a ZIP. Individual clip endpoints use the Clip UUID from `clips[].id` (referred to as `clipId`), not a numeric index. The ZIP is served by `GET /api/jobs/{id}/download`. A single clip is considered a successful result. If no clips meet the quality threshold, display the backend error and suggestion with a retry action that returns to Home.

The header also provides a labeled delete action for the Job. It opens the same confirmation dialog used on My Projects; on success the user is redirected to `/projects`. When `GET /api/jobs/{id}` returns `404` (for example after deletion in another tab), show a "Proyek tidak ditemukan" state instead of a generic error.

### 3.6 Campaigns

Campaigns are reusable Campaign Kit definitions managed in the frontend under `/campaigns` (Main Layout, sidebar entry "Campaigns" with `Megaphone01Icon`).

- **List page (`/campaigns`)**: shows all campaigns from `GET /api/campaigns` with name, brief preview, strict duration range, required hashtags, active feature labels, and logo/poster previews when present. Row/card actions open the edit page (`/campaigns/:id/edit`) or a delete confirmation dialog. Deleting calls `DELETE /api/campaigns/{id}`, invalidates the campaign list, and explains that existing Jobs keep their own snapshot and assets. Empty, loading, and error states use Indonesian copy.
- **Create/edit form (`/campaigns/new`, `/campaigns/:id/edit`)**: React Hook Form + Zod schema `campaign-form-schema.ts` mirrors the backend limits with Indonesian messages: `name` 1–80, `brief` 1–4000, `minDurationSeconds`/`maxDurationSeconds` 5–180 with `min < max`, required hashtags (input parsed by `parse-hashtags.ts`, max 10 valid tags, each max 30 chars after `#`), `captionMode` `ai`/`template` (template required and max 1000 chars when `template`; `{hook}` is explained and a preview substitutes a sample hook), `ctaText` max 160, `ctaTiming` `end` ("4 detik terakhir") or `full` ("Sepanjang video"), optional `hookMaxPercent` 10–100 behind a toggle, and `postingChecklist` entered one item per line (max 10 items, each max 200 chars). Logo and poster uploads use `AssetUploadField` with local object-URL previews, PNG/JPG/WebP validation, and size limits (logo ≤5 MB, poster ≤10 MB); existing assets can be replaced or removed.
- **Persistence**: `campaigns-service.ts` sends `multipart/form-data` (JSON-encoding arrays) to `POST /api/campaigns` and `PATCH /api/campaigns/:id`. In edit mode only changed fields/assets are sent (`buildCampaignPatch`); clearing nullable text sends `""` and removing an asset sends `removeLogo`/`removePoster`. If nothing changed, the form navigates back without sending a request. Hooks `useCampaignsQuery`, `useCampaignQuery`, `useCreateCampaign`, `useUpdateCampaign`, and `useDeleteCampaign` manage TanStack Query caching/invalidation.
- **Fallback errors**: HTTP 415 maps to "Format file tidak didukung." when the backend message is unavailable; backend validation messages are shown as-is. Campaign forms contain no overlay position/color/font controls, no video editor, and no social-media automation options.

## 4. Data Stores

The frontend does not own a persistent application database.

- Server-side Job data and generated media are managed by the backend.
- TanStack Query manages server-state caching and synchronization in the browser.
- React component state (`useState`) is used for local UI state.
- React Context may be used when state must be shared across components.
- No additional global client-state library (such as Zustand or Redux) is planned for the MVP.

Because the application is local and individual for the MVP, there is no login, registration, user identity, or user-based Job separation in the frontend.

## 5. External Integrations / APIs

### 5.1 Backend REST API

The frontend communicates with the NestJS backend through Axios. Configure the API base URL using `VITE_API_BASE_URL`.

The API contract relevant to the frontend is:

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/jobs/source-preview` | Fetch best-effort source title and JPEG thumbnail (`data:image/jpeg;base64,...`) for the Pre-processing preview from a public `sourceUrl` |
| `POST` | `/api/jobs` | Create a Job from a video file or public URL |
| `GET` | `/api/jobs` | List Jobs for My Projects with `page`/`limit` pagination |
| `GET` | `/api/jobs/{id}` | Retrieve Job status, progress, and clip data |
| `GET` | `/api/jobs/{id}/clips/{clipId}/stream` | Stream a generated clip; supports `Range` requests |
| `GET` | `/api/jobs/{id}/clips/{clipId}/download` | Download an individual clip |
| `GET` | `/api/jobs/{id}/download` | Download all clips as a ZIP (mp4 files plus `captions.txt`) |
| `GET` | `/api/jobs/{id}/thumbnail` | Retrieve the Job thumbnail |
| `DELETE` | `/api/jobs/{id}` | Permanently delete a Job with its clips and files |
| `GET` | `/api/campaigns` | List Campaign Kit campaigns |
| `POST` | `/api/campaigns` | Create a campaign (multipart form data, optional `logo`/`poster` files) |
| `GET` | `/api/campaigns/{id}` | Retrieve a campaign for the edit form |
| `PATCH` | `/api/campaigns/{id}` | Partially update a campaign and/or its assets |
| `DELETE` | `/api/campaigns/{id}` | Delete a campaign; existing Jobs keep their snapshot |
| `GET` | `/api/campaigns/{id}/logo` | Campaign logo image (used as preview URL) |
| `GET` | `/api/campaigns/{id}/poster` | Campaign poster image (used as preview URL) |

Job creation accepts either a multipart file using the `file` field or a public video URL using `sourceUrl`, together with the processing options `durationSeconds` (`15`, `30`, or `60`), `language` (`auto`, `id`, or `en`), `aspectRatio` (`16:9`, `9:16`, or `1:1`), `framingMode` (`pad`, `smart`, or `blur`; frontend always sends the selected value, backend defaults to `pad` when omitted), `clipTemplate` (`none` or `title_card`; frontend always sends a value, backend defaults to `none` when omitted), `subtitlePreset` (`none`, `bold`, `clean`, or `classic`; frontend always sends the selected value with default `bold`, backend defaults to `none` when omitted), and optional `campaignId` (12-hex campaign id; omitted for non-campaign Jobs). When `campaignId` is sent, `durationSeconds` is not sent and the backend stores it as `null`; `subtitlePreset` is still sent and applies per Job. The Worker applies the campaign's strict duration range and other campaign rules.

Successful responses use the envelope `{ success: true, data, meta }`. Error responses use `{ success: false, error: { code, message } }`; the frontend shows `error.message` in Indonesian when present. `GET /api/jobs` returns pagination metadata in `meta` (`page`, `limit`, `total`, `totalPages`).

The Job detail response includes `status`, `stage`, `progress`, `framingMode`, `clipTemplate`, `subtitlePreset`, `engine`, `clips`, `campaignId`, `campaignName`, and `campaign` (see below) (Job list summaries also include `framingMode`, `clipTemplate`, `subtitlePreset`, `campaignId`, and `campaignName`). Each clip includes `id`, `order`, `title`, `reason`, `score`, `startSeconds`, `endSeconds`, `streamUrl`, `downloadUrl`, `caption` (`string | null`), and `hashtags` (`string[]`, 0–10 lowercase tags prefixed with `#`); the `title_card` hook title is burned into the video only and is not part of the API response. The frontend displays status and progress, but does not display internal `stage` or `engine` values. The frontend does not send or edit caption/hashtags; `POST /api/jobs` has no caption-related fields. The ZIP download response body includes `captions.txt` alongside the mp4 files, but the frontend only triggers the download and does not parse the archive.

Campaign Kit API types (`src/types/campaign.ts`, `src/types/job.ts`):

- `Campaign` (response from `/api/campaigns`): `id`, `name`, `brief`, `minDurationSeconds`, `maxDurationSeconds`, `requiredHashtags`, `captionMode` (`ai` | `template`), `captionTemplate`, `ctaText`, `ctaTiming` (`end` | `full`), `logoUrl`, `posterUrl`, `hookMaxPercent`, `postingChecklist`, `createdAt`, `updatedAt`. Create/update payloads send the same fields (without URLs/timestamps), with optional `logo`/`poster` files and `removeLogo`/`removePoster` flags on update. `campaignsService` builds the multipart form data (arrays JSON-encoded, nullable empty values as `""`).
- `JobCampaign` (`job.campaign`, nullable): `id` (`string | null`, `null` when the source campaign was deleted), `name`, `minDurationSeconds`, `maxDurationSeconds`, `requiredHashtags`, `captionMode`, `ctaText`, `ctaTiming`, `hasLogo`, `hasPoster`, `hookMaxPercent`, `postingChecklist`. The response intentionally omits `brief`, `captionTemplate`, and internal asset file names. Older responses missing `campaign`/`campaignId`/`campaignName` are treated defensively as `null`.
- Campaign error handling: backend `error.message` (Indonesian) is shown directly; HTTP `415` without a message falls back to "Format file tidak didukung."; `404` on the edit page shows "Campaign tidak ditemukan" with a back action; delete `404` is treated as already deleted.

The frontend should handle relevant API outcomes, including validation errors, upload-size errors, unknown Job IDs, and errors returned during processing. User-facing validation and processing errors should be presented in Indonesian.

`DELETE /api/jobs/{id}` returns `200` with `{ success: true, data: { id }, meta: null }`. A `404` means the Job does not exist or the id is invalid and is treated by the frontend as already deleted. A `409` (`JOB_NOT_DELETABLE`) means the Job is `running`; the UI disables deletion for running Jobs, and any `409` surfaced from a race is shown as an Indonesian error message inside the dialog. A `500` (`JOB_DELETE_FAILED`) means file cleanup failed and the Job was kept; the error is shown in the dialog so the user can retry.

### 5.2 Environment configuration

Use:

- `.env` for local environment values.
- `.env.example` as the committed example/template.
- `VITE_API_BASE_URL` for the backend API base URL, including the `/api` prefix (for example `http://localhost:3000/api`).
- `import.meta.env` to access Vite environment variables.

Vite exposes variables prefixed with `VITE_` to client-side code. Never put secrets or private credentials in these variables.

### 5.3 Other integrations

No frontend analytics or tracking integration is required for the MVP. The frontend must not call the Python Worker directly.

## 6. Deployment & Infrastructure

The frontend is maintained in a separate repository named `clipze-fe` and is built with Vite.

The deployment platform, production hosting configuration, CI/CD pipeline, and monitoring solution have not been decided. Do not assume a specific provider or deployment workflow until those decisions are made.

The local development setup uses the Vite development server. The backend base URL is supplied through `VITE_API_BASE_URL`.

## 7. Security Considerations

- The MVP does not include login, registration, authentication guards, or user-based authorization in the frontend.
- The application is intended for individual local use; the frontend does not separate Jobs by user.
- Use the backend REST API as the only interface for Job and media operations.
- Do not expose backend filesystem paths or access local backend files directly from browser code.
- Do not call the Python Worker directly from the frontend.
- Do not place secrets in `VITE_` environment variables because they are bundled into client-side code.
- Validate user input on the frontend for usability, while treating backend validation as authoritative.
- Render user-provided values safely; do not interpret user input as executable HTML.

## 8. Development & Testing Environment

### 8.1 Current package setup

The supplied `package.json` identifies the project as a Vite + React + TypeScript application and currently includes these scripts:

| Script | Command | Purpose |
|---|---|---|
| `dev` | `vite` | Start local development server |
| `build` | `tsc -b && vite build` | Type-check/build the application |
| `lint` | `oxlint` | Run Oxlint |
| `preview` | `vite preview` | Preview the production build locally |

The dependencies agreed for the target architecture (Axios, TanStack Query, React Hook Form, Zod, and `@hookform/resolvers`) are installed. Vitest and React Testing Library are still planned and are not configured yet.

### 8.2 Agreed frontend dependencies

Installed:

- React 19 and React DOM.
- Vite.
- TypeScript.
- React Router (Data Mode).
- shadcn/ui.
- Tailwind CSS.
- Axios.
- TanStack Query.
- React Hook Form.
- Zod and `@hookform/resolvers`.
- Oxlint.

Planned but not configured yet:

- Vitest.
- React Testing Library.

The exact package versions are recorded in `package.json` and `package-lock.json`; the project uses npm.

### 8.3 Testing

Use Vitest for unit and integration tests, and React Testing Library for component behavior and user interaction tests.

Playwright and end-to-end testing are not included in the initial MVP testing setup. They may be evaluated later.

### 8.4 Code quality

Use the existing Oxlint script for linting. The build script runs TypeScript project build checks before Vite creates the production bundle.

## 9. Future Considerations / Roadmap

The following items are explicitly outside the agreed MVP scope or remain undecided:

- Deployment provider and production hosting.
- CI/CD and monitoring.
- Playwright / end-to-end testing.
- Authentication and user accounts.
- My Projects search and status filters.
- Additional global state-management library.
- Frontend analytics or tracking.
- Manual caption/hashtag editing, per-platform caption variants, caption regeneration, and auto-upload to social media. Caption posting and hashtags are read-only/copy-only in the MVP.
- Campaign Kit follow-ups outside the MVP: overlay editor controls (position/size/color/font), campaign template editor beyond the `{hook}` placeholder, auto-posting/auto-bio/auto-tagging, editable posting checklists, and re-render/backfill of old Jobs. Campaigns are configured through the generic Campaign form; no campaign-specific UI or logic is hardcoded.
- Subtitle Phase 2 follow-ups outside the current scope: manual subtitle editor or per-word/timing/position/font controls, SRT sidecar downloads, campaign subtitle defaults/locking, additional subtitle presets, broader language/script support, and re-render/backfill of old Jobs. Phase 1 exposes only the fixed per-Job `none`/`bold`/`clean`/`classic` preset in Pre-processing.

Any future addition should be reflected in this document and aligned with the backend API contract when it changes frontend/backend integration.

## 10. Project Identification

| Field | Value |
|---|---|
| Project name | Clipze |
| Repository | `clipze-fe` |
| Repository URL | Not provided |
| Application type | Frontend web application |
| Framework | React 19 |
| Build tool | Vite |
| Language | TypeScript |
| Last updated | 2026-12-30 |
| Team | Not specified |

## 11. Glossary / Acronyms

| Term | Meaning |
|---|---|
| API | Application Programming Interface |
| SPA | Single-Page Application |
| Job | A backend processing task created from a video input |
| Pre-processing | Frontend page that collects duration, language, aspect-ratio, framing-mode, clip-template, subtitle-preset, and optional campaign options before a Job is submitted |
| Processing | Frontend page showing the progress of a Job |
| Results | Generated clips and their metadata for a completed Job |
| Caption posting | Read-only Bahasa Indonesia post caption + hashtags returned per clip for copying when publishing; not burned into the video |
| Subtitle preset | Fixed automatic subtitle style selected per Job in Pre-processing (`none`, `bold`, `clean`, `classic`; frontend default `bold`), applied by the backend Worker to every clip and not editable after creation |
| Burned-in subtitle | Subtitle text rendered into the clip video by the backend Worker; not a frontend overlay, and with no frontend editor, picker after creation, or re-render action |
| Campaign Kit | Reusable named clipping brief stored on the backend (brief, strict duration range, required hashtags, logo/poster, CTA, caption mode/template, hook limit, posting checklist) that can be selected optionally when creating a Job |
| Campaign | A saved Campaign Kit record managed at `/campaigns`; Jobs snapshot its configuration so later edits/deletes do not affect existing Jobs |
| Posting checklist | Read-only list of posting reminders from a campaign displayed on Project Detail with a copy button; no editable controls or automation |
| Hook limit | Optional percentage (10–100) on a campaign that limits the `title_card` banner to the start of a clip |
| REST | Representational State Transfer |
| UI | User Interface |
| MVP | Minimum Viable Product |
| Server State | Data owned by the backend and fetched/cached by the frontend |
| Data Mode | React Router configuration using route objects/loaders/actions and a data router |
