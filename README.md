# KrishiHaat client

A farm-to-home marketplace for pre-ordering seasonal produce in Bangladesh.

## Local development

Use Node.js 24 and npm. From the repository root, run the following in PowerShell.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open [localhost:3000](http://localhost:3000). The starter page runs independently of the [Express API](https://github.com/AtikHasanDev/Assignment-10-server), which defaults to port 5000.

Only public URLs belong in the `NEXT_PUBLIC_*` settings.

## Checks

Run `npm run lint`, `npm run typecheck`, and `npm run build`. Use `npm start` to serve the production build.

Built with Next.js App Router, React, TypeScript, Tailwind CSS and PostCSS.

## Authentication foundation

Run the API on port 5000 alongside the client. Use localhost for both so the browser can send the session cookie. Set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_AUTH_URL to the Express origin, without a trailing /api path.

- Use the helpers in src/lib/auth/client.ts for email registration, login and Google sign-in.
- In client components, use useAuth() for the current user, pending state, refresh, logout and session-scoped Axios client. Use api.get("/api/auth/me") for protected data and publicApi for public data.
- The auth provider waits for session restoration before redirecting private routes. The server enforces permissions on every protected API request.
- Run npm test on Node.js 24 for routing and token handling tests.

## Gemini description writer

Verified operators can open **Dashboard → Add a Batch**, choose a crop and district, and expand **Draft a description with Gemini**. Add optional harvest notes without personal details, then generate a draft. Review its accuracy and choose **Replace description** to insert it. You can edit the text before publishing or write manually if Gemini is unavailable.

The client calls the protected Express endpoint `POST /api/ai/batch-description`. Configure Gemini in the server repository only. No Gemini key belongs in the frontend.

## Gemini storage tips and recipes

Sign in as a buyer and open **Harvest Batches → View Details** or a paid order under **Dashboard → My Orders**. Choose **Get Gemini tips** for storage recommendations and two simple recipes with ingredients and instructions. Generation is optional and never changes an order.

The client sends a batch ID to the protected Express endpoint POST /api/ai/kitchen-tips. Only the crop name and category are shared with Gemini. The server uses the existing Gemini configuration. If the quota is exhausted, try again later.
