# rankfix_Ai_frontend

The RankFix AI web app: landing page, free SEO check, dashboard and site audit. It's built with Next.js and deployed on Vercel.

The backend (API and worker) lives in a separate repository. This app never talks to it from the browser directly: every `/api/*` request goes through the rewrite in `next.config.ts`, which forwards it to `API_URL`. Because of that, login cookies stay on this app's own domain.

## Environment variables

| Variable | Example | Purpose |
|---|---|---|
| `API_URL` | `https://rankapi.tesoap.com` | Backend base URL that `/api/*` is forwarded to. Defaults to `http://localhost:4000` |
| `NEXT_PUBLIC_SITE_URL` | `https://rankfix.example` | Production domain, used for canonical and Open Graph URLs |

For local development, put them in `.env.local`. That file is git-ignored.

## Run locally

```bash
npm ci
npm run dev        # http://localhost:3100
```

Run the backend on `localhost:4000` at the same time, or set `API_URL` to a deployed backend.

## Deploy on Vercel

1. Import this repository. The framework is detected as Next.js and the root directory is the repo root.
2. Set `API_URL` and `NEXT_PUBLIC_SITE_URL` under Settings → Environment Variables.
3. Deploy. Then add your domain under Settings → Domains.

On the backend, `FRONTEND_ORIGIN` and `GOOGLE_REDIRECT_URI` (`https://<this domain>/api/gsc/oauth/callback`) must use this app's domain.
