"""
Nordic Nest Home — Chronological Email Traffic Simulator.

Reads the 450 synthetic customer support emails from PostgreSQL in chronological
order (`received_at ASC, email_id ASC`). Every 5 seconds, picks a random integer
between 1 and 10 and publishes that many raw emails to Apache Kafka topic
`nordic_nest.support.emails.raw`, stopping cleanly once the last email is sent.

IMPORTANT: Publishes ONLY raw email fields (subject, body, sender_email,
sender_name, received_at, email_id). Ground-truth columns are NEVER sent to Kafka.
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
import random
import sys
from datetime import datetime, timezone
from pathlib import Path

import psycopg
from aiokafka import AIOKafkaProducer
from dotenv import load_dotenv

SERVICES_DIR = Path(__file__).resolve().parents[1]
ROOT_DIR = SERVICES_DIR.parent
if str(SERVICES_DIR) not in sys.path:
    sys.path.insert(0, str(SERVICES_DIR))

from common.config import load_settings

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [EMAIL-SIMULATOR] %(levelname)s %(message)s",
)
logger = logging.getLogger(__name__)


def fetch_unsent_emails(dsn: str) -> list[dict]:
    """Fetch all unsent raw customer emails in strict chronological order (no ground-truth columns)."""
    with psycopg.connect(dsn) as conn:
        with conn.cursor() as cur:
            # Select ONLY customer-visible email fields so the AI worker never sees expected labels
            cur.execute(
                """
                SELECT email_id, received_at, sender_email, sender_name, subject, body
                FROM support_emails_seed
                WHERE sent_to_kafka = FALSE
                ORDER BY received_at ASC, email_id ASC
                """
            )
            cols = [d.name for d in cur.description]
            return [dict(zip(cols, row)) for row in cur.fetchall()]


def mark_emails_sent(dsn: str, email_ids: list[str]) -> None:
    """Persist dispatch progress in PostgreSQL so restarts resume instead of re-sending duplicates."""
    if not email_ids:
        return
    with psycopg.connect(dsn) as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE support_emails_seed
                SET sent_to_kafka = TRUE, sent_at = NOW()
                WHERE email_id = ANY(%s)
                """,
                (email_ids,),
            )
        conn.commit()


async def start_producer_with_retry(bootstrap_servers: str) -> AIOKafkaProducer:
    """Connect to the Kafka broker with retries while Docker finishes container boot."""
    for attempt in range(1, 31):
        try:
            # `acks="all"` ensures each email event is durably committed by Kafka before moving on
            producer = AIOKafkaProducer(
                bootstrap_servers=bootstrap_servers,
                value_serializer=lambda v: json.dumps(v, ensure_ascii=False).encode("utf-8"),
                key_serializer=lambda k: k.encode("utf-8") if k else None,
                acks="all",
            )
            await producer.start()
            logger.info("Connected to Kafka at %s", bootstrap_servers)
            return producer
        except Exception as exc:
            logger.warning("Waiting for Kafka (%d/30): %s", attempt, exc)
            await asyncio.sleep(2)
    raise RuntimeError("Could not connect to Kafka after 30 attempts")


async def run_simulator() -> None:
    """Main simulation loop: emits 1-10 emails every 5 seconds until the entire inbox is sent."""
    load_dotenv(ROOT_DIR / ".env")
    settings = load_settings()

    # Wait for the one-shot seeder container to populate `support_emails_seed`
    for attempt in range(1, 60):
        try:
            with psycopg.connect(settings.pg_dsn) as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT COUNT(*) FROM support_emails_seed")
                    total_rows = cur.fetchone()[0]
                    if total_rows > 0:
                        break
        except Exception as exc:
            logger.info("Waiting for PostgreSQL seed table (%d/60): %s", attempt, exc)
        await asyncio.sleep(2)

    # Support explicit full replay when SIMULATOR_RESET=true is passed
    if os.getenv("SIMULATOR_RESET", "false").lower() == "true":
        logger.info("SIMULATOR_RESET=true -> resetting sent_to_kafka flags to FALSE")
        with psycopg.connect(settings.pg_dsn) as conn:
            with conn.cursor() as cur:
                cur.execute("UPDATE support_emails_seed SET sent_to_kafka = FALSE, sent_at = NULL")
            conn.commit()

    emails = fetch_unsent_emails(settings.pg_dsn)
    total_to_send = len(emails)
    if total_to_send == 0:
        logger.info(
            "All emails in support_emails_seed have already been published to Kafka. "
            "Set SIMULATOR_RESET=true to replay."
        )
        return

    # Brief grace period so the AI triage worker finishes subscribing before batch #1 lands
    startup_delay = float(os.getenv("SIMULATOR_STARTUP_DELAY_SECONDS", "6"))
    if startup_delay > 0:
        logger.info("Waiting %.1fs for AI triage consumer readiness...", startup_delay)
        await asyncio.sleep(startup_delay)

    producer = await start_producer_with_retry(settings.kafka_bootstrap_servers)
    rng = random.Random()

    sent_count = 0
    batch_num = 0
    cursor = 0

    logger.info(
        "Starting simulation: %d chronological emails -> topic '%s' (%d-%d emails every %.1fs)",
        total_to_send,
        settings.kafka_email_topic,
        settings.simulator_min_batch,
        settings.simulator_max_batch,
        settings.simulator_interval_seconds,
    )

    try:
        while cursor < total_to_send:
            batch_num += 1
            # Randomly pick between 1 and 10 emails to mimic realistic bursts in inbox volume
            batch_size = rng.randint(settings.simulator_min_batch, settings.simulator_max_batch)
            chunk = emails[cursor : cursor + batch_size]
            cursor += len(chunk)

            sent_ids: list[str] = []
            for row in chunk:
                # Build the raw Kafka event payload (partitioned by `email_id` key)
                payload = {
                    "email_id": row["email_id"],
                    "received_at": row["received_at"].isoformat(),
                    "published_at": datetime.now(timezone.utc).isoformat(),
                    "sender_email": row["sender_email"],
                    "sender_name": row["sender_name"],
                    "subject": row["subject"],
                    "body": row["body"],
                }
                await producer.send_and_wait(
                    settings.kafka_email_topic,
                    key=row["email_id"],
                    value=payload,
                )
                sent_ids.append(row["email_id"])

            # Mark batch as dispatched and sleep 5s before the next wave
            mark_emails_sent(settings.pg_dsn, sent_ids)
            sent_count += len(sent_ids)
            logger.info(
                "[Batch %02d] Dispatched %2d emails (%s..%s) | Progress: %d/%d (%.1f%%)",
                batch_num,
                len(sent_ids),
                sent_ids[0],
                sent_ids[-1],
                sent_count,
                total_to_send,
                100.0 * sent_count / total_to_send,
            )

            if cursor < total_to_send:
                await asyncio.sleep(settings.simulator_interval_seconds)

        logger.info("Simulation complete! All %d emails published to Kafka.", sent_count)
    finally:
        await producer.stop()


if __name__ == "__main__":
    asyncio.run(run_simulator())
