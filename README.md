# KrishiHaat

[Live marketplace](https://krishihaat-atikhasan.vercel.app) · [Client source](https://github.com/AtikHasanDev/Assignment-10) · [API source](https://github.com/AtikHasanDev/Assignment-10-server) · [API readiness](https://krishihaat-api-j0na.onrender.com/api/health/ready)

KrishiHaat connects buyers in Bangladesh with farmer groups before harvest. Buyers choose a farm, reserve produce by the kilogram and track delivery. The demo uses SSLCommerz sandbox payments. No money changes hands.



| Role | Demo email | What to try |
| --- | --- | --- |
| Admin | admin@krishihaat.example.com | Explore revenue in the interactive chart, filter transactions, inspect batches, manage crops and verify operators. |
| Verified operator | operator@krishihaat.example.com | Open My Batches to see buyers and harvest progress. Use Add a Batch to preview the Gemini writer and image upload. |
| Buyer | buyer@krishihaat.example.com | Compare batches, review delivery charges, try sandbox checkout and compare My Orders with Payment History. |

All roles can update their profile and photo. The public site and dashboard share a light and dark theme.

## Marketplace and checkout

1. Browse the six latest available harvests or explore seasonal crops on the homepage.
2. Open [Harvest Batches](https://krishihaat-atikhasan.vercel.app/batches). Search by crop or title, filter by category and district, then sort by price or harvest date. The server returns nine results per page. Reloading preserves the URL filters.
3. Choose a whole number of kilograms within the batch limits. Review the delivery address and total before entering the sandbox.
4. After gateway validation, the server updates stock conditionally. A competing payment that can no longer be fulfilled appears as cancelled with a refund pending. Operators can dispatch, deliver or cancel a harvest and its associated orders.

## Technology

- Next.js App Router, React, TypeScript, Tailwind CSS, PostCSS, Radix Slot, Motion, Lucide React, next-themes and Sonner power the interface.
- Better Auth handles email and Google sign-in. Axios and TanStack Query load API data. React Hook Form, Hookform Resolvers and Zod validate input. Recharts renders admin revenue.
- See [package.json](package.json) for every dependency and version range. The Express API uses Mongoose, MongoDB transactions and aggregation, JWT authorization, ImgBB, Gemini and SSLCommerz.

## Local development

Use Node.js 24 and npm. From the repository root, run the following in PowerShell.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open [localhost:3000](http://localhost:3000). Start the [Express API](https://github.com/AtikHasanDev/Assignment-10-server) on port 5000 first. Use a separate development database with replica set support for checkout.

Only public URLs belong in the `NEXT_PUBLIC_*` settings.

## Checks

Run `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build`. Use `npm start` to serve the production build.

Built with Next.js App Router, React, TypeScript, Tailwind CSS and PostCSS.

## Authentication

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

## Deployment checklist

1. Reserve the client and API HTTPS origins. Prefer sibling hosts on the same site to keep session cookies working. Use bare origins without paths or trailing slashes.
2. On the Express host, set CLIENT_URL to the client origin. This controls both CORS and Better Auth trusted origins. Set BETTER_AUTH_URL to the HTTPS client origin and PAYMENT_SERVER_URL to the HTTPS API origin. Register the client origin plus /api/auth/callback/google with Google. Next.js proxies /api/auth requests to the Express host so the browser can use first-party session cookies. SSLCommerz callbacks go directly to Express. Keep all provider credentials and database settings on the server.
3. Build the server with npm ci and npm run build on Node 24. Start with npm start and include public/harvest. Check /api/health/ready. Follow the server README for migrating demo image URLs after deployment.
4. Before building Next.js, set NEXT_PUBLIC_SITE_URL to the client origin and both NEXT_PUBLIC_API_URL and NEXT_PUBLIC_AUTH_URL to the API origin. Use host environment settings or a private .env.production.local file. Run npm run check:deploy for configuration and npm run check:deploy -- --live for database readiness and credentialed CORS. These checks do not change data.
5. Use npm ci and npm run build on the client host. Rebuild after public URL changes. Test direct links and refresh My Orders while signed in. Verify Google login, buyer Gemini tips, operator uploads and admin dashboards.
6. Run a sandbox checkout for success, failure and cancellation. Verify the gateway can POST to the API under /api/payment/ for success, fail, cancel and ipn. Confirm the result screen and order history agree and stock changes only once.
