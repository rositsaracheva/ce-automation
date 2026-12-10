"""
Prompt templates for generating the synthetic Nordic Nest Home e-commerce
dataset and multilingual customer support emails using DeepSeek V4 Flash
via the Inceptron OpenAI-compatible API.
"""

from __future__ import annotations

PRODUCT_CATEGORIES = [
    "Bedding & Linens",
    "Tableware & Ceramics",
    "Lighting",
    "Rugs & Textiles",
    "Home Fragrance",
    "Bath & Spa",
    "Living Room Decor",
    "Kitchen & Storage",
]

SYSTEM_JSON_GENERATOR = (
    "You are a senior e-commerce data architect generating ultra-realistic "
    "synthetic retail datasets for Nordic Nest Home, a Scandinavian minimalist "
    "homeware and interior decor brand (similar to Zara Home / H&M Home) "
    "operating across Europe. Always output strictly valid JSON matching the "
    "requested schema with no markdown code fences or commentary."
)


def build_products_prompt() -> str:
    """Build the DeepSeek V4 Flash prompt to generate 50 Scandinavian homeware SKUs across 8 categories."""
    cats = ", ".join(PRODUCT_CATEGORIES)
    return f"""Generate exactly 50 distinct, realistic Scandinavian homeware products for Nordic Nest Home.

Distribute the 50 products evenly across these exact 8 categories (6 or 7 per category):
{cats}

Requirements:
- Use tasteful Scandinavian-inspired English product names (e.g., "Solvik Stonewashed Linen Duvet Cover", "Klara Hand-Glazed Stoneware Pitcher", "Aarhus Ribbed Oak Table Lamp").
- Realistic European retail prices (`unit_price_eur`) between 14.90 and 429.00 EUR, and wholesale `cost_eur` between 35% and 55% of retail price.
- Set `is_fragile` to true for ceramics, glassware, porcelain, ceramic vases, mirrors, and glass lamps; false for textiles, wood, baskets, and linens.
- Include realistic `material` (e.g., "100% Organic Flax Linen", "Hand-glazed Stoneware", "Mouth-blown Smoked Glass", "FSC-Certified Solid Oak") and a concise 1-sentence `short_description`.

Return a JSON object with a single key `"products"` containing an array of exactly 50 objects with these exact keys:
- `product_name` (string)
- `category` (string, must be one of the 8 categories above)
- `sub_category` (string, e.g., "Duvet Covers", "Dinner Plates", "Pendant Lamps", "Scented Candles")
- `unit_price_eur` (number, 2 decimals)
- `cost_eur` (number, 2 decimals)
- `is_fragile` (boolean)
- `material` (string)
- `short_description` (string)
"""


def build_customers_batch_prompt(batch_idx: int, count: int, country_plan: dict[str, int]) -> str:
    """Build a batched prompt for generating culturally authentic European customer profiles."""
    plan_str = ", ".join(f"{country}: {n}" for country, n in country_plan.items())
    return f"""Generate batch #{batch_idx} of exactly {count} unique, realistic European e-commerce customers for Nordic Nest Home.

Exact country breakdown for this batch:
{plan_str}

Language mapping by country:
- United Kingdom, Ireland, Netherlands -> "en"
- Spain -> "es"
- France -> "fr"
- Germany -> "de"
- Sweden, Denmark -> "sv"

Requirements:
- Use culturally authentic, diverse first and last names matching each customer's country (NO repetitive placeholder names like John Doe or Test User).
- Every customer must have a realistic personal email domain (gmail.com, outlook.com, icloud.com, proton.me, web.de, orange.fr, hotmail.es, telia.se, yahoo.co.uk, etc.) and be globally unique (incorporate subtle initials/birth years/dots to avoid collisions across 800 customers).
- Include real cities matching each country.
- Assign `loyalty_tier` with realistic distribution: ~60% STANDARD, ~22% SILVER, ~13% GOLD, ~5% VIP.

Return a JSON object with a single key `"customers"` containing an array of exactly {count} objects with these exact keys:
- `first_name` (string)
- `last_name` (string)
- `email` (string, lowercase)
- `country` (string)
- `city` (string)
- `preferred_language` (string: one of "en", "es", "fr", "de", "sv")
- `loyalty_tier` (string: one of "STANDARD", "SILVER", "GOLD", "VIP")
"""


def build_orders_batch_prompt(
    batch_idx: int,
    count: int,
    date_start: str,
    date_end: str,
    customer_sample: list[dict],
    product_catalog_compact: list[dict],
) -> str:
    """Build a batched prompt for generating realistic multi-item orders referencing real customers & products."""
    cust_lines = "\n".join(
        f"- {c['customer_id']} | {c['country']} | tier={c['loyalty_tier']}"
        for c in customer_sample
    )
    prod_lines = "\n".join(
        f"- {p['product_id']} | {p['category']} | {p['product_name']} | EUR {p['unit_price_eur']}"
        for p in product_catalog_compact
    )
    return f"""Generate batch #{batch_idx} of exactly {count} realistic e-commerce orders for Nordic Nest Home placed between {date_start} and {date_end}.

Available customers to sample from (a customer may place 0, 1, or multiple orders; VIP/GOLD customers order more frequently):
{cust_lines}

Product catalog (use ONLY these exact `product_id` values):
{prod_lines}

Requirements:
- Distribute `order_date` naturally across {date_start} to {date_end} (ISO-8601 UTC format like "2026-04-18T14:22:00Z").
- Vary basket sizes realistically: ~35% have 1 item, ~35% have 2 items, ~20% have 3 items, ~10% have 4–5 items. Combine complementary categories (e.g., linen duvet cover + pillowcases, dinner plates + glassware, scented candle + linen spray).
- Quantities per item mostly 1 or 2 (occasionally 3–4 for tableware/towels).
- Order statuses realistic for the date:
  - Older orders (before 2026-11-28): mostly DELIVERED (~82%), RETURNED (~10%), CANCELLED (~8%).
  - Recent orders (from 2026-11-28 to 2026-12-10): mix of DELIVERED (~35%), SHIPPED (~35%), PROCESSING (~22%), CANCELLED (~5%), RETURNED (~3%).
- Choose realistic European shipping carriers: "DHL Express", "PostNord", "DPD", "GLS", "UPS".

Return a JSON object with a single key `"orders"` containing an array of exactly {count} objects with these exact keys:
- `customer_id` (string, MUST be from the customer list above)
- `order_date` (string, ISO-8601 UTC timestamp between {date_start} and {date_end})
- `order_status` (string: "DELIVERED", "SHIPPED", "PROCESSING", "CANCELLED", or "RETURNED")
- `carrier` (string)
- `items` (non-empty array of 1 to 5 objects, each with `product_id` from the catalog above and integer `quantity` 1–4)
"""


def build_emails_batch_prompt(batch_idx: int, specs: list[dict]) -> str:
    """Build a batched prompt to author realistic multilingual emails grounded in our real orders/customers."""
    spec_lines = []
    for i, s in enumerate(specs, start=1):
        order_info = (
            f"order_id={s['order_id']} (date={s['order_date']}, status={s['order_status']}, "
            f"carrier={s['carrier']}, total=EUR {s['order_total']}, products={s['products_summary']})"
            if s.get("order_id")
            else "NO specific order"
        )
        cust_info = (
            f"EXISTING customer: {s['sender_name']} <{s['sender_email']}> ({s['country']}, tier={s['loyalty_tier']})"
            if s["is_existing_customer"]
            else f"NEW/UNREGISTERED sender: {s['sender_name']} <{s['sender_email']}> ({s['country']})"
        )
        spec_lines.append(
            f"{i}. slot_id={s['slot_id']} | received_at={s['received_at']} | lang={s['language']} | "
            f"category={s['category']} | urgent={s['is_urgent']} | complexity={s['complexity']} | "
            f"{cust_info} | {order_info} | scenario_hint={s['scenario_hint']}"
        )
    joined_specs = "\n".join(spec_lines)

    return f"""Generate batch #{batch_idx} of exactly {len(specs)} ultra-realistic customer support emails received by Nordic Nest Home's Customer Experience inbox.

For each slot below, write the `subject` and `body` strictly in the specified `lang` ("en"=English, "es"=Spanish, "fr"=French, "de"=German, "sv"=Swedish):

{joined_specs}

Crucial realism guidelines:
- Make every email sound genuinely human, natural, and varied in length (2 to 6 sentences), tone, and greeting/sign-off.
- Match the `complexity` instruction carefully so an AI triage system faces realistic confidence variation:
  - `ROUTINE`: Crystal clear intent, mentions the exact `order_id` (if applicable) and/or exact product name clearly. Easy to classify with high confidence.
  - `MODERATE`: Realistic minor friction — e.g., mentions product type without full SKU, slightly emotional tone, asks two small related questions, or omits tracking number while giving order ID.
  - `AMBIGUOUS`: Deliberately tricky/vague — e.g., omits the order_id, mixes two issues (wrong billing + damaged box), writes from an alternate email or complains vaguely ("the lamp I bought last month still isn't right and nobody replied"), or makes a complex high-value/B2B request requiring human judgment.
  - `COMPLIANCE`: Explicit European GDPR data privacy request (Article 17 erasure / right to be forgotten, Article 15 data export, or withdrawing all personal data consent) written naturally in the target language.
- When `urgent=true`, convey realistic urgency (e.g., wedding/housewarming gift arriving tomorrow, parcel going to wrong address before dispatch, broken glass hazard, double charge on credit card, urgent GDPR complaint).
- Do NOT mention internal labels like "ROUTINE", "AMBIGUOUS", "ORDER_STATUS", or "slot_id" inside the email subject or body!

Return a JSON object with a single key `"emails"` containing an array of exactly {len(specs)} objects with these exact keys:
- `slot_id` (string, exact match to the slot_id above)
- `subject` (string, natural email subject in `lang`)
- `body` (string, natural email body in `lang`, may include line breaks)
"""
