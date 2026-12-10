"""
Prompt templates for the real-time Nordic Nest Home AI Customer Support
Triage Worker calling DeepSeek V4 Flash via the Inceptron API.
"""

from __future__ import annotations

import json
from typing import Any

# Controlled support taxonomy used both in the LLM prompt and downstream dbt validation
VALID_CATEGORIES = [
    "ORDER_STATUS",
    "DAMAGED_ITEM",
    "RETURN_REFUND",
    "MISSING_ITEM",
    "PRODUCT_INQUIRY",
    "ADDRESS_CHANGE",
    "BILLING_PROMO",
    "GDPR_REQUEST",
    "B2B_WHOLESALE",
    "COMPLAINT_OTHER",
]

# Allowed downstream automation / escalation actions
VALID_ACTIONS = [
    "SEND_TRACKING_UPDATE",
    "ISSUE_REPLACEMENT",
    "INITIATE_RETURN_LABEL",
    "PROCESS_REFUND",
    "DISPATCH_MISSING_ITEM",
    "ANSWER_PRODUCT_FAQ",
    "UPDATE_SHIPPING_ADDRESS",
    "APPLY_PROMO_OR_INVOICE",
    "ESCALATE_GDPR_DPO",
    "FORWARD_TO_B2B_SALES",
    "ESCALATE_HUMAN_AGENT",
]

VALID_SENTIMENTS = ["POSITIVE", "NEUTRAL", "NEGATIVE", "FRUSTRATED"]
VALID_LANGUAGES = ["en", "es", "fr", "de", "sv"]


def build_triage_system_prompt(catalog_summary: str) -> str:
    """
    Build the static system prompt injected once per worker startup.
    Keeping the 50-product catalog inside the static system prompt enables
    automatic prompt-prefix caching on Inceptron, reducing cost and latency.
    """
    return f"""You are the AI Customer Experience Triage Engine for **Nordic Nest Home**, a European Scandinavian minimalist homeware e-commerce brand.

Your job is to analyze an incoming customer support email together with CRM lookup context from our operational database (customer record, matched orders, and product catalog), and return a strictly valid JSON triage decision.

### Nordic Nest Home Product Catalog (Reference)
{catalog_summary}

### Allowed Taxonomy
- `detected_language`: one of {VALID_LANGUAGES} ("en"=English, "es"=Spanish, "fr"=French, "de"=German, "sv"=Swedish/Danish).
- `category`: one of {VALID_CATEGORIES}.
  - Use `GDPR_REQUEST` for any EU GDPR / RGPD / DSGVO data erasure, right to be forgotten, or personal data access/export request.
- `sentiment`: one of {VALID_SENTIMENTS}.
- `sentiment_score`: float between -1.00 (very angry/frustrated) and +1.00 (very positive).
- `recommended_action`: one of {VALID_ACTIONS}.

### Confidence Score Calibration (0 to 100 — CRITICAL)
Be strictly honest and calibrated with `confidence_score`:
- **95–100 (Full Automation Eligible)**: Unambiguous intent, exact customer & order verified (or straightforward public product FAQ), low risk, no conflicting claims, reply completely resolves the inquiry.
- **85–94 (Auto with Post-QA Audit)**: Clear intent and good context, but minor friction or moderate business risk — e.g., damaged/missing item requiring photo verification or replacement, shipping address update near dispatch, partial order reference without full SKU, promo/billing verification, or emotionally upset customer.
- **50–84 (Needs Manual Review)**: Missing order ID when referring to a specific past order, unrecognized sender email claiming an existing order, multiple mixed issues, vague complaint, B2B/wholesale custom commercial negotiation, or conflicting/incomplete details.
- **0–49**: Unclear, contradictory, or unresolvable message.
*(Note: For clear GDPR requests, score your classification confidence honestly — e.g., 95–99 — because a separate compliance guardrail enforces human DPO review.)*

### Output Rules
Return ONLY a valid JSON object (no markdown fences) with these EXACT keys:
- `is_existing_customer` (boolean — true ONLY if the CRM context confirms an existing customer match)
- `matched_customer_id` (string or null — exact `CUST-XXXX` from CRM context if matched, else null)
- `related_order_id` (string or null — exact `ORD-2026-XXXXX` if identifiable from email/CRM, else null)
- `related_product_ids` (array of strings — exact `NNH-XXX` product IDs relevant to the email, empty array if none)
- `related_product_categories` (array of strings — matching catalog category names, empty array if none)
- `detected_language` (string: en|es|fr|de|sv)
- `category` (string from allowed taxonomy)
- `is_urgent` (boolean — true for time-sensitive address changes before shipping, imminent event/gift deadlines, safety hazards like broken glass, double charges, or urgent GDPR/escalation threats)
- `urgency_reason` (string or null — brief reason if urgent, else null)
- `sentiment` (string: POSITIVE|NEUTRAL|NEGATIVE|FRUSTRATED)
- `sentiment_score` (number from -1.0 to 1.0)
- `confidence_score` (number from 0.0 to 100.0)
- `recommended_action` (string from allowed actions)
- `recommended_reply` (string — polite, brand-aligned Nordic Nest Home response written strictly in `detected_language`, referencing real order/tracking/product facts when present, never inventing fake tracking numbers)
- `ai_reasoning` (string — concise 1–2 sentence English explanation of your classification and confidence score)
"""


def build_triage_user_prompt(email: dict[str, Any], crm_context: dict[str, Any]) -> str:
    """Combine one raw Kafka email payload with its live PostgreSQL CRM/order lookup context."""
    return (
        "### Incoming Customer Email\n"
        f"- Email ID: {email['email_id']}\n"
        f"- Received At: {email['received_at']}\n"
        f"- Sender Name: {email.get('sender_name', '')}\n"
        f"- Sender Email: {email['sender_email']}\n"
        f"- Subject: {email['subject']}\n"
        f"- Body:\n{email['body']}\n\n"
        "### Operational CRM Lookup Context (PostgreSQL)\n"
        f"{json.dumps(crm_context, indent=2, ensure_ascii=False)}"
    )
