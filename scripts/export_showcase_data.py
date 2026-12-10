"""
Exports the final live Databricks Gold metrics and 5 representative real
multilingual emails (EN, ES, FR, DE, SV) into `docs/showcase-data.js` so the
interactive GitHub Pages presentation (`docs/index.html`) displays 100% real
observed results from the completed 450-email Lakehouse simulation.
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

import psycopg
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
load_dotenv(ROOT / ".env")


def run_dbx_queries(profile: str, warehouse_id: str, catalog: str, gold: str) -> list[dict]:
    """Run all 6 Gold-layer analytics queries in parallel via the Databricks CLI."""
    queries = [
        f"SELECT total_emails_processed, total_automated, total_full_auto, total_auto_with_audit, total_manual_review, total_gdpr_guardrail_overrides, total_urgent_tickets, automation_rate, full_auto_rate, manual_review_rate, avg_confidence_score, avg_sentiment_score, category_accuracy_rate, customer_id_accuracy_rate, language_accuracy_rate, avg_llm_latency_ms, total_tokens_consumed, total_estimated_cost_usd, total_agent_hours_saved FROM `{catalog}`.`{gold}`.mart_ai_performance_kpis",
        f"SELECT category, SUM(full_auto_flag) AS full_auto, SUM(auto_audit_flag) AS auto_audit, SUM(manual_review_flag) AS manual_review, COUNT(*) AS total, ROUND(AVG(confidence_score),1) AS avg_conf FROM `{catalog}`.`{gold}`.fct_ai_support_events GROUP BY category ORDER BY total DESC",
        f"SELECT FLOOR(confidence_score / 5) * 5 AS bin_start, routing_decision, COUNT(*) AS cnt FROM `{catalog}`.`{gold}`.fct_ai_support_events GROUP BY 1, 2 ORDER BY 1, 2",
        f"SELECT detected_language, language_name, email_count, full_auto_count, auto_audit_count, manual_review_count, automation_rate, avg_confidence_score, category_accuracy_rate, avg_llm_latency_ms FROM `{catalog}`.`{gold}`.mart_language_routing_summary ORDER BY email_count DESC",
        f"SELECT category, sentiment, email_count FROM `{catalog}`.`{gold}`.mart_category_sentiment_matrix",
        f"SELECT product_id, product_name, product_category, is_fragile, support_ticket_count, damaged_item_tickets, return_refund_tickets, avg_sentiment_score FROM `{catalog}`.`{gold}`.mart_product_issue_hotspots ORDER BY support_ticket_count DESC LIMIT 8",
    ]
    env = os.environ.copy()
    env["DATABRICKS_WAREHOUSE_ID"] = warehouse_id
    cmd = [
        "databricks",
        "experimental",
        "aitools",
        "tools",
        "query",
        "--profile",
        profile,
        "--output",
        "json",
        *queries,
    ]
    proc = subprocess.run(cmd, env=env, capture_output=True, text=True, check=True)
    results = json.loads(proc.stdout)
    for idx, r in enumerate(results):
        if r.get("state") != "SUCCEEDED":
            raise RuntimeError(f"Query {idx} failed: {r.get('error')}")
    return results


def fetch_five_real_examples() -> list[dict]:
    """Select 5 real multilingual triaged emails from PostgreSQL covering every routing path."""
    dsn = (
        f"host=localhost port={os.getenv('POSTGRES_PORT', '5432')} "
        f"dbname={os.getenv('POSTGRES_DB', 'nordic_nest')} "
        f"user={os.getenv('POSTGRES_USER', 'nordic_admin')} "
        f"password={os.getenv('POSTGRES_PASSWORD', 'nordic_nest_local_2026')}"
    )
    picks = [
        ("French · GDPR Override", "detected_language = 'fr' AND guardrail_override = TRUE"),
        ("Spanish · Urgent Damaged Item", "detected_language = 'es' AND routing_decision = 'AUTO_WITH_AUDIT' AND is_urgent = TRUE"),
        ("English · Full Auto", "detected_language = 'en' AND routing_decision = 'AUTO_EXECUTED'"),
        ("Swedish · Low Conf. Manual", "detected_language = 'sv' AND routing_decision = 'MANUAL_REVIEW' AND category <> 'GDPR_REQUEST'"),
        ("German · Unregistered Prospect", "detected_language = 'de' AND is_existing_customer = FALSE"),
    ]
    lang_names = {"en": "English", "es": "Spanish", "fr": "French", "de": "German", "sv": "Swedish"}
    examples = []
    with psycopg.connect(dsn) as conn:
        with conn.cursor() as cur:
            for label, where_clause in picks:
                cur.execute(
                    f"""
                    SELECT t.email_id, t.received_at, t.sender_name, t.sender_email,
                           t.subject, t.body, t.is_existing_customer, t.matched_customer_id,
                           COALESCE(c.country, 'Prospect / Unregistered') AS customer_country,
                           COALESCE(c.loyalty_tier, 'PROSPECT') AS loyalty_tier,
                           t.related_order_id, t.detected_language, t.category,
                           t.is_urgent, t.sentiment, t.sentiment_score, t.confidence_score,
                           t.routing_decision, t.guardrail_override, t.guardrail_reason,
                           t.recommended_action, t.recommended_reply, t.llm_latency_ms,
                           COALESCE(a.assigned_team, 'AI_AUTONOMOUS') AS assigned_team
                    FROM email_triage_results t
                    LEFT JOIN customers c ON c.customer_id = t.matched_customer_id
                    LEFT JOIN LATERAL (
                        SELECT CASE
                                 WHEN t.category = 'GDPR_REQUEST' THEN 'GDPR_DPO'
                                 WHEN t.routing_decision = 'AUTO_EXECUTED' THEN 'AI_AUTONOMOUS'
                                 WHEN t.routing_decision = 'AUTO_WITH_AUDIT' THEN 'AI_QA_AUDIT'
                                 WHEN t.category = 'B2B_WHOLESALE' THEN 'B2B_SALES'
                                 ELSE 'TIER2_SUPPORT'
                               END AS assigned_team
                    ) a ON TRUE
                    WHERE {where_clause}
                    ORDER BY t.email_id ASC
                    LIMIT 1
                    """
                )
                row = cur.fetchone()
                if not row:
                    continue
                cols = [d.name for d in cur.description]
                rec = dict(zip(cols, row))
                rec["label"] = label
                rec["received_at"] = rec["received_at"].isoformat()
                rec["sentiment_score"] = float(rec["sentiment_score"])
                rec["confidence_score"] = float(rec["confidence_score"])
                rec["language_name"] = lang_names.get(rec["detected_language"], rec["detected_language"])
                examples.append(rec)
    return examples


def main() -> None:
    profile = os.getenv("DATABRICKS_PROFILE", "").strip()
    http_path = os.getenv("DATABRICKS_HTTP_PATH", "").strip()
    wh_id = http_path.split("/")[-1]
    catalog = os.getenv("DATABRICKS_CATALOG", "workspace").strip()
    gold = os.getenv("DATABRICKS_GOLD_SCHEMA", "nordic_nest_gold").strip()

    res = run_dbx_queries(profile, wh_id, catalog, gold)

    k_cols = [
        "total_emails_processed", "total_automated", "total_full_auto",
        "total_auto_with_audit", "total_manual_review", "total_gdpr_guardrail_overrides",
        "total_urgent_tickets", "automation_rate", "full_auto_rate", "manual_review_rate",
        "avg_confidence_score", "avg_sentiment_score", "category_accuracy_rate",
        "customer_id_accuracy_rate", "language_accuracy_rate", "avg_llm_latency_ms",
        "total_tokens_consumed", "total_estimated_cost_usd", "total_agent_hours_saved",
    ]
    k_raw = res[0]["rows"][0]
    kpis = {c: (int(v) if c.startswith("total_") and "cost" not in c and "hours" not in c else float(v)) for c, v in zip(k_cols, k_raw)}

    categories = [
        {
            "category": r[0], "full_auto": int(r[1]), "auto_audit": int(r[2]),
            "manual_review": int(r[3]), "total": int(r[4]), "avg_conf": float(r[5]),
        }
        for r in res[1]["rows"]
    ]
    confidence_bins = [
        {"bin_start": float(r[0]), "routing_decision": r[1], "cnt": int(r[2])}
        for r in res[2]["rows"]
    ]
    languages = [
        {
            "detected_language": r[0], "language_name": r[1], "email_count": int(r[2]),
            "full_auto_count": int(r[3]), "auto_audit_count": int(r[4]),
            "manual_review_count": int(r[5]), "automation_rate": float(r[6]),
            "avg_confidence_score": float(r[7]), "category_accuracy_rate": float(r[8]),
            "avg_llm_latency_ms": float(r[9]),
        }
        for r in res[3]["rows"]
    ]
    sentiment_matrix = [
        {"category": r[0], "sentiment": r[1], "email_count": int(r[2])}
        for r in res[4]["rows"]
    ]
    product_hotspots = [
        {
            "product_id": r[0], "product_name": r[1], "product_category": r[2],
            "is_fragile": str(r[3]).lower() == "true", "support_ticket_count": int(r[4]),
            "damaged_item_tickets": int(r[5]), "return_refund_tickets": int(r[6]),
            "avg_sentiment_score": float(r[7]),
        }
        for r in res[5]["rows"]
    ]

    examples = fetch_five_real_examples()
    payload = {
        "kpis": kpis,
        "categories": categories,
        "confidence_bins": confidence_bins,
        "languages": languages,
        "sentiment_matrix": sentiment_matrix,
        "product_hotspots": product_hotspots,
        "examples": examples,
    }

    out_path = ROOT / "docs" / "showcase-data.js"
    out_path.write_text(
        "// Auto-generated from live Databricks Gold views (`workspace.nordic_nest_gold`)\n"
        "window.NORDIC_NEST_DATA = " + json.dumps(payload, indent=2, ensure_ascii=False) + ";\n",
        encoding="utf-8",
    )
    print(f"Exported {kpis['total_emails_processed']}/450 live metrics + {len(examples)} real examples -> {out_path}")


if __name__ == "__main__":
    main()
