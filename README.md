# WorkLog Frontend

Next.js App Router frontend for **WorkLog** — a personal timesheet tracker.

Stack: Next.js 16, TypeScript, Tailwind CSS v4, shadcn/ui-style components, React Hook Form + Zod, Sonner toasts.

## Setup

```bash
npm install
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL
npm run dev                  # http://localhost:3000
```

## Environment variables

| Variable | Description | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | URL of the WorkLog backend API | `http://localhost:5000` |

## Pages

| Route | Description |
| --- | --- |
| `/login` | Google sign-in |
| `/` | Dashboard (month stats, missing weekdays, today's entries) |
| `/daily` | Daily log grouped by date |
| `/timesheet` | Monthly timesheet with Excel/PDF export |
| `/settings` | Preferences (employee name, default project, timezone, standard hours) |

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |

Everything runs against the Express backend in `../Backend`. See the [root README](../README.md) for the full setup guide.