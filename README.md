# WorkLog Backend

Express REST API for **WorkLog** — a personal timesheet tracker.

Stack: Express 5, Prisma ORM, Neon PostgreSQL, TypeScript, JWT auth, ExcelJS, jsPDF + AutoTable.

## Setup

```bash
npm install
cp .env.example .env          # fill in your values
npm run prisma:generate
npm run prisma:migrate:deploy # or migrate:dev during development
npm run dev                   # http://localhost:5000
```

## Environment variables

See `.env.example`. All variables are required for full functionality:

- `DATABASE_URL` — Neon PostgreSQL connection string
- `JWT_SECRET` — secret for signing auth tokens
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Google OAuth app
- `GOOGLE_CALLBACK_URL` — public callback URL (e.g. `http://localhost:5000/api/auth/google/callback`)
- `ALLOWED_EMAIL` — the single Google account allowed in
- `FRONTEND_URL` — frontend origin for post-login redirect
- `PORT` — server port (default `5000`)
- `CORS_ORIGIN` — comma-separated allowed origins

## Routes

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| GET | `/api/auth/google` | Start Google OAuth |
| GET | `/api/auth/google/callback` | OAuth callback (issues JWT) |
| GET | `/api/auth/me` | Current user |
| GET | `/api/entries?month=&year=` | Monthly entries |
| GET | `/api/entries/today` | Today's entries |
| POST | `/api/entries` | Create entry |
| PUT | `/api/entries/:id` | Update entry |
| DELETE | `/api/entries/:id` | Delete entry |
| POST | `/api/entries/:id/duplicate` | Duplicate entry |
| GET | `/api/projects?q=` | Project suggestions |
| GET | `/api/dashboard?month=&year=` | Monthly stats |
| GET | `/api/settings` | User settings |
| PUT | `/api/settings` | Update settings |
| GET | `/api/export/excel?month=&year=` | Monthly Excel |
| GET | `/api/export/pdf?month=&year=` | Monthly PDF |

## Database

`prisma/schema.prisma` defines `User`, `WorkEntry`, and `UserSettings`. `workDate` is a `DATE` type so it is unaffected by timezone conversions.

Migrations live in `prisma/migrations/`. Apply with `npm run prisma:migrate:deploy`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server with reload |
| `npm run build` | Compile TypeScript |
| `npm start` | Run compiled app |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:migrate` | Deploy migrations |
| `npm run prisma:migrate:dev` | Create + apply dev migration |