#!/usr/bin/env bash
# ==============================================================================
# Deploys and publishes the Nordic Nest Home AI/BI Dashboard (Lakeview)
# using the Databricks CLI and OAuth profile configured in `.env`.
#
# Usage:
#   ./databricks/dashboard/deploy_dashboard.sh [profile] [warehouse_id] [catalog] [gold_schema]
# ==============================================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DASHBOARD_FILE="$ROOT_DIR/databricks/dashboard/nordic_nest_ai_support_dashboard.lvdash.json"

if [ -f "$ROOT_DIR/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env"
  set +a
fi

PROFILE="${1:-${DATABRICKS_PROFILE:-}}"
DEFAULT_WH_ID="${DATABRICKS_HTTP_PATH##*/}"
WAREHOUSE_ID="${2:-${DEFAULT_WH_ID:-}}"
CATALOG="${3:-${DATABRICKS_CATALOG:-workspace}}"
GOLD_SCHEMA="${4:-${DATABRICKS_GOLD_SCHEMA:-nordic_nest_gold}}"

if [ -z "$PROFILE" ] || [ -z "$WAREHOUSE_ID" ]; then
  echo "ERROR: Set DATABRICKS_PROFILE and DATABRICKS_HTTP_PATH in .env or pass them as arguments." >&2
  exit 1
fi

USER_EMAIL="$(databricks current-user me --profile "$PROFILE" -o json | python3 -c 'import sys,json; print(json.load(sys.stdin)["userName"])')"
PARENT_PATH="/Workspace/Users/${USER_EMAIL}/nordic-nest-home"

databricks workspace mkdirs "$PARENT_PATH" --profile "$PROFILE"

DASHBOARD_ID="$(databricks lakeview create \
  --display-name "Nordic Nest Home — Real-Time AI Support Automation" \
  --warehouse-id "$WAREHOUSE_ID" \
  --dataset-catalog "$CATALOG" \
  --dataset-schema "$GOLD_SCHEMA" \
  --serialized-dashboard "$(cat "$DASHBOARD_FILE")" \
  --json "{\"parent_path\": \"${PARENT_PATH}\"}" \
  --profile "$PROFILE" \
  -o json | python3 -c 'import sys,json; print(json.load(sys.stdin)["dashboard_id"])')"

databricks lakeview publish "$DASHBOARD_ID" \
  --warehouse-id "$WAREHOUSE_ID" \
  --embed-credentials \
  --profile "$PROFILE"

HOST="$(databricks auth env --profile "$PROFILE" -o json | python3 -c 'import sys,json; print(json.load(sys.stdin)["env"]["DATABRICKS_HOST"].rstrip("/"))')"
echo ""
echo "Dashboard deployed and published!"
echo "  Dashboard ID : $DASHBOARD_ID"
echo "  Draft URL    : ${HOST}/dashboardsv3/${DASHBOARD_ID}"
echo "  Published URL: ${HOST}/dashboardsv3/${DASHBOARD_ID}/published"
