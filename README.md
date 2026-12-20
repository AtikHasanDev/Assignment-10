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
