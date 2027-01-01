# Clipze Frontend

Web app for **Clipze**, a tool that turns one long video into short, ready-to-post clips. Users submit a video file or public URL, choose processing options (duration, aspect ratio, framing, clip template, subtitle preset, or a Campaign Kit campaign), watch processing progress, and preview, copy captions, and download the generated clips.

Built with React 19, Vite, TypeScript, Tailwind CSS v4, shadcn/ui, TanStack Query, and React Router. All Job data comes from the NestJS backend through its REST API; the frontend never calls the Python Worker or reads backend files directly.

## Screenshots

Home — paste a video link or upload a file:

![Clipze home page](docs/screenshots/home.png)

Pre-processing — processing options, framing, clip template, and subtitle preset:

![Clipze pre-processing options](docs/screenshots/pre-processing.png)

Project detail — generated clips with burned-in subtitles and title card, AI captions and hashtags, score, and downloads:

![Clipze project detail with generated clips](docs/screenshots/project-detail.png)

## Documentation

| Document | What it covers |
| --- | --- |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Routing, layouts, feature structure, state management, API integration, styling |
| [`AGENTS.md`](AGENTS.md) | Working rules and boundaries for coding agents |
| [Backend docs](https://github.com/anggawidiana/clipze-be) | NestJS API and Python Worker (owns the public API contract) |
| [PRD](https://github.com/anggawidiana/clipze-docs/blob/master/docs/prd.md) | Product scope, user stories, acceptance criteria (maintained in `clipze-docs`) |

## Requirements

- Node.js `^20.19.0` or `>=22.12.0` with npm
- The backend running locally (see [`clipze-be`](https://github.com/anggawidiana/clipze-be)), or another reachable NestJS API URL

## Setup

```bash
npm install
cp .env.example .env
```

`.env` holds one variable:

```dotenv
VITE_API_BASE_URL=http://localhost:3000/api
```

The value is the NestJS API base URL including the `/api` prefix. Never put secrets in `VITE_` variables; they are exposed to the browser.

## Scripts

| Task | Command |
| --- | --- |
| Dev server | `npm run dev` |
| Build (typecheck + bundle) | `npm run build` |
| Lint | `npm run lint` |
| Preview production build | `npm run preview` |

There is no test script configured yet.

## License

[MIT](LICENSE) © 2027 A.A.Angga Widiana Putra
