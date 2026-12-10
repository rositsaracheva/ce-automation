#!/usr/bin/env bash
# ==============================================================================
# Nordic Nest Home — Replay Email Simulation From Zero
#
# Preserves the generated catalog, customers, orders, and 450-email dataset,
# while cleanly wiping ONLY the streaming/AI simulation state:
#   1. Stops email-simulator & ai-triage-worker
#   2. Deletes & recreates Kafka topics (raw + DLQ) and resets consumer group
#   3. Truncates local PostgreSQL AI triage/action/queue tables & resets seed flags
#   4. Truncates Databricks Bronze live event tables (dashboard resets to 0/450)
#   5. Restarts ai-triage-worker and email-simulator from email #1
#
# Usage:
#   ./scripts/replay_simulation.sh [databricks_cli_profile]
#   (or: make replay)
# ==============================================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

PROFILE="${1:-${DATABRICKS_PROFILE:-}}"
NO_START="${REPLAY_NO_START:-false}"

EMAIL_TOPIC="${KAFKA_EMAIL_TOPIC:-nordic_nest.support.emails.raw}"
DLQ_TOPIC="${KAFKA_DLQ_TOPIC:-nordic_nest.support.emails.dlq}"
CONSUMER_GROUP="${KAFKA_CONSUMER_GROUP:-nordic_nest_ai_triage_v1}"
PG_USER="${POSTGRES_USER:-nordic_admin}"
PG_DB="${POSTGRES_DB:-nordic_nest}"
DBX_CATALOG="${DATABRICKS_CATALOG:-workspace}"
DBX_BRONZE="${DATABRICKS_BRONZE_SCHEMA:-nordic_nest_bronze}"
DBX_WH_ID="${DATABRICKS_HTTP_PATH##*/}"

echo "========================================================================"
echo " Nordic Nest Home — Resetting & Replaying Live Email Simulation"
echo "========================================================================"

echo "[1/5] Stopping simulator and AI triage worker..."
docker compose stop email-simulator ai-triage-worker >/dev/null 2>&1 || true
docker compose rm -f email-simulator >/dev/null 2>&1 || true

echo "[2/5] Ensuring Postgres and Kafka are running..."
docker compose up -d postgres kafka kafka-ui
echo "      Waiting for Kafka broker readiness..."
until docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list >/dev/null 2>&1; do
  sleep 2
done

echo "[3/5] Purging Kafka topics ('$EMAIL_TOPIC', '$DLQ_TOPIC') and consumer group '$CONSUMER_GROUP'..."
docker compose exec -T kafka /opt/kafka/bin/kafka-consumer-groups.sh \
  --bootstrap-server localhost:9092 --delete --group "$CONSUMER_GROUP" >/dev/null 2>&1 || true
docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh \
  --bootstrap-server localhost:9092 --delete --topic "$EMAIL_TOPIC" >/dev/null 2>&1 || true
docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh \
  --bootstrap-server localhost:9092 --delete --topic "$DLQ_TOPIC" >/dev/null 2>&1 || true

sleep 3

docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh \
  --bootstrap-server localhost:9092 --create --if-not-exists \
  --topic "$EMAIL_TOPIC" --partitions 3 --replication-factor 1 >/dev/null
docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh \
  --bootstrap-server localhost:9092 --create --if-not-exists \
  --topic "$DLQ_TOPIC" --partitions 1 --replication-factor 1 >/dev/null
echo "      Kafka topics cleanly recreated."

echo "[4/5] Resetting PostgreSQL triage results & unsent email flags..."
docker compose exec -T postgres psql -U "$PG_USER" -d "$PG_DB" -v ON_ERROR_STOP=1 <<'SQL'
TRUNCATE TABLE manual_review_queue, automated_actions, email_triage_results RESTART IDENTITY CASCADE;
UPDATE support_emails_seed SET sent_to_kafka = FALSE, sent_at = NULL;
SQL
echo "      PostgreSQL reset complete (products, customers, orders & 450 seed emails preserved)."

echo "[5/5] Truncating Databricks Bronze streaming tables in ${DBX_CATALOG}.${DBX_BRONZE}..."
if [ -z "${DATABRICKS_CLIENT_ID:-}" ] || [ -z "${DATABRICKS_CLIENT_SECRET:-}" ]; then
  # Mint a fresh short-lived OAuth2 token from the local Databricks CLI profile
  # shellcheck disable=SC1091
  source "$ROOT_DIR/scripts/refresh_databricks_oauth.sh" "$PROFILE"
fi

if [ -n "${DATABRICKS_HOST:-}" ] && [ -n "${DBX_WH_ID:-}" ]; then
  python3 - "$DBX_CATALOG" "$DBX_BRONZE" "$DBX_WH_ID" <<'PY'
import json, os, sys, time, urllib.request

catalog, bronze, wh_id = sys.argv[1], sys.argv[2], sys.argv[3]
host = os.environ["DATABRICKS_HOST"].rstrip("/")
token = os.environ.get("DATABRICKS_TOKEN", "")

if not token and os.environ.get("DATABRICKS_CLIENT_ID") and os.environ.get("DATABRICKS_CLIENT_SECRET"):
    import base64
    auth = base64.b64encode(
        f"{os.environ['DATABRICKS_CLIENT_ID']}:{os.environ['DATABRICKS_CLIENT_SECRET']}".encode()
    ).decode()
    req = urllib.request.Request(
        f"{host}/oidc/v1/token",
        data=b"grant_type=client_credentials&scope=all-apis",
        headers={"Authorization": f"Basic {auth}", "Content-Type": "application/x-www-form-urlencoded"},
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        token = json.loads(r.read().decode())["access_token"]

def run_sql(stmt: str) -> None:
    url = f"{host}/api/2.0/sql/statements"
    payload = json.dumps({
        "warehouse_id": wh_id,
        "catalog": catalog,
        "schema": bronze,
        "statement": stmt,
        "wait_timeout": "50s",
        "on_wait_timeout": "CONTINUE",
    }).encode()
    req = urllib.request.Request(
        url, data=payload,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=60) as r:
        res = json.loads(r.read().decode())
    sid = res["statement_id"]
    state = res["status"]["state"]
    while state in ("PENDING", "RUNNING"):
        time.sleep(1.5)
        poll_req = urllib.request.Request(
            f"{url}/{sid}", headers={"Authorization": f"Bearer {token}"}
        )
        with urllib.request.urlopen(poll_req, timeout=30) as pr:
            res = json.loads(pr.read().decode())
        state = res["status"]["state"]
    if state != "SUCCEEDED":
        raise RuntimeError(f"SQL failed ({state}): {res}")

for tbl in ("bronze_email_triage_events", "bronze_automated_actions"):
    run_sql(f"TRUNCATE TABLE `{catalog}`.`{bronze}`.`{tbl}`")
    print(f"      Truncated {catalog}.{bronze}.{tbl}")
PY
else
  echo "      [warn] Databricks host/warehouse not configured in .env — skipped Databricks truncate."
fi

if [ "$NO_START" = "true" ]; then
  echo "Reset finished (REPLAY_NO_START=true; containers not restarted)."
  exit 0
fi

echo ""
echo "Starting fresh live simulation (ai-triage-worker + email-simulator)..."
echo "Press Ctrl+C anytime to stop tailing logs (or run: docker compose logs -f)."
echo ""
docker compose up -d --no-deps ai-triage-worker email-simulator
docker compose logs -f email-simulator ai-triage-worker
