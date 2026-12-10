"""
Real-time Databricks Lakehouse Bronze sink using the Databricks SQL Statement
Execution REST API (/api/2.0/sql/statements).

Supports:
  1. OAuth M2M (Service Principal client_id + client_secret) with automatic token refresh
  2. OAuth U2M / access token (DATABRICKS_TOKEN) for local CLI-authenticated Docker runs
"""

from __future__ import annotations

import asyncio
import logging
import time
from datetime import date, datetime
from decimal import Decimal
from typing import Any

import httpx

from common.config import Settings

logger = logging.getLogger(__name__)


def sql_literal(val: Any) -> str:
    """Safely format a Python value as a Databricks Spark SQL literal."""
    if val is None:
        return "NULL"
    if isinstance(val, bool):
        return "TRUE" if val else "FALSE"
    if isinstance(val, (int, float, Decimal)):
        return str(val)
    if isinstance(val, datetime):
        iso = val.isoformat()
        escaped = iso.replace("'", "''")
        return f"CAST('{escaped}' AS TIMESTAMP)"
    if isinstance(val, date):
        return f"DATE '{val.isoformat()}'"
    text = str(val)
    # Escape backslashes and single quotes for Spark SQL string literals
    text = text.replace("\\", "\\\\").replace("'", "\\'").replace("\n", "\\n").replace("\r", "\\r")
    return f"'{text}'"


class DatabricksSqlClient:
    """Lightweight async client for Databricks SQL Statement Execution API."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        # Cached OAuth2 M2M bearer token and its UNIX expiration timestamp
        self._oauth_token: str | None = None
        self._oauth_expiry: float = 0.0
        # Lock ensures concurrent async tasks don't trigger duplicate token refreshes
        self._token_lock = asyncio.Lock()
        self._http = httpx.AsyncClient(timeout=120.0)

    async def close(self) -> None:
        """Close the underlying async HTTP connection pool cleanly on shutdown."""
        await self._http.aclose()

    async def _get_bearer_token(self) -> str:
        """Return a valid OAuth2 bearer token (M2M Service Principal first, CLI OAuth fallback)."""
        # Prefer OAuth M2M Service Principal when configured (recommended for production/Docker)
        if self.settings.databricks_client_id and self.settings.databricks_client_secret:
            async with self._token_lock:
                # Reuse cached token if it has at least 2 minutes of lifetime remaining
                if self._oauth_token and time.time() < self._oauth_expiry - 120:
                    return self._oauth_token
                # Exchange Service Principal credentials at Databricks OIDC token endpoint
                resp = await self._http.post(
                    f"{self.settings.databricks_host}/oidc/v1/token",
                    auth=(self.settings.databricks_client_id, self.settings.databricks_client_secret),
                    data={"grant_type": "client_credentials", "scope": "all-apis"},
                )
                resp.raise_for_status()
                payload = resp.json()
                self._oauth_token = payload["access_token"]
                self._oauth_expiry = time.time() + int(payload.get("expires_in", 3600))
                return self._oauth_token

        # Fallback: short-lived OAuth2 access token exported via `scripts/refresh_databricks_oauth.sh`
        if self.settings.databricks_token:
            return self.settings.databricks_token

        raise RuntimeError(
            "Databricks credentials not configured. Set DATABRICKS_CLIENT_ID + "
            "DATABRICKS_CLIENT_SECRET (OAuth M2M) or DATABRICKS_TOKEN."
        )

    async def execute_sql(self, statement: str, wait_timeout: str = "50s") -> dict[str, Any]:
        """Submit a Spark SQL statement to the Databricks SQL Warehouse and await completion."""
        token = await self._get_bearer_token()
        url = f"{self.settings.databricks_host}/api/2.0/sql/statements"
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        }
        # `on_wait_timeout: CONTINUE` lets us poll cleanly if a serverless warehouse is cold-starting
        body = {
            "warehouse_id": self.settings.databricks_warehouse_id,
            "catalog": self.settings.databricks_catalog,
            "schema": self.settings.databricks_bronze_schema,
            "statement": statement,
            "wait_timeout": wait_timeout,
            "on_wait_timeout": "CONTINUE",
        }
        resp = await self._http.post(url, headers=headers, json=body)
        resp.raise_for_status()
        data = resp.json()
        stmt_id = data.get("statement_id")
        state = data.get("status", {}).get("state")

        # Poll statement status every 1.5s until Databricks finishes executing it
        deadline = time.time() + 180
        while state in {"PENDING", "RUNNING"} and time.time() < deadline:
            await asyncio.sleep(1.5)
            poll = await self._http.get(f"{url}/{stmt_id}", headers=headers)
            poll.raise_for_status()
            data = poll.json()
            state = data.get("status", {}).get("state")

        if state != "SUCCEEDED":
            err = data.get("status", {}).get("error", {})
            raise RuntimeError(f"Databricks SQL statement failed ({state}): {err}")
        return data

    async def insert_rows(
        self,
        table_name: str,
        columns: list[str],
        rows: list[dict[str, Any]],
        chunk_size: int = 100,
    ) -> int:
        """Batch-insert rows into a Unity Catalog Bronze Delta table in chunked multi-row INSERTs."""
        if not rows:
            return 0
        # Backtick-quote three-part Unity Catalog identifier: `catalog`.`schema`.`table`
        fqtn = f"`{self.settings.databricks_catalog}`.`{self.settings.databricks_bronze_schema}`.`{table_name}`"
        col_list = ", ".join(f"`{c}`" for c in columns)
        inserted = 0

        # Split large loads into bounded chunks to keep SQL payload size safe and Delta commits clean
        for i in range(0, len(rows), chunk_size):
            chunk = rows[i : i + chunk_size]
            values_sql = ",\n".join(
                "(" + ", ".join(sql_literal(row.get(c)) for c in columns) + ")"
                for row in chunk
            )
            stmt = f"INSERT INTO {fqtn} ({col_list}) VALUES\n{values_sql}"
            await self.execute_sql(stmt)
            inserted += len(chunk)
        return inserted
