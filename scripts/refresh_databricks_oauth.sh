#!/usr/bin/env bash
# ==============================================================================
# Helper script: mints a fresh short-lived OAuth2 access token from your
# authenticated Databricks CLI profile so local Docker containers (seeder,
# ai-triage-worker, dbt) can authenticate to Databricks without long-lived PATs.
#
# Usage:
#   source scripts/refresh_databricks_oauth.sh [profile_name]
# ==============================================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [ -f "$ROOT_DIR/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env"
  set +a
fi

PROFILE="${1:-${DATABRICKS_PROFILE:-}}"
if [ -z "$PROFILE" ]; then
  echo "ERROR: Pass a Databricks CLI profile argument or set DATABRICKS_PROFILE in .env" >&2
  return 1 2>/dev/null || exit 1
fi

TOKEN="$(databricks auth token --profile "$PROFILE" -o json | python3 -c 'import sys,json; print(json.load(sys.stdin)["access_token"])')"

if [ -z "$TOKEN" ]; then
  echo "ERROR: Could not retrieve OAuth token for profile '$PROFILE'. Run: databricks auth login --host <URL> --profile $PROFILE" >&2
  return 1 2>/dev/null || exit 1
fi

export DATABRICKS_TOKEN="$TOKEN"
echo "Fresh Databricks OAuth2 access token exported to DATABRICKS_TOKEN (profile: $PROFILE)"
