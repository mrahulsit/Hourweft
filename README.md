# Hourweft

**Your hours, woven together.**

Hourweft combines **hour** and **weft**, the thread woven across a loom: individual hours and tasks forming a clear record of your work.

A full-stack work-log and timesheet application with registered user accounts, daily records, day/week/month views, reporting, and Excel/PDF import and export.

## Project highlights

- **Separate frontend and API:** Next.js App Router and React UI backed by an Express REST API, written in TypeScript.
- **Account-based data access:** registration, JWT authentication, salted scrypt password hashing, profile editing, password changes, and security-question recovery.
- **Work tracking:** create, edit, duplicate, and delete entries; record projects, categories, descriptions, times, hours, and remarks.
- **Reporting:** dashboard metrics, weekly chart, daily timeline, standard-hours targets, and missing-weekday detection.
- **Timesheet exploration:** day/week/month views, text search, project/category filters, and period totals.
- **Document workflows:** review and edit parsed Excel/PDF rows before importing; export formatted Excel/PDF reports for a week, month, or custom range.
- **Personalization:** responsive navigation, light/dark/system themes, profile images, timezone, default project, and daily-hour preferences.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16.3.4, React 19.2.8, TypeScript |
| UI and forms | Tailwind CSS 4, Radix UI, React Hook Form, Zod, Sonner |
| Backend | Express 5, TypeScript, JWT, Node.js crypto |
| Persistence | PostgreSQL (Neon hosting target), Prisma 5 |
| Files | ExcelJS, jsPDF/AutoTable, Multer, pdf-parse |
| API docs | Swagger UI at /api-docs |

## Documentation

- [Complete implementation record](docs/IMPLEMENTATION.md): features, data model, API routes, validation, and known limitations.
- [Resume and interview highlights](docs/RESUME.md): copy-ready project bullets and implementation evidence.
- [Name and brand decision](docs/NAMING.md): meaning, search screening, and rename scope.
- [Backend setup](Backend/README.md).
- [Frontend setup](Frontend/README.md).

## Local setup

The installed frontend requires Node.js >=20.9.0. A PostgreSQL database is required. Confirm the Node requirements of all installed dependencies for the runtime you use.

```powershell
npm run install:all
```

If the destination files do not already exist, copy Backend/.env.example to Backend/.env and Frontend/.env.example to Frontend/.env.local. Populate the values before starting the application.

| Variable | File | Purpose |
| --- | --- | --- |
| DATABASE_URL | Backend/.env | PostgreSQL connection string |
| JWT_SECRET | Backend/.env | Token-signing secret; configure explicitly |
| PORT | Backend/.env | Default 5000 |
| CORS_ORIGIN | Backend/.env | Comma-separated allowed origins; default http://localhost:3000 |
| APP_EMAIL / APP_PASSWORD | Backend/.env | Optional legacy migration for existing users without password hashes |
| NEXT_PUBLIC_API_URL | Frontend/.env.local | Backend URL; default http://localhost:5000 |

Run these commands against your intended development database:

```powershell
npm run prisma:generate
npm run migrate:deploy
npm run dev
```

Open http://localhost:3000 and register an account. The API runs at http://localhost:5000. Health is available at /api/health; interactive API documentation is at /api-docs.

## Commands

| Command | Purpose |
| --- | --- |
| npm run dev | Start both development servers |
| npm run dev:frontend | Start frontend only |
| npm run dev:backend | Start backend only |
| npm run migrate:dev | Create/apply development migrations |
| npm run migrate:deploy | Apply existing migrations |
| npm run prisma:generate | Generate Prisma client |
| npm --prefix Frontend run build | Frontend production build |
| npm --prefix Frontend start | Serve frontend production build |
| npm --prefix Frontend run lint | Frontend lint |
| npm --prefix Backend run build | Generate client and compile backend |
| npm --prefix Backend start | Start compiled backend |
| npm --prefix Backend test | Backend unit tests (date helpers, timesheet import parsing) |

## Data and behavior

The schema defines User, WorkEntry, and UserSettings. Entries and settings belong to an account. Work dates use PostgreSQL DATE, hours use fixed-precision decimals, and indexes support user/date and user/project queries.

Imports accept up to 10 MB and 1,000 rows per commit. Parsers expect specific layouts; scanned PDFs are unsupported. Import skips dates that already contain entries. Excel exports consolidate by date, while PDF exports list individual entries. Export ranges do not apply the UI's search/project/category filters.

## Current status

Features are documented from source inspection; deployment, user adoption, performance improvements, and production capacity are not verified. See the implementation record for known limitations, including non-expiring login tokens, mixed timezone handling, and import/export round-trip issues.

Hourweft branding is applied to UI, export output, API documentation, package metadata, and project documentation. Existing browser storage keys remain compatible with earlier sessions. Existing Git repository names and external deployments are unchanged.
