# Shop Frontend (Next.js 16 — Netlify Ready)

Standalone Next.js 16 frontend extracted from the `my247shop` monorepo. Communicates directly with the standalone NestJS backend API via `NEXT_PUBLIC_API_URL`.

## Local Development

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL` (e.g. `http://localhost:8081`).
2. Start the backend server first, then run the frontend:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploying to Netlify

1. Connect this repository (`shop.frontend`) to Netlify.
2. Netlify will automatically read `netlify.toml` (`npm run build`, publish `.next`, Node 20) and apply the Next.js runtime.
3. Add the following Environment Variables in **Site configuration → Environment variables**:
   - `NEXT_PUBLIC_API_URL` — Full HTTPS URL of your deployed backend (e.g. `https://api.my247.shop`, no trailing slash).
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — Your Google OAuth client ID.
   - `NEXT_PUBLIC_GOOGLE_API_KEY` — Your Google Maps/Places API key.
4. On your backend server, add your Netlify domain (and custom domain) to `CORS_ORIGINS`.
5. In Google Cloud Console, add your Netlify domain (and custom domain) to **Authorized JavaScript origins** for Google Sign-In.

> Note: Changing `NEXT_PUBLIC_*` variables in Netlify requires triggering a new deploy because Next.js inlines them at build time.
