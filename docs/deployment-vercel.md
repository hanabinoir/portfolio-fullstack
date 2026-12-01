# Vercel deployment and CI/CD

This guide covers Neon Postgres for Preview, restoring [backup.sql](../backup.sql), and validating the GitHub Actions deploy pipeline.

## Prerequisites

- Vercel team: `lab-hanabi-noir` (or your team slug)
- Two Vercel projects: **backend** (`backend/`, Django) and **frontend** (`frontend/`, Next.js)
- GitHub Actions:
  - Secret: `VERCEL_TOKEN`
  - Variables: `VERCEL_ORG_ID`, `VERCEL_BACKEND_PROJECT_ID`, `VERCEL_FRONTEND_PROJECT_ID`
  - Environment: `preview` (for pull request deploys)
- PostgreSQL client **16+** for restore (`brew install libpq` and add `opt/libpq/bin` to `PATH`)

## Neon Postgres for Preview

**Recommended when Marketplace provisioning fails:** follow the step-by-step **[manual Neon + Vercel guide](deployment-vercel-manual.md)** (Neon console → restore `backup.sql` → paste `DATABASE_URL` into Vercel Preview).

**Optional (Marketplace):** from a machine where `vercel login` succeeds, run `./scripts/setup-vercel-neon-preview.sh`. That requires a valid Neon billing plan on your team (CLI may show e.g. `--billing-plan free_v3`, not `free`). If no plan is available, use the manual guide instead.

When the integration sets `POSTGRES_URL` but not `DATABASE_URL`, add `DATABASE_URL` in the Vercel dashboard (Preview) with the same value.

### Manual restore

```bash
export DATABASE_URL='postgresql://...'   # Preview Neon branch connection string
./scripts/restore-backup-to-database.sh
```

Restore is **destructive** on the target database. Use an empty or disposable Neon branch.

**Do not** run `migrate` after a full restore unless schema intentionally diverged; the dump includes `django_migrations`.

## Backend Preview environment variables

| Variable | Example / notes |
|----------|-----------------|
| `DATABASE_URL` | Neon Preview connection string |
| `DJANGO_SECRET_KEY` | Required in production settings |
| `DJANGO_SETTINGS_MODULE` | `config.settings.production` |
| `DJANGO_ALLOWED_HOSTS` | `.vercel.app` and custom preview hosts |
| `DJANGO_CORS_ALLOWED_ORIGINS` | `https://<frontend-preview-url>` |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | Same as CORS for admin |

## Frontend Preview environment variables

| Variable | Value |
|----------|--------|
| `NEXT_PUBLIC_API_BASE_URL` | `https://<backend-preview>/api/v1` |
| `API_INTERNAL_URL` | Same URL for server-side fetches |

Set these after the first PR deploy so you know the preview hostnames (see PR comments from [deploy.yml](../.github/workflows/deploy.yml)).

## Test Preview Actions

1. Push branch `chore/test-preview-neon` and open a PR into `main`.
2. Workflows:
   - [ci.yml](../.github/workflows/ci.yml) — lint, test, build
   - [deploy.yml](../.github/workflows/deploy.yml) — `vercel pull` → `vercel build` → `vercel deploy` (matrix: backend + frontend)
3. Approve the GitHub **preview** environment if your org requires it.
4. Smoke tests:
   - `GET /api/v1/profile/?lang=en` on the backend preview URL
   - Load the frontend preview; fix CORS/CSRF if the browser blocks requests

Use a **pull request** (not only a branch push) so `TARGET=preview` and the `preview` GitHub Environment align in deploy.yml.

## Security

[backup.sql](../backup.sql) contains application data including admin users and private profile fields. Restore only to non-production databases and keep the file out of public forks if you redact sensitive rows.