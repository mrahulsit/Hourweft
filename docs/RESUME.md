# Hourweft — resume and interview highlights

Prepared: 16 November 2026. Use the bullets that reflect your personal contribution. The claims below describe implemented code; they do not imply measured business impact, production deployment, or user adoption.

## Copy-ready project entry

**Hourweft | Full-Stack Work Logging & Timesheet Application**  
**Technologies:** Next.js, React, TypeScript, Node.js, Express, PostgreSQL, Prisma, Tailwind CSS, JWT, Zod, ExcelJS, jsPDF.

- Built a full-stack timesheet application with Next.js, Express, and PostgreSQL, supporting account-based work logs, entry management, and day/week/month reporting.
- Implemented JWT authentication, salted scrypt password hashing, and user-scoped API access; modeled relational data with Prisma migrations and composite indexes for user/date and user/project queries.
- Developed Excel/PDF import workflows with editable previews, row validation, and existing-date checks, plus formatted report exports for weekly, monthly, and custom date ranges.
- Created a responsive dashboard with work-hour metrics, weekly activity charts, daily timelines, search/filter controls, and light/dark themes using React and Tailwind CSS.

## Short version for a compact resume

**Hourweft — Full-Stack Timesheet Tracker | Next.js, Express, TypeScript, PostgreSQL, Prisma**

- Built account-based work logging with JWT authentication, user-scoped records, and daily, weekly, and monthly timesheet views.
- Implemented editable Excel/PDF imports and formatted report exports, alongside dashboard metrics, search, filters, and responsive theme support.

## Major engineering areas

| Area | What to highlight | Implementation evidence |
| --- | --- | --- |
| Full-stack architecture | Separate typed frontend/API applications, HTTP request handling, authenticated resource access | Frontend/src/lib/api.ts; Backend/src/index.ts |
| Authentication | Registration, login, salted password hashes, profile updates, password change/recovery | Backend/src/routes/auth.ts; Backend/src/middleware/auth.ts |
| Relational modeling | User-to-entry relationships, one settings record per user, date-only records, decimal hours, composite indexes | Backend/prisma/schema.prisma; Backend/prisma/migrations/ |
| Work-entry workflow | CRUD, duplication, validation, project suggestions, time-derived duration | Backend/src/routes/entries.ts; Frontend/src/components/entry-drawer.tsx |
| Reporting and visualization | Monthly totals, logged days, missing weekdays, weekly chart, daily timeline | Backend/src/routes/dashboard.ts; Frontend/src/components/dashboard/ |
| Import pipeline | Multipart upload, file parsing, editable preview, row validation, bulk creation | Backend/src/routes/import.ts; Backend/src/lib/import-parse.ts; Frontend/src/app/(app)/import/page.tsx |
| Report generation | Excel daily consolidation; PDF entry tables; custom date selection and download | Backend/src/lib/excel.ts; Backend/src/lib/pdf.ts; Backend/src/routes/export.ts |
| Frontend usability | Responsive navigation, reusable dialogs/drawers, form validation, filters, themes | Frontend/src/components/; Frontend/src/lib/theme.tsx |

## Interview explanation

"Hourweft is a work-log and timesheet application that turns daily entries into a reviewable record of work. The frontend uses Next.js and React, while an Express API handles authentication, validation, persistence, and document processing. PostgreSQL stores account-owned entries through Prisma. Users can review daily, weekly, and monthly views, import existing timesheets with a preview step, and export formatted Excel or PDF reports. The name combines hour and weft: individual hours woven into a work story."

## Concrete details you can discuss

- Why the frontend and API are separate, and how the API client attaches bearer tokens and handles unauthorized responses.
- Why work dates are DATE values rather than timestamps and hours use decimal storage.
- How owner checks prevent an authenticated user from updating another user's entry.
- Why import parsing is separated from committing reviewed rows.
- How Excel combines entries by date while PDF preserves individual entry rows.
- How browser-local time and configured timezone differences can affect date boundaries, and how you would unify them.
- Why current date-based import skipping differs from true record-level deduplication.

## Claims to keep precise

- Upload limit: 10 MB; import batch limit: 1,000 rows. These are configured limits, not performance benchmarks.
- Describe security mechanisms explicitly; do not claim production-grade security, MFA, or expiring login sessions.
- PDF import extracts text from supported layouts; it is not OCR or AI document understanding.
- Say account-based or multi-user; organization tenancy, teams, roles, and manager approvals are not implemented.
- Do not claim real-time collaboration, a running stopwatch, payroll, billing, or offline synchronization.
- Do not add percentages for time saved, response-time improvements, user counts, or uptime without measurements.
- Add a live deployment URL only after verifying a deployment. Existing repository names do not need to match the display name.

## Evidence and verification

The source inspection and branding review found the implementation described above. Frontend ESLint and TypeScript checks passed during the rename. Package names match lockfile metadata and logo references resolve. Backend compilation was not completed because Backend/node_modules is absent. Production build, deployment, and end-to-end workflow validation are not established by these checks.

For the complete implementation inventory and limitations, see [IMPLEMENTATION.md](IMPLEMENTATION.md). For the brand meaning and name screening, see [NAMING.md](NAMING.md).
