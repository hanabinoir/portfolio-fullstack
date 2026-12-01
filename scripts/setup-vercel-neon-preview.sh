#!/usr/bin/env bash
# One-time: link backend on Vercel, install Neon for Preview, pull DATABASE_URL, restore backup.
# If Marketplace Neon has no billing plan, use docs/deployment-vercel-manual.md instead.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
TEAM_SLUG="${VERCEL_TEAM_SLUG:-lab-hanabi-noir}"
NEON_NAME="${NEON_INTEGRATION_NAME:-portfolio-preview-db}"

if ! command -v vercel >/dev/null 2>&1; then
  echo "Install the Vercel CLI: npm i -g vercel" >&2
  exit 1
fi

echo "Ensure you are logged in: vercel whoami"
vercel whoami --scope "$TEAM_SLUG"

vercel integration accept-terms neon --yes --scope "$TEAM_SLUG"

cd "$ROOT_DIR/backend"
LINK_ARGS=(--scope "$TEAM_SLUG" --yes)
if [[ -n "${VERCEL_BACKEND_PROJECT:-}" ]]; then
  LINK_ARGS+=(--project "$VERCEL_BACKEND_PROJECT")
fi
vercel link "${LINK_ARGS[@]}"

# integration add has no -y; use global --non-interactive (CLI 68+)
vercel --scope "$TEAM_SLUG" --non-interactive integration add neon \
  --name "$NEON_NAME" \
  --billing-plan "${NEON_BILLING_PLAN:-free_v3}" \
  --environment preview

vercel env pull .env.preview.local --scope "$TEAM_SLUG" --environment=preview --yes

set -a
# shellcheck disable=SC1091
source .env.preview.local
set +a

if [[ -z "${DATABASE_URL:-}" && -n "${POSTGRES_URL:-}" ]]; then
  export DATABASE_URL="$POSTGRES_URL"
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "No DATABASE_URL or POSTGRES_URL in .env.preview.local; map Neon URL to DATABASE_URL in Vercel." >&2
  exit 1
fi

"$ROOT_DIR/scripts/restore-backup-to-database.sh"

cat <<EOF

Next steps (Vercel dashboard → backend project → Preview):

  DJANGO_SETTINGS_MODULE=config.settings.production
  DJANGO_SECRET_KEY=<strong random>
  DJANGO_ALLOWED_HOSTS=.vercel.app
  DJANGO_CORS_ALLOWED_ORIGINS=https://<frontend-preview-host>
  DJANGO_CSRF_TRUSTED_ORIGINS=https://<frontend-preview-host>

Frontend project Preview:

  NEXT_PUBLIC_API_BASE_URL=https://<backend-preview-host>/api/v1
  API_INTERNAL_URL=https://<backend-preview-host>/api/v1

GitHub repository variables: VERCEL_ORG_ID, VERCEL_BACKEND_PROJECT_ID, VERCEL_FRONTEND_PROJECT_ID
Secret: VERCEL_TOKEN

Open a PR to run .github/workflows/deploy.yml (preview environment).
EOF