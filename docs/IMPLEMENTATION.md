# Application implementation record

Reviewed: 16 November 2026  
Current application name: Hourweft  
Package version: 1.0.0

## Status and scope

This document records functionality present in the source code, architecture, configuration, and known limitations. It is a source-inspection baseline, not a claim that each feature has passed runtime acceptance testing or that the application is deployed. Implementation dates and authorship are not inferred from the files.

The application provides personal time and work tracking for multiple registered users. Each account owns its entries and preferences. The frontend and backend are separate applications.

## Implemented functionality

### Accounts and profiles

- Email/password registration and login with lowercase, trimmed email normalization.
- Optional name and profile image during registration.
- Security question and answer collected for password recovery.
- Password recovery: retrieve question, verify answer, issue reset token, set password.
- Authenticated password changes requiring the current password.
- Profile name and image updates, including image removal.
- JWT bearer authentication and browser-local token storage.
- Protected routes and user-scoped entry/settings access.
- Legacy migration of an existing account without a password hash using APP_EMAIL and APP_PASSWORD.

Passwords require at least six characters and use salted Node.js scrypt hashing. Security answers are normalized to lowercase and hashed. Reset tokens expire after 15 minutes. Login tokens currently have no configured expiry. Profile images are data URLs limited to 2,000,000 characters; names are trimmed to 100 characters.

### Work entries

- Add multiple entries on a date.
- Edit, delete with UI confirmation, and duplicate entries.
- Project autocomplete from the user's previous project names and configured default project.
- Select category, work date, start/end time, description, and remarks.
- Calculate duration from start/end times in the form, including overnight periods.
- Retrieve monthly entries and today's entries, with total hours.
- Refresh visible records after saves.

| Field | Behavior |
| --- | --- |
| id | Generated CUID |
| userId | Owner relationship |
| workDate | PostgreSQL DATE; API uses YYYY-MM-DD |
| project | Required nonblank text |
| category | Text; create API defaults to Development |
| description | Required nonblank text |
| hours | Greater than zero, at most 24 per entry; Decimal(5,2) |
| startTime/endTime | Optional in storage/API; HH:mm; required by entry form |
| remarks | Optional text |
| createdAt/updatedAt | Automatic timestamps |

UI categories: Development, UI/UX, Webflow, Design, Documentation, Meeting, Research, Testing, Other. These are UI choices; the backend does not enforce a category enum.

Duplication copies the original date, project, category, description, hours, times, and remarks into a new entry.

### Dashboard and daily log

- Personalized greeting.
- Today's hours, week-to-date hours, monthly hours, and logged-day metrics.
- Weekly activity chart and today's timeline.
- Entry actions accessible from dashboard records.
- Daily date navigation and selected-day entries.
- Daily total compared with configured standard hours.
- API statistics: total hours, days logged, entry count, days in month, missing weekdays.

Missing weekdays are Monday through Friday without any entries across the entire selected month, including future dates. Holidays and leave are not modeled.

### Timesheets

- Day, week, and month views with period navigation.
- Text search, project filtering, and category filtering.
- Entries grouped by date and week.
- Hours and entry totals for the visible filtered records.
- Export dialog with week, month, and custom date ranges.

### Imports

- Excel and text-based PDF upload.
- Parse preview with detected project, rows, and warnings.
- Select, edit, or remove preview rows before committing.
- Commit validation and created/skipped/error counts.
- In-memory uploads with a 10 MB limit.
- Maximum 1,000 rows per commit.

Excel parsing uses the first worksheet, locates a header whose first cell is Date, and reads date from column 1, description from column 3, and hours from column 4. Text dates use day-abbreviated-month-year patterns; native Excel date values are also accepted. Project metadata can be detected from a row beginning with Project.

PDF parsing extracts text and recognizes date-led records; it has no OCR. This is a format-specific parser, not a general document importer. Use .xlsx for Excel files: although the extension check also accepts .xls, the implementation uses the XLSX loader.

Imported data contains date, project, category, description, and hours. Missing category defaults to Other. Start/end times and remarks are not imported. A row is skipped if the user already has any entry on that date. The skipDuplicates input does not change that behavior. Repeated dates inside the incoming batch are not separately deduplicated against one another.

### Exports

| Property | Excel | PDF |
| --- | --- | --- |
| Format | XLSX | PDF |
| Range | Month or custom dates; UI supports week shortcut | Same |
| Rows | One consolidated row per recorded date | One row per entry |
| Columns | Date, weekday, descriptions, hours, remarks | Date, description, hours, remarks |
| Totals | Daily totals and grand total | Overall total and total footer |
| Styling | Blue header, borders, wrapped text, autofilter | Branded header and styled table |
| Identity | Workbook creator | Employee name and period |

Descriptions and remarks are joined with line breaks in Excel. PDF employee name falls back from settings to profile name. Filenames contain the start and end dates. Empty ranges produce a no-entries message. Export selection is date-based; UI project/category/search filters are not passed to the export API. Dedicated project, category, and start/end-time columns are absent.

### Settings and presentation

| Preference | Default / validation |
| --- | --- |
| Employee name | Empty; used for PDF export |
| Default project | Empty; included in project suggestions |
| Timezone | Asia/Kolkata; fixed supported list |
| Standard daily hours | 8; greater than zero and at most 24 |
| Theme | system; accepts light, dark, system |

Supported timezones: Asia/Kolkata, Asia/Dubai, Asia/Singapore, Europe/London, Europe/Paris, America/New_York, America/Los_Angeles, Australia/Sydney, Pacific/Auckland.

The UI includes desktop sidebar navigation, mobile top/bottom navigation, profile controls, drawers, dialogs, date/time controls, loading states, empty states, icons, and toast notifications.

## Pages

| Route | Purpose |
| --- | --- |
| /login | Login, registration, password recovery |
| / | Dashboard |
| /daily | Daily work log |
| /timesheet | Timesheet views, filters, exports |
| /import | Upload and review imports |
| /settings | User preferences |

## Architecture and dependencies

Browser -> Next.js frontend -> Express REST API -> Prisma -> PostgreSQL.

| Layer | Declared technology |
| --- | --- |
| Frontend | Next.js 16.3.4, React 19.2.8, TypeScript |
| UI | Tailwind CSS 4, Radix UI, shadcn-style components, Lucide, Geist |
| Forms | React Hook Form, Zod, hookform resolvers |
| Feedback/date controls | Sonner, React Day Picker |
| Backend | Express ^5.2.1, TypeScript ^5.9.3 |
| Database | PostgreSQL, Prisma/client ^5.22.0; documented hosting target Neon |
| Authentication | jsonwebtoken, Node.js crypto |
| Excel | ExcelJS ^4.4.0 |
| PDF generation | jsPDF ^4.2.1, AutoTable ^5.0.8 |
| Upload/PDF extraction | Multer ^2.3.0, pdf-parse ^2.4.5 |
| API documentation | swagger-jsdoc, swagger-ui-express |
| Development | concurrently, nodemon, tsx, ESLint |

Versions above are package declarations, not proof of the deployed dependency inventory. bcryptjs is declared, but the inspected authentication implementation uses scrypt.

## Data model

### User

id, unique email, optional name/image/passwordHash/securityQuestion/securityAnswerHash, createdAt, updatedAt; relationships to many WorkEntry records and optional UserSettings.

### WorkEntry

See field table above. Indexes on (userId, workDate) and (userId, project). Deleting a user cascades to their entries.

### UserSettings

id, unique userId, employeeName, defaultProject, timezone, standardHours Decimal(4,2), theme. Deleting a user cascades to their settings.

Migration files cover initial schema, user authentication fields, theme, and entry start/end times. Project names and categories are strings rather than separate database entities.

## API reference

All paths below use /api except Swagger UI. Protected endpoints require Authorization: Bearer <token>.

| Method | Path | Access / purpose |
| --- | --- | --- |
| GET | /health | Public process-health response and timestamp |
| POST | /auth/register | Public registration |
| POST | /auth/login | Public login |
| POST | /auth/forgot-password | Public question retrieval |
| POST | /auth/forgot-password/verify | Public answer verification/reset token |
| POST | /auth/reset-password | Requires reset token |
| GET | /auth/me | Protected profile |
| PUT | /auth/me | Protected profile update |
| PUT | /auth/password | Protected password change |
| PUT | /auth/avatar | Protected image update/removal |
| GET | /entries | Protected monthly list; month/year query |
| POST | /entries | Protected entry creation |
| GET | /entries/today | Protected today's entries |
| PUT | /entries/:id | Protected partial entry update |
| DELETE | /entries/:id | Protected entry deletion |
| POST | /entries/:id/duplicate | Protected duplication |
| GET | /projects | Protected suggestions; optional q query |
| GET | /dashboard | Protected monthly metrics; month/year query |
| GET | /settings | Protected preferences and timezone choices |
| PUT | /settings | Protected preference updates |
| GET | /export/excel | Protected XLSX; month/year or startDate/endDate |
| GET | /export/pdf | Protected PDF; same range parameters |
| POST | /import/parse | Protected multipart upload; file field |
| POST | /import/commit | Protected rows payload |

Swagger UI is mounted at /api-docs. Its schema has not been audited for parity with every route. Health does not test database connectivity. Invalid month/year query values fall back to the current period; accepted years are 1900-2100. An invalid custom export range falls back to monthly selection.

## Configuration and local operation

The installed Next.js package declares Node.js >=20.9.0. Other dependencies may impose additional runtime requirements; the older README recommendation of Node 18 is insufficient for this frontend.

| Variable | Location | Purpose |
| --- | --- | --- |
| DATABASE_URL | Backend/.env | PostgreSQL connection string |
| JWT_SECRET | Backend/.env | Signing key; code has a development fallback |
| PORT | Backend/.env | API port; default 5000 |
| CORS_ORIGIN | Backend/.env | Comma-separated allowed origins; default http://localhost:3000 |
| APP_EMAIL / APP_PASSWORD | Backend/.env | Legacy password migration only |
| NEXT_PUBLIC_API_URL | Frontend/.env.local | API address; default http://localhost:5000 |

Do not put actual credentials in documentation or version control. Backend dotenv loads from its process working directory. Root npm scripts run backend commands with Backend as the package directory; use Backend/.env.

Local setup from the repository root:

```powershell
npm run install:all
Copy-Item Backend/.env.example Backend/.env
Copy-Item Frontend/.env.example Frontend/.env.local
# Fill in environment values before continuing.
npm run prisma:generate
npm run migrate:deploy
npm run dev
```

Copy example files only when the target environment files do not already exist. Migrations modify the database identified by DATABASE_URL; choose the intended environment before running them.

| Command | Purpose |
| --- | --- |
| npm run dev | Run frontend and backend together |
| npm run dev:backend | API development server |
| npm run dev:frontend | UI development server |
| npm run prisma:generate | Generate Prisma client |
| npm run migrate:deploy | Apply existing migrations |
| npm run migrate:dev | Development migration workflow |
| npm --prefix Backend run build | Generate client and compile backend |
| npm --prefix Backend start | Run compiled backend |
| npm --prefix Frontend run build | Build frontend |
| npm --prefix Frontend start | Serve frontend production build |
| npm --prefix Frontend run lint | Frontend lint |

Backend JSON body limit is 6 MB. CORS allows configured origins and credentials. Production requires a reachable PostgreSQL service, backend process, frontend service, and matching API/CORS configuration. No deployment, backup, uptime, or capacity guarantee was verified during this inspection.

## Known limitations and follow-up work

1. Earlier READMEs described single-account authentication; root/frontend/backend READMEs have now been updated to reflect registration and multiple users.
2. Login tokens have no configured expiry or revocation; password changes do not invalidate existing tokens.
3. No implemented MFA, email verification, authentication rate limiting, or role-based administration was found.
4. The backend has a development JWT-secret fallback; production must configure JWT_SECRET.
5. Backend today/month defaults respect saved timezone, but frontend helpers use browser-local dates and export formatters use host-local date methods.
6. Missing weekdays include future weekdays and do not account for holidays or leave.
7. Hours are limited per entry, not per day. Overlapping entries are not rejected. API does not enforce consistency between stored hours and time range.
8. Date validation checks format and JavaScript parsing, not a strict round-trip calendar-date validation.
9. Frontend and API time requirements differ; equal start/end validation also differs between creation and update.
10. Import skipping is based on an existing date, potentially skipping legitimate additional work on that date.
11. Import/export date formats differ: exports generate DD-MM-YYYY text while parsers expect abbreviated month names or native Excel dates. Reliable round-trip import is not established.
12. PDF import is layout-dependent and cannot read scanned images. Legacy XLS support is not established.
13. Timesheet exports do not apply UI search/project/category filters.
14. Dashboard week-to-date calculations use current-month entries, potentially omitting the previous-month portion of a boundary week.
15. Monthly entry queries are unpaginated. No load-testing evidence or capacity specification was found.
16. No automated test suite was found in inspected source files. Runtime, accessibility, responsive-layout, and deployment verification remain outstanding.

Not implemented in the inspected code: organizations/teams, manager approval, timesheet submission/locking, billing rates, invoices, payroll, holiday/leave management, live stopwatch, audit history, offline sync, and notification integrations.

## Documentation work completed in this review

- Inspected root/frontend/backend documentation and package definitions.
- Inspected authentication, entries, dashboard, settings, project, import, and export implementations.
- Inspected schema, migration inventory, frontend routes, key forms, and API client.
- Recorded implemented behavior, validation limits, configuration, and API inventory here.
- Distinguished source-level implementation from unverified runtime behavior.
- Renamed application branding to Hourweft after web screening; see NAMING.md for meaning, search evidence, and scope.
- Recorded the user's final confirmation of Hourweft, refreshed the setup READMEs, and added RESUME.md with implementation-backed project bullets and interview highlights.

## Source map

- Backend/prisma/schema.prisma: data model.
- Backend/prisma/migrations/: schema migration history.
- Backend/src/index.ts: service setup, route mounts, request limits.
- Backend/src/middleware/auth.ts: token issuance and authentication.
- Backend/src/routes/: endpoint implementations.
- Backend/src/lib/import-parse.ts: import assumptions.
- Backend/src/lib/excel.ts and pdf.ts: export formats.
- Backend/src/lib/utils.ts: dates, missing weekdays, timezone list.
- Frontend/src/app/: pages and layouts.
- Frontend/src/components/: entry/profile/export forms and reusable UI.
- Frontend/src/lib/api.ts: request handling and token storage.
- Frontend/src/lib/constants.ts: categories, types, local-date helpers.
- Root, Backend, and Frontend package.json: dependencies and executable scripts.
