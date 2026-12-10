"""
Nordic Nest Home — Real-Time Kafka AI Customer Support Triage Worker.

Flow:
  1. Consumes raw customer support emails from Kafka (`nordic_nest.support.emails.raw`)
  2. Queries operational PostgreSQL (`customers`, `orders`, `order_items`, `products`)
     to assemble live CRM context
  3. Calls DeepSeek V4 Flash via the Inceptron OpenAI-compatible API for
     multilingual classification, entity matching, sentiment, urgency, reply drafting,
     and calibrated confidence scoring
  4. Applies deterministic 3-tier routing + GDPR compliance guardrail:
       - GDPR_REQUEST -> ALWAYS MANUAL_REVIEW (guardrail_override=True if confidence>=85)
       - confidence >= 95% -> AUTO_EXECUTED
       - 85% <= confidence < 95% -> AUTO_WITH_AUDIT
       - confidence < 85% -> MANUAL_REVIEW
  5. Writes results & actions to PostgreSQL and micro-batch streams events in
     near real time into Databricks Unity Catalog Bronze Delta tables.
"""

from __future__ import annotations

import asyncio
import json
import logging
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import psycopg
from aiokafka import AIOKafkaConsumer, AIOKafkaProducer
from dotenv import load_dotenv
from openai import AsyncOpenAI

SERVICES_DIR = Path(__file__).resolve().parents[1]
ROOT_DIR = SERVICES_DIR.parent
if str(SERVICES_DIR) not in sys.path:
    sys.path.insert(0, str(SERVICES_DIR))

from common.config import Settings, load_settings
from common.databricks_sink import DatabricksSqlClient
from prompts import (
    VALID_ACTIONS,
    VALID_CATEGORIES,
    VALID_LANGUAGES,
    VALID_SENTIMENTS,
    build_triage_system_prompt,
    build_triage_user_prompt,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [AI-TRIAGE-WORKER] %(levelname)s %(message)s",
)
logger = logging.getLogger(__name__)

# Regex to detect explicit Nordic Nest Home order references (e.g. ORD-2026-00101) inside email text
ORDER_ID_REGEX = re.compile(r"\bORD-\d{4}-\d{5}\b", re.IGNORECASE)


def parse_llm_json(text: str) -> dict[str, Any]:
    """Parse structured JSON returned by DeepSeek V4 Flash, repairing minor syntax glitches if needed."""
    cleaned = text.strip()
    # Strip accidental Markdown ```json fences if the model wraps its JSON output
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        # Fallback: extract outermost JSON object and repair minor stray quotes/commas
        s, e = cleaned.find("{"), cleaned.rfind("}")
        candidate = cleaned[s : e + 1] if (s != -1 and e > s) else cleaned
        try:
            return json.loads(candidate)
        except json.JSONDecodeError:
            from json_repair import repair_json

            return json.loads(repair_json(candidate))


def load_catalog_summary(dsn: str) -> tuple[str, dict[str, dict[str, Any]]]:
    """Load the 50-product catalog once into memory for fast prompt prefix caching."""
    with psycopg.connect(dsn) as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT product_id, sku, product_name, category, sub_category,
                       unit_price_eur, is_fragile, material
                FROM products
                ORDER BY product_id
                """
            )
            rows = cur.fetchall()
            cols = [d.name for d in cur.description]

    prod_map: dict[str, dict[str, Any]] = {}
    lines: list[str] = []
    for r in rows:
        p = dict(zip(cols, r))
        prod_map[p["product_id"]] = p
        lines.append(
            f"- {p['product_id']} ({p['category']}): {p['product_name']} "
            f"| EUR {float(p['unit_price_eur']):.2f} | fragile={p['is_fragile']} | {p['material']}"
        )
    return "\n".join(lines), prod_map


def lookup_crm_context(dsn: str, email: dict[str, Any]) -> dict[str, Any]:
    """Query PostgreSQL for customer profile and matching/recent order history."""
    sender_email = str(email.get("sender_email", "")).strip().lower()
    text_blob = f"{email.get('subject', '')}\n{email.get('body', '')}"
    mentioned_order_ids = sorted(set(m.upper() for m in ORDER_ID_REGEX.findall(text_blob)))

    with psycopg.connect(dsn) as conn:
        with conn.cursor() as cur:
            # 1. Exact customer match by email
            cur.execute(
                """
                SELECT customer_id, first_name, last_name, email, country, city,
                       preferred_language, loyalty_tier, registered_at
                FROM customers
                WHERE LOWER(email) = %s
                """,
                (sender_email,),
            )
            row = cur.fetchone()
            customer = None
            if row:
                cols = [d.name for d in cur.description]
                customer = dict(zip(cols, row))
                customer["registered_at"] = customer["registered_at"].isoformat()

            # 2. Fetch orders: customer's recent orders + any explicitly mentioned order_ids
            order_rows: list[dict[str, Any]] = []
            seen_orders: set[str] = set()

            if customer:
                cur.execute(
                    """
                    SELECT order_id, customer_id, order_date, order_status, shipping_country,
                           carrier, tracking_number, item_count, total_amount_eur
                    FROM orders
                    WHERE customer_id = %s
                    ORDER BY order_date DESC
                    LIMIT 6
                    """,
                    (customer["customer_id"],),
                )
                cols = [d.name for d in cur.description]
                for r in cur.fetchall():
                    od = dict(zip(cols, r))
                    od["order_date"] = od["order_date"].isoformat()
                    od["total_amount_eur"] = float(od["total_amount_eur"])
                    order_rows.append(od)
                    seen_orders.add(od["order_id"])

            if mentioned_order_ids:
                cur.execute(
                    """
                    SELECT order_id, customer_id, order_date, order_status, shipping_country,
                           carrier, tracking_number, item_count, total_amount_eur
                    FROM orders
                    WHERE order_id = ANY(%s)
                    """,
                    (mentioned_order_ids,),
                )
                cols = [d.name for d in cur.description]
                for r in cur.fetchall():
                    od = dict(zip(cols, r))
                    if od["order_id"] not in seen_orders:
                        od["order_date"] = od["order_date"].isoformat()
                        od["total_amount_eur"] = float(od["total_amount_eur"])
                        order_rows.append(od)
                        seen_orders.add(od["order_id"])

            # 3. Fetch line items for all matched orders
            if seen_orders:
                cur.execute(
                    """
                    SELECT oi.order_id, oi.product_id, p.product_name, p.category,
                           p.is_fragile, oi.quantity, oi.unit_price_eur
                    FROM order_items oi
                    JOIN products p ON p.product_id = oi.product_id
                    WHERE oi.order_id = ANY(%s)
                    ORDER BY oi.order_id, oi.order_item_id
                    """,
                    (list(seen_orders),),
                )
                items_by_order: dict[str, list[dict[str, Any]]] = {}
                for oid, pid, pname, pcat, frag, qty, price in cur.fetchall():
                    items_by_order.setdefault(oid, []).append(
                        {
                            "product_id": pid,
                            "product_name": pname,
                            "category": pcat,
                            "is_fragile": frag,
                            "quantity": qty,
                            "unit_price_eur": float(price),
                        }
                    )
                for od in order_rows:
                    od["items"] = items_by_order.get(od["order_id"], [])

    return {
        "exact_email_match_found": customer is not None,
        "customer": customer,
        "mentioned_order_ids_in_email": mentioned_order_ids,
        "matched_orders": order_rows,
    }


def apply_routing_policy(
    settings: Settings,
    category: str,
    confidence: float,
    is_urgent: bool,
    loyalty_tier: str | None,
) -> dict[str, Any]:
    """Apply the 3-tier confidence policy + mandatory GDPR compliance guardrail."""
    guardrail_override = False
    guardrail_reason: str | None = None

    # Tier 0 (Compliance Override): GDPR requests MUST ALWAYS be reviewed by a human DPO
    if category in settings.always_manual_categories:
        routing_decision = "MANUAL_REVIEW"
        # Track when compliance overrode an otherwise automation-eligible confidence score
        if confidence >= settings.confidence_audit_threshold:
            guardrail_override = True
            guardrail_reason = (
                f"Compliance guardrail: {category} requires human DPO verification "
                f"(overrode {confidence:.1f}% AI confidence)"
            )
        else:
            guardrail_reason = f"Compliance policy: {category} routed to Data Protection Officer"
        action_status = "ESCALATED_DPO"
        assigned_team = "GDPR_DPO"
        priority = "CRITICAL" if is_urgent else "HIGH"
    # Tier 1 (>= 95%): Autonomous execution with zero manual review
    elif confidence >= settings.confidence_auto_threshold:
        routing_decision = "AUTO_EXECUTED"
        action_status = "EXECUTED"
        assigned_team = "AI_AUTONOMOUS"
        priority = "HIGH" if is_urgent else "NORMAL"
    # Tier 2 (85% - 94%): Execute automatically, flagged for post-execution QA spot checks
    elif confidence >= settings.confidence_audit_threshold:
        routing_decision = "AUTO_WITH_AUDIT"
        action_status = "EXECUTED_PENDING_QA"
        assigned_team = "AI_QA_AUDIT"
        priority = "HIGH" if is_urgent else "NORMAL"
    # Tier 3 (< 85%): Route to specialized human support queues (B2B, VIP, or Tier 2)
    else:
        routing_decision = "MANUAL_REVIEW"
        action_status = "QUEUED_FOR_HUMAN"
        if category == "B2B_WHOLESALE":
            assigned_team = "B2B_SALES"
        elif loyalty_tier == "VIP":
            assigned_team = "VIP_ESCALATIONS"
        else:
            assigned_team = "TIER2_SUPPORT"
        priority = "CRITICAL" if (is_urgent and loyalty_tier == "VIP") else ("HIGH" if is_urgent else "NORMAL")

    return {
        "routing_decision": routing_decision,
        "guardrail_override": guardrail_override,
        "guardrail_reason": guardrail_reason,
        "action_status": action_status,
        "assigned_team": assigned_team,
        "priority": priority,
    }


def persist_to_postgres(dsn: str, record: dict[str, Any], action: dict[str, Any]) -> None:
    """Atomically store the AI triage result, action log, and (if manual) review queue ticket."""
    with psycopg.connect(dsn) as conn:
        with conn.cursor() as cur:
            # 1. Upsert full AI triage record (idempotent if Kafka redelivers an email)
            cur.execute(
                """
                INSERT INTO email_triage_results (
                    email_id, received_at, processed_at, sender_email, sender_name, subject, body,
                    is_existing_customer, matched_customer_id, related_order_id,
                    related_product_ids, related_product_categories,
                    detected_language, category, is_urgent, urgency_reason,
                    sentiment, sentiment_score, confidence_score,
                    routing_decision, guardrail_override, guardrail_reason,
                    recommended_action, recommended_reply, ai_reasoning,
                    model_used, llm_latency_ms, prompt_tokens, completion_tokens,
                    synced_to_databricks
                ) VALUES (
                    %(email_id)s, %(received_at)s, %(processed_at)s, %(sender_email)s, %(sender_name)s,
                    %(subject)s, %(body)s, %(is_existing_customer)s, %(matched_customer_id)s,
                    %(related_order_id)s, %(related_product_ids)s, %(related_product_categories)s,
                    %(detected_language)s, %(category)s, %(is_urgent)s, %(urgency_reason)s,
                    %(sentiment)s, %(sentiment_score)s, %(confidence_score)s,
                    %(routing_decision)s, %(guardrail_override)s, %(guardrail_reason)s,
                    %(recommended_action)s, %(recommended_reply)s, %(ai_reasoning)s,
                    %(model_used)s, %(llm_latency_ms)s, %(prompt_tokens)s, %(completion_tokens)s,
                    FALSE
                )
                ON CONFLICT (email_id) DO UPDATE SET
                    processed_at = EXCLUDED.processed_at,
                    confidence_score = EXCLUDED.confidence_score,
                    routing_decision = EXCLUDED.routing_decision,
                    synced_to_databricks = FALSE
                """,
                record,
            )

            # 2. Record the automated or escalated action in the audit trail
            cur.execute(
                """
                INSERT INTO automated_actions (
                    email_id, action_type, action_status, routing_decision, executed_at, payload_json
                ) VALUES (%s, %s, %s, %s, %s, %s::jsonb)
                """,
                (
                    action["email_id"],
                    action["action_type"],
                    action["action_status"],
                    action["routing_decision"],
                    action["executed_at"],
                    action["payload_json"],
                ),
            )

            # 3. Enqueue low-confidence or GDPR-overridden emails for human specialists
            if record["routing_decision"] == "MANUAL_REVIEW":
                queue_reason = (
                    record["guardrail_reason"]
                    or f"AI confidence {record['confidence_score']:.1f}% below threshold"
                )
                cur.execute(
                    """
                    INSERT INTO manual_review_queue (
                        email_id, priority, queue_reason, assigned_team, status, created_at
                    ) VALUES (%s, %s, %s, %s, 'OPEN', %s)
                    ON CONFLICT (email_id) DO NOTHING
                    """,
                    (
                        record["email_id"],
                        action["priority"],
                        queue_reason,
                        action["assigned_team"],
                        record["processed_at"],
                    ),
                )
        conn.commit()


def mark_synced_in_postgres(dsn: str, email_ids: list[str]) -> None:
    """Flag rows as synced once Databricks confirms the Bronze Delta micro-batch commit."""
    if not email_ids:
        return
    with psycopg.connect(dsn) as conn:
        with conn.cursor() as cur:
            cur.execute(
                "UPDATE email_triage_results SET synced_to_databricks = TRUE WHERE email_id = ANY(%s)",
                (email_ids,),
            )
        conn.commit()


class DatabricksMicroBatchFlusher:
    """Flushes triaged events & actions to Databricks Bronze every few seconds."""

    TRIAGE_COLUMNS = [
        "email_id",
        "received_at",
        "processed_at",
        "sender_email",
        "sender_name",
        "subject",
        "is_existing_customer",
        "matched_customer_id",
        "related_order_id",
        "related_product_ids",
        "related_product_categories",
        "detected_language",
        "category",
        "is_urgent",
        "urgency_reason",
        "sentiment",
        "sentiment_score",
        "confidence_score",
        "routing_decision",
        "guardrail_override",
        "guardrail_reason",
        "recommended_action",
        "recommended_reply",
        "ai_reasoning",
        "model_used",
        "llm_latency_ms",
        "prompt_tokens",
        "completion_tokens",
    ]

    ACTION_COLUMNS = [
        "email_id",
        "action_type",
        "action_status",
        "routing_decision",
        "executed_at",
        "assigned_team",
        "priority",
        "payload_json",
    ]

    def __init__(self, settings: Settings, flush_interval_s: float = 3.5, max_batch: int = 8) -> None:
        self.settings = settings
        # Flush buffered rows to Databricks either every 3.5s OR once 8 rows accumulate,
        # balancing near-real-time dashboard updates with healthy Delta Lake file sizes.
        self.flush_interval_s = flush_interval_s
        self.max_batch = max_batch
        self._lock = asyncio.Lock()
        self._triage_buf: list[dict[str, Any]] = []
        self._action_buf: list[dict[str, Any]] = []
        self._client = DatabricksSqlClient(settings) if settings.databricks_enabled else None
        self._stop = asyncio.Event()
        self._task: asyncio.Task | None = None
        self.total_synced = 0

    def start(self) -> None:
        """Start the background asyncio timer task that flushes micro-batches periodically."""
        if self._client:
            self._task = asyncio.create_task(self._loop())
            logger.info(
                "Databricks real-time micro-batch flusher enabled -> %s.%s",
                self.settings.databricks_catalog,
                self.settings.databricks_bronze_schema,
            )
        else:
            logger.warning("Databricks credentials missing — running in PostgreSQL-only mode.")

    async def enqueue(self, triage_row: dict[str, Any], action_row: dict[str, Any]) -> None:
        """Buffer one processed event and trigger an early flush if max_batch is reached."""
        if not self._client:
            return
        should_flush = False
        async with self._lock:
            self._triage_buf.append(triage_row)
            self._action_buf.append(action_row)
            if len(self._triage_buf) >= self.max_batch:
                should_flush = True
        if should_flush:
            await self.flush_now()

    async def _loop(self) -> None:
        while not self._stop.is_set():
            try:
                await asyncio.wait_for(self._stop.wait(), timeout=self.flush_interval_s)
            except asyncio.TimeoutError:
                pass
            await self.flush_now()

    async def flush_now(self) -> None:
        """Atomically drain buffers and INSERT micro-batches into Databricks Bronze Delta tables."""
        if not self._client:
            return
        async with self._lock:
            if not self._triage_buf:
                return
            triage_batch = self._triage_buf[:]
            action_batch = self._action_buf[:]
            self._triage_buf.clear()
            self._action_buf.clear()

        try:
            await self._client.insert_rows(
                "bronze_email_triage_events", self.TRIAGE_COLUMNS, triage_batch, chunk_size=25
            )
            await self._client.insert_rows(
                "bronze_automated_actions", self.ACTION_COLUMNS, action_batch, chunk_size=25
            )
            email_ids = [r["email_id"] for r in triage_batch]
            await asyncio.to_thread(mark_synced_in_postgres, self.settings.pg_dsn, email_ids)
            self.total_synced += len(triage_batch)
            logger.info(
                "Synced micro-batch of %d events to Databricks Bronze (cumulative synced: %d)",
                len(triage_batch),
                self.total_synced,
            )
        except Exception as exc:
            # Re-queue failed rows at the front of the buffer so no events are lost on transient errors
            logger.error("Databricks micro-batch flush failed (%d rows re-queued): %s", len(triage_batch), exc)
            async with self._lock:
                self._triage_buf = triage_batch + self._triage_buf
                self._action_buf = action_batch + self._action_buf

    async def stop(self) -> None:
        self._stop.set()
        if self._task:
            await self._task
        await self.flush_now()
        if self._client:
            await self._client.close()


class AITriageService:
    """Orchestrates Kafka consumption, PostgreSQL CRM enrichment, DeepSeek V4 inference, and dual sinks."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        # OpenAI-compatible async client pointed at Inceptron's European DeepSeek V4 Flash endpoint
        self.llm = AsyncOpenAI(
            api_key=settings.inceptron_api_key,
            base_url=settings.inceptron_base_url,
            timeout=90.0,
        )
        self.flusher = DatabricksMicroBatchFlusher(settings)
        # Semaphore bounds concurrent LLM API calls so traffic bursts stay within rate limits
        self.semaphore = asyncio.Semaphore(settings.triage_max_concurrency)
        self.system_prompt = ""
        self.prod_map: dict[str, dict[str, Any]] = {}
        self.processed_count = 0

    async def initialize(self) -> None:
        """Wait for PostgreSQL seeding to finish, then cache the 50-SKU catalog in the system prompt."""
        for attempt in range(1, 60):
            try:
                catalog_summary, prod_map = await asyncio.to_thread(
                    load_catalog_summary, self.settings.pg_dsn
                )
                if prod_map:
                    self.prod_map = prod_map
                    self.system_prompt = build_triage_system_prompt(catalog_summary)
                    logger.info("Loaded %d products into AI triage prompt context", len(prod_map))
                    return
            except Exception as exc:
                logger.info("Waiting for PostgreSQL product catalog (%d/60): %s", attempt, exc)
            await asyncio.sleep(2)
        raise RuntimeError("Product catalog never became ready in PostgreSQL")

    async def process_email(
        self, email: dict[str, Any], dlq_producer: AIOKafkaProducer
    ) -> None:
        """End-to-end triage handler for a single Kafka email message (with DLQ fallback on error)."""
        async with self.semaphore:
            email_id = email.get("email_id", "UNKNOWN")
            try:
                # Step 1: Enrich raw email with live PostgreSQL CRM & order line-item lookup
                crm_ctx = await asyncio.to_thread(lookup_crm_context, self.settings.pg_dsn, email)
                user_prompt = build_triage_user_prompt(email, crm_ctx)

                # Step 2: Call DeepSeek V4 Flash via Inceptron with up to 3 automatic retries
                t0 = time.perf_counter()
                ai: dict[str, Any] | None = None
                usage = None
                last_llm_err: Exception | None = None
                for attempt in range(1, 4):
                    try:
                        # Low temperature (0.1) + low reasoning_effort keeps JSON accurate and fast
                        resp = await self.llm.chat.completions.create(
                            model=self.settings.inceptron_triage_model,
                            messages=[
                                {"role": "system", "content": self.system_prompt},
                                {"role": "user", "content": user_prompt},
                            ],
                            temperature=0.1,
                            max_tokens=3000,
                            reasoning_effort="low",
                            response_format={"type": "json_object"},
                        )
                        raw_text = (resp.choices[0].message.content or "").strip()
                        if not raw_text:
                            raise ValueError("Empty content returned by LLM")
                        ai = parse_llm_json(raw_text)
                        usage = resp.usage
                        break
                    except Exception as llm_exc:
                        last_llm_err = llm_exc
                        if attempt < 3:
                            logger.warning(
                                "Retry %d/3 for %s after LLM error: %s", attempt, email_id, llm_exc
                            )
                            await asyncio.sleep(1.5 * attempt)
                if ai is None:
                    raise RuntimeError(f"LLM triage failed after 3 attempts: {last_llm_err}")
                latency_ms = int((time.perf_counter() - t0) * 1000)

                prompt_tokens = int(getattr(usage, "prompt_tokens", 0) or 0)
                completion_tokens = int(getattr(usage, "completion_tokens", 0) or 0)

                # Normalize & validate LLM output fields
                category = str(ai.get("category", "COMPLAINT_OTHER")).strip().upper()
                if category not in VALID_CATEGORIES:
                    category = "COMPLAINT_OTHER"

                action_type = str(ai.get("recommended_action", "ESCALATE_HUMAN_AGENT")).strip().upper()
                if action_type not in VALID_ACTIONS:
                    action_type = "ESCALATE_HUMAN_AGENT"

                sentiment = str(ai.get("sentiment", "NEUTRAL")).strip().upper()
                if sentiment not in VALID_SENTIMENTS:
                    sentiment = "NEUTRAL"

                lang = str(ai.get("detected_language", "en")).strip().lower()[:2]
                if lang not in VALID_LANGUAGES:
                    lang = "en"

                confidence = max(0.0, min(100.0, float(ai.get("confidence_score", 70.0))))
                sentiment_score = max(-1.0, min(1.0, float(ai.get("sentiment_score", 0.0))))
                is_urgent = bool(ai.get("is_urgent", False))

                # Ground customer match cleanly against CRM lookup
                matched_customer = crm_ctx.get("customer")
                is_existing = bool(ai.get("is_existing_customer", matched_customer is not None))
                matched_cid = ai.get("matched_customer_id") or (
                    matched_customer["customer_id"] if matched_customer else None
                )
                loyalty_tier = matched_customer["loyalty_tier"] if matched_customer else None

                rel_pids = [
                    str(p).strip()
                    for p in (ai.get("related_product_ids") or [])
                    if str(p).strip() in self.prod_map
                ]
                rel_cats = sorted(
                    set(
                        [self.prod_map[p]["category"] for p in rel_pids]
                        + [str(c).strip() for c in (ai.get("related_product_categories") or []) if str(c).strip()]
                    )
                )

                # Step 3: Apply deterministic 3-tier confidence routing & GDPR compliance guardrail
                policy = apply_routing_policy(
                    self.settings, category, confidence, is_urgent, loyalty_tier
                )

                processed_at = datetime.now(timezone.utc)
                received_at = datetime.fromisoformat(
                    str(email["received_at"]).replace("Z", "+00:00")
                )

                record = {
                    "email_id": email_id,
                    "received_at": received_at,
                    "processed_at": processed_at,
                    "sender_email": email["sender_email"],
                    "sender_name": email.get("sender_name"),
                    "subject": email["subject"],
                    "body": email["body"],
                    "is_existing_customer": is_existing,
                    "matched_customer_id": matched_cid,
                    "related_order_id": ai.get("related_order_id") or None,
                    "related_product_ids": ",".join(rel_pids) if rel_pids else None,
                    "related_product_categories": ",".join(rel_cats) if rel_cats else None,
                    "detected_language": lang,
                    "category": category,
                    "is_urgent": is_urgent,
                    "urgency_reason": ai.get("urgency_reason") or None,
                    "sentiment": sentiment,
                    "sentiment_score": round(sentiment_score, 2),
                    "confidence_score": round(confidence, 2),
                    "routing_decision": policy["routing_decision"],
                    "guardrail_override": policy["guardrail_override"],
                    "guardrail_reason": policy["guardrail_reason"],
                    "recommended_action": action_type,
                    "recommended_reply": str(ai.get("recommended_reply", "")).strip(),
                    "ai_reasoning": str(ai.get("ai_reasoning", "")).strip(),
                    "model_used": self.settings.inceptron_triage_model,
                    "llm_latency_ms": latency_ms,
                    "prompt_tokens": prompt_tokens,
                    "completion_tokens": completion_tokens,
                }

                action_payload = {
                    "customer_id": matched_cid,
                    "order_id": record["related_order_id"],
                    "category": category,
                    "confidence_score": record["confidence_score"],
                    "guardrail_override": policy["guardrail_override"],
                }
                action = {
                    "email_id": email_id,
                    "action_type": action_type,
                    "action_status": policy["action_status"],
                    "routing_decision": policy["routing_decision"],
                    "executed_at": processed_at,
                    "assigned_team": policy["assigned_team"],
                    "priority": policy["priority"],
                    "payload_json": json.dumps(action_payload),
                }

                # Step 4: Persist locally in PostgreSQL and enqueue for Databricks Bronze micro-batching
                await asyncio.to_thread(persist_to_postgres, self.settings.pg_dsn, record, action)

                # Push to Databricks Bronze micro-batch buffer (exclude verbose full email body to keep Bronze lean)
                bronze_record = {k: v for k, v in record.items() if k != "body"}
                await self.flusher.enqueue(bronze_record, action)

                self.processed_count += 1
                logger.info(
                    "[#%03d] %s | lang=%s | cat=%-15s | conf=%5.1f%% | route=%-15s | urgent=%-5s | %dms%s",
                    self.processed_count,
                    email_id,
                    lang,
                    category,
                    confidence,
                    policy["routing_decision"],
                    str(is_urgent),
                    latency_ms,
                    " [GDPR GUARDRAIL]" if policy["guardrail_override"] else "",
                )
            except Exception as exc:
                # Route unrecoverable/poison messages to the Kafka Dead Letter Queue for inspection
                logger.exception("Failed processing %s — publishing to DLQ: %s", email_id, exc)
                await dlq_producer.send_and_wait(
                    self.settings.kafka_dlq_topic,
                    key=email_id.encode("utf-8"),
                    value=json.dumps(
                        {
                            "email": email,
                            "error": repr(exc),
                            "failed_at": datetime.now(timezone.utc).isoformat(),
                        },
                        ensure_ascii=False,
                    ).encode("utf-8"),
                )

    async def run(self) -> None:
        """Connect to Kafka, spawn bounded async triage tasks per message, and drain cleanly on exit."""
        await self.initialize()
        self.flusher.start()

        consumer = None
        dlq_producer = None
        # Retry Kafka connection while the KRaft broker completes startup inside Docker
        for attempt in range(1, 31):
            try:
                consumer = AIOKafkaConsumer(
                    self.settings.kafka_email_topic,
                    bootstrap_servers=self.settings.kafka_bootstrap_servers,
                    group_id=self.settings.kafka_consumer_group,
                    auto_offset_reset="earliest",
                    enable_auto_commit=True,
                    value_deserializer=lambda v: json.loads(v.decode("utf-8")),
                )
                dlq_producer = AIOKafkaProducer(
                    bootstrap_servers=self.settings.kafka_bootstrap_servers,
                )
                await consumer.start()
                await dlq_producer.start()
                logger.info(
                    "Listening on Kafka topic '%s' (group='%s', concurrency=%d)",
                    self.settings.kafka_email_topic,
                    self.settings.kafka_consumer_group,
                    self.settings.triage_max_concurrency,
                )
                break
            except Exception as exc:
                logger.warning("Waiting for Kafka broker (%d/30): %s", attempt, exc)
                await asyncio.sleep(2)
        else:
            raise RuntimeError("Could not connect to Kafka after 30 attempts")

        in_flight: set[asyncio.Task] = set()
        try:
            async for msg in consumer:
                task = asyncio.create_task(self.process_email(msg.value, dlq_producer))
                in_flight.add(task)
                task.add_done_callback(in_flight.discard)
        finally:
            if in_flight:
                logger.info("Draining %d in-flight AI triage tasks...", len(in_flight))
                await asyncio.gather(*in_flight, return_exceptions=True)
            await self.flusher.stop()
            await consumer.stop()
            await dlq_producer.stop()


async def main() -> None:
    load_dotenv(ROOT_DIR / ".env")
    settings = load_settings()
    if not settings.inceptron_api_key:
        logger.error("INCEPTRON_API_KEY is missing in environment!")
        sys.exit(1)
    service = AITriageService(settings)
    await service.run()


if __name__ == "__main__":
    asyncio.run(main())
