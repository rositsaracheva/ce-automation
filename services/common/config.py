"""Centralized environment-based configuration for all Nordic Nest Home services."""

from __future__ import annotations

import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    """Immutable runtime settings loaded once from `.env` / container environment variables."""

    # Inceptron API credentials and DeepSeek V4 Flash model identifiers
    inceptron_api_key: str
    inceptron_base_url: str
    inceptron_gen_model: str
    inceptron_triage_model: str

    # Local PostgreSQL operational database connection details
    pg_host: str
    pg_port: int
    pg_db: str
    pg_user: str
    pg_password: str

    # Apache Kafka broker, topics (main stream + Dead Letter Queue), and consumer group
    kafka_bootstrap_servers: str
    kafka_email_topic: str
    kafka_dlq_topic: str
    kafka_consumer_group: str

    # Traffic simulation cadence (publishes a random batch of 1-10 emails every 5 seconds)
    simulator_interval_seconds: float
    simulator_min_batch: int
    simulator_max_batch: int

    # Deterministic AI routing thresholds & mandatory compliance overrides
    confidence_auto_threshold: float
    confidence_audit_threshold: float
    always_manual_categories: tuple[str, ...]
    triage_max_concurrency: int

    # Databricks Unity Catalog & SQL Warehouse settings for real-time Bronze ingestion
    databricks_host: str
    databricks_http_path: str
    databricks_catalog: str
    databricks_bronze_schema: str
    databricks_client_id: str
    databricks_client_secret: str
    databricks_token: str

    @property
    def pg_dsn(self) -> str:
        """Build a libpq-compatible PostgreSQL connection string for psycopg."""
        return (
            f"host={self.pg_host} port={self.pg_port} dbname={self.pg_db} "
            f"user={self.pg_user} password={self.pg_password}"
        )

    @property
    def databricks_warehouse_id(self) -> str:
        """Extract the SQL Warehouse ID from its HTTP path (e.g., `/sql/1.0/warehouses/<id>`)."""
        path = self.databricks_http_path.strip().rstrip("/")
        return path.split("/")[-1] if path else ""

    @property
    def databricks_enabled(self) -> bool:
        """Return True only when both Databricks endpoint and OAuth credentials are present."""
        has_host = bool(self.databricks_host and self.databricks_warehouse_id)
        has_auth = bool(
            (self.databricks_client_id and self.databricks_client_secret)
            or self.databricks_token
        )
        return has_host and has_auth


def load_settings() -> Settings:
    """Read environment variables with sensible local-Docker defaults into a Settings object."""
    # Parse comma-separated compliance categories that must ALWAYS go to manual human review
    manual_cats = tuple(
        c.strip().upper()
        for c in os.getenv("ALWAYS_MANUAL_CATEGORIES", "GDPR_REQUEST").split(",")
        if c.strip()
    )
    return Settings(
        inceptron_api_key=os.getenv("INCEPTRON_API_KEY", "").strip(),
        inceptron_base_url=os.getenv("INCEPTRON_BASE_URL", "https://api.inceptron.io/v1").strip(),
        inceptron_gen_model=os.getenv(
            "INCEPTRON_GEN_MODEL", "deepseek-ai/DeepSeek-V4.1-Flash-1017"
        ).strip(),
        inceptron_triage_model=os.getenv(
            "INCEPTRON_TRIAGE_MODEL", "deepseek-ai/DeepSeek-V4.1-Flash-1017"
        ).strip(),
        pg_host=os.getenv("POSTGRES_HOST", "postgres").strip(),
        pg_port=int(os.getenv("POSTGRES_PORT", "5432")),
        pg_db=os.getenv("POSTGRES_DB", "nordic_nest").strip(),
        pg_user=os.getenv("POSTGRES_USER", "nordic_admin").strip(),
        pg_password=os.getenv("POSTGRES_PASSWORD", "nordic_nest_local_2026").strip(),
        kafka_bootstrap_servers=os.getenv("KAFKA_BOOTSTRAP_SERVERS", "kafka:9092").strip(),
        kafka_email_topic=os.getenv("KAFKA_EMAIL_TOPIC", "nordic_nest.support.emails.raw").strip(),
        kafka_dlq_topic=os.getenv("KAFKA_DLQ_TOPIC", "nordic_nest.support.emails.dlq").strip(),
        kafka_consumer_group=os.getenv("KAFKA_CONSUMER_GROUP", "nordic_nest_ai_triage_v1").strip(),
        simulator_interval_seconds=float(os.getenv("SIMULATOR_INTERVAL_SECONDS", "5")),
        simulator_min_batch=int(os.getenv("SIMULATOR_MIN_BATCH", "1")),
        simulator_max_batch=int(os.getenv("SIMULATOR_MAX_BATCH", "10")),
        confidence_auto_threshold=float(os.getenv("CONFIDENCE_AUTO_THRESHOLD", "95")),
        confidence_audit_threshold=float(os.getenv("CONFIDENCE_AUDIT_THRESHOLD", "85")),
        always_manual_categories=manual_cats,
        triage_max_concurrency=int(os.getenv("TRIAGE_MAX_CONCURRENCY", "5")),
        databricks_host=os.getenv("DATABRICKS_HOST", "").strip().rstrip("/"),
        databricks_http_path=os.getenv("DATABRICKS_HTTP_PATH", "").strip(),
        databricks_catalog=os.getenv("DATABRICKS_CATALOG", "workspace").strip(),
        databricks_bronze_schema=os.getenv("DATABRICKS_BRONZE_SCHEMA", "nordic_nest_bronze").strip(),
        databricks_client_id=os.getenv("DATABRICKS_CLIENT_ID", "").strip(),
        databricks_client_secret=os.getenv("DATABRICKS_CLIENT_SECRET", "").strip(),
        databricks_token=os.getenv("DATABRICKS_TOKEN", "").strip(),
    )
