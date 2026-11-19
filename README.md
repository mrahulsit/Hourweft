# Hourweft Frontend

Next.js App Router and React frontend for Hourweft. Built with TypeScript, Tailwind CSS, Radix UI, React Hook Form, Zod, and Sonner.

## Setup

From this folder, run `npm install`. Configure NEXT_PUBLIC_API_URL in .env.local using .env.example if needed; the default is http://localhost:5000. Run `npm run dev` and open http://localhost:3000.

The installed Next.js package requires Node.js >=20.9.0. Run the backend separately or use `npm run dev` from the repository root to start both applications.

## Pages

| Route | Purpose |
| --- | --- |
| /login | Login, registration, security-question password recovery |
| / | Dashboard metrics, chart, and today's work |
| /daily | Date navigation, entries, totals, daily target |
| /timesheet | Day/week/month views, search, filters, report exports |
| /import | Excel/PDF upload, editable preview, import results |
| /settings | Employee name, project, timezone, daily hours, theme |

Shared UI includes profile/password dialogs, entry drawers, responsive navigation, theme controls, confirmations, and toast notifications. Existing browser storage keys are retained for session/preference compatibility after the Hourweft rename.

## Commands

- `npm run dev`: development server.
- `npm run build`: production build.
- `npm start`: production server.
- `npm run lint`: ESLint.

See [the implementation record](../docs/IMPLEMENTATION.md) for source-level specifications and limitations, and [resume highlights](../docs/RESUME.md) for project presentation.
