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
│   │   └── project-detail/
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── services/
│   │       ├── types/
│   │       └── pages/
│   │
│   ├── hooks/                     # Shared custom hooks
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

- Collect video input and processing options (including framing mode) through the Home and Pre-processing steps.
- Submit upload or public video URL requests to the backend.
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
| `/processing#<job-id>` | Processing | Standalone Layout |
| `/projects/:id` | Project Detail / Results | Standalone Layout |

Layout behavior:

- Main Layout includes the primary sidebar and is used by Home and My Projects.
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
| Duration preset | Short (15–30s), Medium (30–60s), Long (60–90s) | Medium | `durationSeconds`: `15`, `30`, or `60` |
| Language | Auto, Indonesian (`id`), English (`en`) | Auto | `language` |
| Aspect ratio | `16:9`, `9:16`, `1:1` | `16:9` in the current UI | `aspectRatio` |
| Framing mode | `smart` (Smart reframe otomatis), `pad` (Latar hitam) | `smart` | `framingMode` |
| Clip template | `none` (Tanpa template), `title_card` (Title card putih) | `none` | `clipTemplate` |

Submitting Pre-processing creates the Job through `POST /api/jobs`, then navigates to `/processing#<job-id>`. The request sends `durationSeconds`, `language`, `aspectRatio`, `framingMode`, and `clipTemplate`. A local file is sent as `multipart/form-data` using the `file` field; a public video is sent as `sourceUrl`. The frontend does not send a Job title because the backend derives it from the processing result.

Pre-processing is a frontend-only step. It does not introduce a backend stage or endpoint, and it must not call the Python Worker. The video source selected on Home is carried over in frontend state until the Job is submitted; it must not be uploaded before submission.

Use React Hook Form for form state and Zod for validation. Validation feedback should be clear and written in Indonesian.

The frontend must not add a user-configurable clip count, manual crop/zoom/focus controls, or a text/video editor. Subtitles and manual video-editing controls are outside the MVP scope; the approved automatic options for framing mode (`smart`/`pad`) and clip template (`none`/`title_card`, fixed top banner with an AI hook and no position/color/font or manual text controls) are part of Pre-processing and are not considered manual editing controls. Template selection is only available when creating a Job; do not add a template picker or re-render action to Project Detail.

### 3.3 Projects

My Projects displays all Jobs available from the local backend, without user-based ownership or filtering.

- Display all statuses: `queued`, `running`, `done`, and `error`.
- Sort by creation time, newest first.
- Show progress for Jobs that are still running.
- A queued or running Job opens its Processing page.
- A completed Job opens Project Detail / Results.
- A failed Job can be opened to view its error and retry.
- Do not automatically remove Job history.
- Each Job card provides a delete action (icon button in the card corner). Activating it opens a confirmation dialog with the project title that warns deletion is permanent and removes the source video, clips, and thumbnail. Confirming calls `DELETE /api/jobs/{id}` and the Job disappears from the list.
- `queued`, `done`, and `error` Jobs can be deleted. While a Job is `running`, its delete action is disabled and shows a tooltip explaining that the Job is still being processed.
- On successful deletion, invalidate the Job list query (`GET /api/jobs` also feeds the Home Recent Projects strip) and remove the deleted Job's detail query cache. A `404` from the delete endpoint is treated as already deleted.
- Search and status-filter features are not included in the MVP.

The backend provides `GET /api/jobs` for the project list. The endpoint is paginated with `page` and `limit` (default `1`/`20`, maximum `100`) and sorts Jobs by creation time, newest first. The frontend retrieves all pages so that My Projects shows the complete history.

### 3.4 Processing

Processing displays the Job's progress percentage from 0 to 100. It does not display internal pipeline stages, technical engine details, ETA, queue position, or technical status chips.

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
- Playable video preview.

Caption posting and hashtags (PRD v2.1, US-26):

- `clips[]` items from the backend include `caption` (`string | null`) and `hashtags` (`string[]`). Caption text is Bahasa Indonesia and, for URL Jobs, already ends with `\n\nSumber: <sourceUrl>`; the frontend displays and copies it as-is. Missing fields from responses are treated defensively as `null`/`[]`.
- A clip with a caption and/or hashtags shows a read-only "Caption posting" block on its card: the caption as plain text (`whitespace-pre-line break-words`) and the hashtags joined with spaces on a separate line. No `textarea`, `input`, or `contentEditable` is rendered.
- Each such card has a "Salin caption" button that copies `caption` + blank line + hashtags joined with spaces (or whichever part exists) and shows "Tersalin" for about 2 seconds. The Project Detail header has a "Salin semua caption" button that copies all copyable clips in display order separated by `\n\n---\n\n`; it is disabled when no clip has a caption/hashtag. Clipboard failures show a short Indonesian message and never crash the UI.
- Old Jobs without caption/hashtags show no caption block and leave "Salin semua caption" disabled. There is no caption editor, regenerate action, per-platform caption variant, new form field, or Job option, and no backfill.

Score styling:

- Score greater than 8: lime styling.
- Score equal to or below 8: white styling.
- Do not use yellow as the score state color.

Provide actions to download an individual clip and download all clips as a ZIP. Individual clip endpoints use the Clip UUID from `clips[].id` (referred to as `clipId`), not a numeric index. The ZIP is served by `GET /api/jobs/{id}/download`. A single clip is considered a successful result. If no clips meet the quality threshold, display the backend error and suggestion with a retry action that returns to Home.

The header also provides a labeled delete action for the Job. It opens the same confirmation dialog used on My Projects; on success the user is redirected to `/projects`. When `GET /api/jobs/{id}` returns `404` (for example after deletion in another tab), show a "Proyek tidak ditemukan" state instead of a generic error.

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
| `POST` | `/api/jobs` | Create a Job from a video file or public URL |
| `GET` | `/api/jobs` | List Jobs for My Projects with `page`/`limit` pagination |
| `GET` | `/api/jobs/{id}` | Retrieve Job status, progress, and clip data |
| `GET` | `/api/jobs/{id}/clips/{clipId}/stream` | Stream a generated clip; supports `Range` requests |
| `GET` | `/api/jobs/{id}/clips/{clipId}/download` | Download an individual clip |
| `GET` | `/api/jobs/{id}/download` | Download all clips as a ZIP (mp4 files plus `captions.txt`) |
| `GET` | `/api/jobs/{id}/thumbnail` | Retrieve the Job thumbnail |
| `DELETE` | `/api/jobs/{id}` | Permanently delete a Job with its clips and files |

Job creation accepts either a multipart file using the `file` field or a public video URL using `sourceUrl`, together with the processing options `durationSeconds` (`15`, `30`, or `60`), `language` (`auto`, `id`, or `en`), `aspectRatio` (`16:9`, `9:16`, or `1:1`), `framingMode` (`pad` or `smart`; frontend always sends `smart` or `pad`, backend defaults to `pad` when omitted), and `clipTemplate` (`none` or `title_card`; frontend always sends a value, backend defaults to `none` when omitted).

Successful responses use the envelope `{ success: true, data, meta }`. Error responses use `{ success: false, error: { code, message } }`; the frontend shows `error.message` in Indonesian when present. `GET /api/jobs` returns pagination metadata in `meta` (`page`, `limit`, `total`, `totalPages`).

The Job detail response includes `status`, `stage`, `progress`, `framingMode`, `clipTemplate`, `engine`, and `clips` (Job list summaries also include `framingMode` and `clipTemplate`). Each clip includes `id`, `order`, `title`, `reason`, `score`, `startSeconds`, `endSeconds`, `streamUrl`, `downloadUrl`, `caption` (`string | null`), and `hashtags` (`string[]`, 0–10 lowercase tags prefixed with `#`); the `title_card` hook title is burned into the video only and is not part of the API response. The frontend displays status and progress, but does not display internal `stage` or `engine` values. The frontend does not send or edit caption/hashtags; `POST /api/jobs` has no caption-related fields. The ZIP download response body includes `captions.txt` alongside the mp4 files, but the frontend only triggers the download and does not parse the archive.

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
| Last updated | 2026-12-28 |
| Team | Not specified |

## 11. Glossary / Acronyms

| Term | Meaning |
|---|---|
| API | Application Programming Interface |
| SPA | Single-Page Application |
| Job | A backend processing task created from a video input |
| Pre-processing | Frontend page that collects duration, language, aspect-ratio, framing-mode, and clip-template options before a Job is submitted |
| Processing | Frontend page showing the progress of a Job |
| Results | Generated clips and their metadata for a completed Job |
| Caption posting | Read-only Bahasa Indonesia post caption + hashtags returned per clip for copying when publishing; not burned into the video |
| REST | Representational State Transfer |
| UI | User Interface |
| MVP | Minimum Viable Product |
| Server State | Data owned by the backend and fetched/cached by the frontend |
| Data Mode | React Router configuration using route objects/loaders/actions and a data router |
