"""
Seeds both:
  1. Local operational PostgreSQL tables (products, customers, orders, order_items, support_emails_seed)
  2. Databricks Unity Catalog Bronze reference tables (bronze_products, bronze_customers,
     bronze_orders, bronze_order_items, bronze_support_emails_ground_truth)

Idempotent: safe to re-run (uses ON CONFLICT DO NOTHING in Postgres and
CREATE OR REPLACE / TRUNCATE + INSERT for reference tables in Databricks).
"""

from __future__ import annotations

import asyncio
import csv
import os
import sys
import time
from datetime import datetime
from pathlib import Path
from typing import Any

import psycopg
from dotenv import load_dotenv

# Ensure `services/` is importable whether run locally or inside Docker
THIS_DIR = Path(__file__).resolve().parent
SERVICES_DIR = THIS_DIR.parent
ROOT_DIR = SERVICES_DIR.parent
if str(SERVICES_DIR) not in sys.path:
    sys.path.insert(0, str(SERVICES_DIR))

from common.config import Settings, load_settings
from common.databricks_sink import DatabricksSqlClient

DATA_DIR = Path(os.getenv("DATA_DIR", str(ROOT_DIR / "data" / "generated")))


def load_csv(name: str) -> list[dict[str, str]]:
    """Read one generated synthetic CSV file from DATA_DIR into a list of row dicts."""
    path = DATA_DIR / f"{name}.csv"
    if not path.exists():
        raise FileNotFoundError(
            f"Missing generated dataset file: {path}. Run generate_dataset.py first."
        )
    with path.open("r", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def parse_bool(v: str | bool) -> bool:
    if isinstance(v, bool):
        return v
    return str(v).strip().lower() in {"true", "1", "yes"}


def parse_ts(v: str) -> datetime:
    return datetime.fromisoformat(v.replace("Z", "+00:00"))


def wait_for_postgres(dsn: str, timeout_s: int = 60) -> None:
    """Block until PostgreSQL accepts SQL connections inside the Docker Compose network."""
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            with psycopg.connect(dsn, connect_timeout=3) as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT 1")
                return
        except Exception:
            time.sleep(2)
    raise RuntimeError(f"PostgreSQL not reachable within {timeout_s}s")


def seed_postgres(settings: Settings) -> dict[str, list[dict[str, str]]]:
    """Idempotently load all 5 synthetic reference/seed tables into local PostgreSQL."""
    print("Connecting to PostgreSQL...", flush=True)
    wait_for_postgres(settings.pg_dsn)

    products = load_csv("products")
    customers = load_csv("customers")
    orders = load_csv("orders")
    order_items = load_csv("order_items")
    emails = load_csv("support_emails")

    with psycopg.connect(settings.pg_dsn) as conn:
        with conn.cursor() as cur:
            # Products
            cur.executemany(
                """
                INSERT INTO products (
                    product_id, sku, product_name, category, sub_category,
                    unit_price_eur, cost_eur, is_fragile, material, short_description
                ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                ON CONFLICT (product_id) DO NOTHING
                """,
                [
                    (
                        r["product_id"],
                        r["sku"],
                        r["product_name"],
                        r["category"],
                        r["sub_category"],
                        float(r["unit_price_eur"]),
                        float(r["cost_eur"]),
                        parse_bool(r["is_fragile"]),
                        r["material"],
                        r["short_description"],
                    )
                    for r in products
                ],
            )

            # Customers
            cur.executemany(
                """
                INSERT INTO customers (
                    customer_id, first_name, last_name, email, country, city,
                    preferred_language, loyalty_tier, registered_at
                ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)
                ON CONFLICT (customer_id) DO NOTHING
                """,
                [
                    (
                        r["customer_id"],
                        r["first_name"],
                        r["last_name"],
                        r["email"],
                        r["country"],
                        r["city"],
                        r["preferred_language"],
                        r["loyalty_tier"],
                        r["registered_at"],
                    )
                    for r in customers
                ],
            )

            # Orders
            cur.executemany(
                """
                INSERT INTO orders (
                    order_id, customer_id, order_date, order_status, shipping_country,
                    carrier, tracking_number, item_count, total_amount_eur
                ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)
                ON CONFLICT (order_id) DO NOTHING
                """,
                [
                    (
                        r["order_id"],
                        r["customer_id"],
                        r["order_date"],
                        r["order_status"],
                        r["shipping_country"],
                        r["carrier"],
                        r["tracking_number"] or None,
                        int(r["item_count"]),
                        float(r["total_amount_eur"]),
                    )
                    for r in orders
                ],
            )

            # Order Items
            cur.executemany(
                """
                INSERT INTO order_items (
                    order_item_id, order_id, product_id, quantity, unit_price_eur, line_total_eur
                ) VALUES (%s,%s,%s,%s,%s,%s)
                ON CONFLICT (order_item_id) DO NOTHING
                """,
                [
                    (
                        int(r["order_item_id"]),
                        r["order_id"],
                        r["product_id"],
                        int(r["quantity"]),
                        float(r["unit_price_eur"]),
                        float(r["line_total_eur"]),
                    )
                    for r in order_items
                ],
            )

            # Support Emails Seed
            cur.executemany(
                """
                INSERT INTO support_emails_seed (
                    email_id, received_at, sender_email, sender_name, subject, body,
                    expected_is_existing_customer, expected_customer_id, expected_order_id,
                    expected_product_id, expected_language, expected_category,
                    expected_is_urgent, expected_complexity
                ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                ON CONFLICT (email_id) DO NOTHING
                """,
                [
                    (
                        r["email_id"],
                        r["received_at"],
                        r["sender_email"],
                        r["sender_name"],
                        r["subject"],
                        r["body"],
                        parse_bool(r["expected_is_existing_customer"]),
                        r["expected_customer_id"] or None,
                        r["expected_order_id"] or None,
                        r["expected_product_id"] or None,
                        r["expected_language"],
                        r["expected_category"],
                        parse_bool(r["expected_is_urgent"]),
                        r["expected_complexity"],
                    )
                    for r in emails
                ],
            )

            # Optionally reset simulation state if RESET_SIMULATION=true
            if os.getenv("RESET_SIMULATION", "false").lower() == "true":
                print("RESET_SIMULATION=true -> Clearing prior triage runs and resetting seed flags...", flush=True)
                cur.execute("TRUNCATE TABLE manual_review_queue, automated_actions, email_triage_results RESTART IDENTITY CASCADE")
                cur.execute("UPDATE support_emails_seed SET sent_to_kafka = FALSE, sent_at = NULL")

        conn.commit()

    print(
        f"PostgreSQL seeded: products={len(products)}, customers={len(customers)}, "
        f"orders={len(orders)}, order_items={len(order_items)}, support_emails={len(emails)}",
        flush=True,
    )
    return {
        "products": products,
        "customers": customers,
        "orders": orders,
        "order_items": order_items,
        "emails": emails,
    }


async def seed_databricks_bronze(settings: Settings, data: dict[str, list[dict[str, str]]]) -> None:
    """Create Unity Catalog schemas/Bronze Delta tables and bulk-load the 5 reference datasets."""
    if not settings.databricks_enabled:
        print("Databricks credentials not configured — skipping Databricks Bronze seed.", flush=True)
        return
    if os.getenv("SKIP_DATABRICKS_SEED", "false").lower() == "true":
        print("SKIP_DATABRICKS_SEED=true — skipping Databricks Bronze reference load.", flush=True)
        return

    client = DatabricksSqlClient(settings)
    cat = settings.databricks_catalog
    sch = settings.databricks_bronze_schema
    try:
        print(f"Ensuring Databricks schemas and Bronze tables in `{cat}`.`{sch}`...", flush=True)
        ddl_statements = [
            f"CREATE SCHEMA IF NOT EXISTS `{cat}`.`{sch}`",
            f"CREATE SCHEMA IF NOT EXISTS `{cat}`.`{os.getenv('DATABRICKS_SILVER_SCHEMA', 'nordic_nest_silver')}`",
            f"CREATE SCHEMA IF NOT EXISTS `{cat}`.`{os.getenv('DATABRICKS_GOLD_SCHEMA', 'nordic_nest_gold')}`",
            f"""
            CREATE TABLE IF NOT EXISTS `{cat}`.`{sch}`.`bronze_products` (
                product_id STRING,
                sku STRING,
                product_name STRING,
                category STRING,
                sub_category STRING,
                unit_price_eur DOUBLE,
                cost_eur DOUBLE,
                is_fragile BOOLEAN,
                material STRING,
                short_description STRING
            ) USING DELTA
            """,
            f"""
            CREATE TABLE IF NOT EXISTS `{cat}`.`{sch}`.`bronze_customers` (
                customer_id STRING,
                first_name STRING,
                last_name STRING,
                email STRING,
                country STRING,
                city STRING,
                preferred_language STRING,
                loyalty_tier STRING,
                registered_at TIMESTAMP
            ) USING DELTA
            """,
            f"""
            CREATE TABLE IF NOT EXISTS `{cat}`.`{sch}`.`bronze_orders` (
                order_id STRING,
                customer_id STRING,
                order_date TIMESTAMP,
                order_status STRING,
                shipping_country STRING,
                carrier STRING,
                tracking_number STRING,
                item_count INT,
                total_amount_eur DOUBLE
            ) USING DELTA
            """,
            f"""
            CREATE TABLE IF NOT EXISTS `{cat}`.`{sch}`.`bronze_order_items` (
                order_item_id INT,
                order_id STRING,
                product_id STRING,
                quantity INT,
                unit_price_eur DOUBLE,
                line_total_eur DOUBLE
            ) USING DELTA
            """,
            f"""
            CREATE TABLE IF NOT EXISTS `{cat}`.`{sch}`.`bronze_support_emails_ground_truth` (
                email_id STRING,
                received_at TIMESTAMP,
                expected_is_existing_customer BOOLEAN,
                expected_customer_id STRING,
                expected_order_id STRING,
                expected_product_id STRING,
                expected_language STRING,
                expected_category STRING,
                expected_is_urgent BOOLEAN,
                expected_complexity STRING
            ) USING DELTA
            """,
            f"""
            CREATE TABLE IF NOT EXISTS `{cat}`.`{sch}`.`bronze_email_triage_events` (
                email_id STRING,
                received_at TIMESTAMP,
                processed_at TIMESTAMP,
                sender_email STRING,
                sender_name STRING,
                subject STRING,
                is_existing_customer BOOLEAN,
                matched_customer_id STRING,
                related_order_id STRING,
                related_product_ids STRING,
                related_product_categories STRING,
                detected_language STRING,
                category STRING,
                is_urgent BOOLEAN,
                urgency_reason STRING,
                sentiment STRING,
                sentiment_score DOUBLE,
                confidence_score DOUBLE,
                routing_decision STRING,
                guardrail_override BOOLEAN,
                guardrail_reason STRING,
                recommended_action STRING,
                recommended_reply STRING,
                ai_reasoning STRING,
                model_used STRING,
                llm_latency_ms INT,
                prompt_tokens INT,
                completion_tokens INT
            ) USING DELTA
            """,
            f"""
            CREATE TABLE IF NOT EXISTS `{cat}`.`{sch}`.`bronze_automated_actions` (
                email_id STRING,
                action_type STRING,
                action_status STRING,
                routing_decision STRING,
                executed_at TIMESTAMP,
                assigned_team STRING,
                priority STRING,
                payload_json STRING
            ) USING DELTA
            """,
        ]
        for stmt in ddl_statements:
            await client.execute_sql(stmt)

        # Truncate and reload static reference tables cleanly
        for tbl in [
            "bronze_products",
            "bronze_customers",
            "bronze_orders",
            "bronze_order_items",
            "bronze_support_emails_ground_truth",
        ]:
            await client.execute_sql(f"TRUNCATE TABLE `{cat}`.`{sch}`.`{tbl}`")

        if os.getenv("RESET_SIMULATION", "false").lower() == "true":
            await client.execute_sql(f"TRUNCATE TABLE `{cat}`.`{sch}`.`bronze_email_triage_events`")
            await client.execute_sql(f"TRUNCATE TABLE `{cat}`.`{sch}`.`bronze_automated_actions`")

        # Load reference tables in parallel-safe batches
        prod_rows = [
            {
                "product_id": r["product_id"],
                "sku": r["sku"],
                "product_name": r["product_name"],
                "category": r["category"],
                "sub_category": r["sub_category"],
                "unit_price_eur": float(r["unit_price_eur"]),
                "cost_eur": float(r["cost_eur"]),
                "is_fragile": parse_bool(r["is_fragile"]),
                "material": r["material"],
                "short_description": r["short_description"],
            }
            for r in data["products"]
        ]
        await client.insert_rows("bronze_products", list(prod_rows[0].keys()), prod_rows, chunk_size=50)
        print(f"  -> Databricks bronze_products loaded ({len(prod_rows)} rows)", flush=True)

        cust_rows = [
            {
                "customer_id": r["customer_id"],
                "first_name": r["first_name"],
                "last_name": r["last_name"],
                "email": r["email"],
                "country": r["country"],
                "city": r["city"],
                "preferred_language": r["preferred_language"],
                "loyalty_tier": r["loyalty_tier"],
                "registered_at": parse_ts(r["registered_at"]),
            }
            for r in data["customers"]
        ]
        await client.insert_rows("bronze_customers", list(cust_rows[0].keys()), cust_rows, chunk_size=200)
        print(f"  -> Databricks bronze_customers loaded ({len(cust_rows)} rows)", flush=True)

        order_rows = [
            {
                "order_id": r["order_id"],
                "customer_id": r["customer_id"],
                "order_date": parse_ts(r["order_date"]),
                "order_status": r["order_status"],
                "shipping_country": r["shipping_country"],
                "carrier": r["carrier"],
                "tracking_number": r["tracking_number"] or None,
                "item_count": int(r["item_count"]),
                "total_amount_eur": float(r["total_amount_eur"]),
            }
            for r in data["orders"]
        ]
        await client.insert_rows("bronze_orders", list(order_rows[0].keys()), order_rows, chunk_size=250)
        print(f"  -> Databricks bronze_orders loaded ({len(order_rows)} rows)", flush=True)

        item_rows = [
            {
                "order_item_id": int(r["order_item_id"]),
                "order_id": r["order_id"],
                "product_id": r["product_id"],
                "quantity": int(r["quantity"]),
                "unit_price_eur": float(r["unit_price_eur"]),
                "line_total_eur": float(r["line_total_eur"]),
            }
            for r in data["order_items"]
        ]
        await client.insert_rows("bronze_order_items", list(item_rows[0].keys()), item_rows, chunk_size=400)
        print(f"  -> Databricks bronze_order_items loaded ({len(item_rows)} rows)", flush=True)

        gt_rows = [
            {
                "email_id": r["email_id"],
                "received_at": parse_ts(r["received_at"]),
                "expected_is_existing_customer": parse_bool(r["expected_is_existing_customer"]),
                "expected_customer_id": r["expected_customer_id"] or None,
                "expected_order_id": r["expected_order_id"] or None,
                "expected_product_id": r["expected_product_id"] or None,
                "expected_language": r["expected_language"],
                "expected_category": r["expected_category"],
                "expected_is_urgent": parse_bool(r["expected_is_urgent"]),
                "expected_complexity": r["expected_complexity"],
            }
            for r in data["emails"]
        ]
        await client.insert_rows(
            "bronze_support_emails_ground_truth", list(gt_rows[0].keys()), gt_rows, chunk_size=150
        )
        print(
            f"  -> Databricks bronze_support_emails_ground_truth loaded ({len(gt_rows)} rows)",
            flush=True,
        )
    finally:
        await client.close()


async def main() -> None:
    load_dotenv(ROOT_DIR / ".env")
    settings = load_settings()
    data = seed_postgres(settings)
    await seed_databricks_bronze(settings, data)
    print("Seeding complete!", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
