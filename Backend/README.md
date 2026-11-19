# Hourweft Backend

TypeScript/Express REST API for Hourweft, backed by PostgreSQL and Prisma. Features include account registration, authentication, user-scoped work entries, dashboard metrics, settings, Excel/PDF imports, and report exports.

## Setup

From this folder:

```powershell
npm install
npm run prisma:generate
# Configure .env from .env.example if not already configured.
# Confirm DATABASE_URL points to the intended database.
npm run prisma:migrate
npm run dev
```

Set DATABASE_URL and JWT_SECRET. PORT defaults to 5000; CORS_ORIGIN defaults to http://localhost:3000 and accepts comma-separated origins. APP_EMAIL and APP_PASSWORD are optional legacy password-migration settings, not a registration allowlist.

The development server uses nodemon and tsx. `npm run build` generates the Prisma client and compiles TypeScript; `npm start` runs dist/index.js. `npm run prisma:migrate:dev` creates/applies development migrations; `npm run prisma:migrate` deploys existing migrations.

## API and data

- Health: /api/health.
- Swagger UI: /api-docs.
- Public authentication flows under /api/auth; profile/password operations require authentication.
- Protected resources: /api/entries, /api/projects, /api/dashboard, /api/settings, /api/import, /api/export.
- Authorization header: Bearer JWT.
- Models: User, WorkEntry, UserSettings; schema and migrations live in prisma/.

See [the implementation record](../docs/IMPLEMENTATION.md) for the full endpoint inventory, field validation, import/export behavior, and known limitations. See [resume highlights](../docs/RESUME.md) for a project summary.
