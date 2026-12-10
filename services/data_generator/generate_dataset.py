"""
Synthetic dataset generator for Nordic Nest Home.

Calls DeepSeek V4 Flash via the Inceptron OpenAI-compatible API in parallel
structured batches to create:
  - 50 Scandinavian homeware products across 8 categories
  - 800 European customers across 8 countries / 5 languages
  - 1,500 orders (with realistic multi-item baskets) from 2026-01-01 to 2026-12-10
  - 450 chronologically ordered multilingual customer support emails

Validates referential integrity, recalculates exact monetary totals, and exports
clean CSV and JSON files into `data/generated/`.
"""

from __future__ import annotations

import asyncio
import csv
import json
import os
import random
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from openai import AsyncOpenAI

from prompts import (
    PRODUCT_CATEGORIES,
    SYSTEM_JSON_GENERATOR,
    build_customers_batch_prompt,
    build_emails_batch_prompt,
    build_orders_batch_prompt,
    build_products_prompt,
)

# Project paths
ROOT_DIR = Path(__file__).resolve().parents[2]
OUTPUT_DIR = ROOT_DIR / "data" / "generated"

# Simulation calendar window (2026-01-01 to 2026-12-10)
START_DT = datetime(2026, 1, 1, 8, 0, 0, tzinfo=timezone.utc)
END_DT = datetime(2026, 12, 10, 15, 30, 0, tzinfo=timezone.utc)

COUNTRIES = [
    ("United Kingdom", "en", 0.24),
    ("Spain", "es", 0.20),
    ("France", "fr", 0.16),
    ("Germany", "de", 0.16),
    ("Sweden", "sv", 0.10),
    ("Denmark", "sv", 0.04),
    ("Netherlands", "en", 0.06),
    ("Ireland", "en", 0.04),
]

CARRIERS_BY_COUNTRY = {
    "United Kingdom": ["DPD", "DHL Express", "UPS"],
    "Ireland": ["DPD", "DHL Express", "UPS"],
    "Spain": ["GLS", "DHL Express", "UPS"],
    "France": ["DPD", "GLS", "DHL Express"],
    "Germany": ["DHL Express", "DPD", "GLS"],
    "Sweden": ["PostNord", "DHL Express"],
    "Denmark": ["PostNord", "DHL Express"],
    "Netherlands": ["DHL Express", "DPD", "UPS"],
}

CATEGORY_PREFIX = {
    "Bedding & Linens": "BED",
    "Tableware & Ceramics": "TAB",
    "Lighting": "LGT",
    "Rugs & Textiles": "RUG",
    "Home Fragrance": "FRG",
    "Bath & Spa": "BTH",
    "Living Room Decor": "DEC",
    "Kitchen & Storage": "KIT",
}

UNREGISTERED_NAMES = [
    ("Oliver", "Bennett", "United Kingdom", "en"),
    ("Hannah", "Gallagher", "Ireland", "en"),
    ("Mateo", "Navarro", "Spain", "es"),
    ("Lucia", "Serrano", "Spain", "es"),
    ("Camille", "Laurent", "France", "fr"),
    ("Julien", "Moreau", "France", "fr"),
    ("Lukas", "Weber", "Germany", "de"),
    ("Hannah", "Richter", "Germany", "de"),
    ("Astrid", "Lindholm", "Sweden", "sv"),
    ("Henrik", "Sjöberg", "Sweden", "sv"),
    ("Sophie", "van Dijk", "Netherlands", "en"),
    ("Claire", "Whitaker", "United Kingdom", "en"),
    ("Diego", "Castillo", "Spain", "es"),
    ("Amelie", "Fontaine", "France", "fr"),
    ("Tobias", "Keller", "Germany", "de"),
    ("Freja", "Holm", "Denmark", "sv"),
]

EMAIL_CATEGORY_PLAN = [
    # (category, count, urgent_ratio, needs_order, complexity_weights)
    ("ORDER_STATUS", 82, 0.22, True, {"ROUTINE": 0.65, "MODERATE": 0.25, "AMBIGUOUS": 0.10}),
    ("DAMAGED_ITEM", 68, 0.45, True, {"ROUTINE": 0.35, "MODERATE": 0.40, "AMBIGUOUS": 0.25}),
    ("RETURN_REFUND", 74, 0.18, True, {"ROUTINE": 0.55, "MODERATE": 0.30, "AMBIGUOUS": 0.15}),
    ("MISSING_ITEM", 40, 0.40, True, {"ROUTINE": 0.35, "MODERATE": 0.40, "AMBIGUOUS": 0.25}),
    ("PRODUCT_INQUIRY", 64, 0.05, False, {"ROUTINE": 0.70, "MODERATE": 0.22, "AMBIGUOUS": 0.08}),
    ("ADDRESS_CHANGE", 30, 0.75, True, {"ROUTINE": 0.50, "MODERATE": 0.35, "AMBIGUOUS": 0.15}),
    ("BILLING_PROMO", 34, 0.30, True, {"ROUTINE": 0.40, "MODERATE": 0.35, "AMBIGUOUS": 0.25}),
    ("GDPR_REQUEST", 22, 0.50, False, {"COMPLIANCE": 1.00}),
    ("B2B_WHOLESALE", 16, 0.15, False, {"MODERATE": 0.30, "AMBIGUOUS": 0.70}),
    ("COMPLAINT_OTHER", 20, 0.45, True, {"MODERATE": 0.30, "AMBIGUOUS": 0.70}),
]
assert sum(x[1] for x in EMAIL_CATEGORY_PLAN) == 450


def extract_json(text: str) -> dict[str, Any]:
    """Robustly parse JSON returned by an LLM (handles fences and minor syntax glitches)."""
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        candidate = cleaned[start : end + 1] if (start != -1 and end > start) else cleaned
        try:
            return json.loads(candidate)
        except json.JSONDecodeError:
            try:
                from json_repair import repair_json

                repaired = repair_json(candidate)
                return json.loads(repaired)
            except Exception:
                raise


async def call_llm_json(
    client: AsyncOpenAI,
    model: str,
    prompt: str,
    semaphore: asyncio.Semaphore,
    label: str,
    max_tokens: int = 8192,
    retries: int = 4,
) -> dict[str, Any]:
    """Execute a structured JSON call to DeepSeek V4 Flash via Inceptron."""
    last_err: Exception | None = None
    for attempt in range(1, retries + 1):
        async with semaphore:
            try:
                resp = await client.chat.completions.create(
                    model=model,
                    messages=[
                        {"role": "system", "content": SYSTEM_JSON_GENERATOR},
                        {"role": "user", "content": prompt},
                    ],
                    temperature=0.6,
                    max_tokens=max_tokens,
                    reasoning_effort="none",
                    response_format={"type": "json_object"},
                )
                content = resp.choices[0].message.content or ""
                return extract_json(content)
            except Exception as exc:
                last_err = exc
                wait_s = min(2**attempt, 10)
                print(
                    f"  [retry {attempt}/{retries}] {label} failed: {exc!r} — waiting {wait_s}s",
                    flush=True,
                )
                await asyncio.sleep(wait_s)
    raise RuntimeError(f"LLM call failed after {retries} retries for {label}: {last_err}")


async def generate_products(
    client: AsyncOpenAI, model: str, semaphore: asyncio.Semaphore
) -> list[dict[str, Any]]:
    """Step 1: Generate 50 Scandinavian homeware SKUs with validated prices, margins, and fragility flags."""
    print("Step 1/4 — Generating 50 Nordic Nest Home products via DeepSeek V4 Flash...", flush=True)
    raw = await call_llm_json(
        client, model, build_products_prompt(), semaphore, label="products", max_tokens=10000
    )
    items = raw.get("products", [])
    if len(items) < 50:
        raise ValueError(f"Expected 50 products, got {len(items)}")
    items = items[:50]

    products: list[dict[str, Any]] = []
    cat_counters: dict[str, int] = {}
    for idx, p in enumerate(items, start=1):
        cat = p.get("category", "Living Room Decor")
        if cat not in PRODUCT_CATEGORIES:
            cat = PRODUCT_CATEGORIES[(idx - 1) % len(PRODUCT_CATEGORIES)]
        cat_counters[cat] = cat_counters.get(cat, 0) + 1
        prefix = CATEGORY_PREFIX[cat]
        price = round(max(12.0, min(499.0, float(p.get("unit_price_eur", 49.9)))), 2)
        cost = round(min(price * 0.65, max(price * 0.28, float(p.get("cost_eur", price * 0.42)))), 2)
        products.append(
            {
                "product_id": f"NNH-{idx:03d}",
                "sku": f"NNH-{prefix}-{cat_counters[cat]:03d}",
                "product_name": str(p["product_name"]).strip(),
                "category": cat,
                "sub_category": str(p.get("sub_category", cat)).strip(),
                "unit_price_eur": price,
                "cost_eur": cost,
                "is_fragile": bool(p.get("is_fragile", cat in {"Tableware & Ceramics", "Lighting"})),
                "material": str(p.get("material", "Natural Materials")).strip(),
                "short_description": str(p.get("short_description", "")).strip(),
            }
        )
    print(f"  -> Generated {len(products)} products across {len(set(p['category'] for p in products))} categories.", flush=True)
    return products


async def generate_customers(
    client: AsyncOpenAI, model: str, semaphore: asyncio.Semaphore, rng: random.Random
) -> list[dict[str, Any]]:
    """Step 2: Generate 800 European customers in 16 async batches, enforcing globally unique emails."""
    print("Step 2/4 — Generating 800 European customers in 16 parallel batches of 50...", flush=True)
    batch_size = 50
    num_batches = 16

    # Country allocation per 50-customer batch
    country_plan = {
        "United Kingdom": 12,
        "Spain": 10,
        "France": 8,
        "Germany": 8,
        "Sweden": 5,
        "Denmark": 2,
        "Netherlands": 3,
        "Ireland": 2,
    }
    assert sum(country_plan.values()) == batch_size

    tasks = [
        call_llm_json(
            client,
            model,
            build_customers_batch_prompt(b, batch_size, country_plan),
            semaphore,
            label=f"customers_batch_{b}",
            max_tokens=8000,
        )
        for b in range(1, num_batches + 1)
    ]
    results = await asyncio.gather(*tasks)

    customers: list[dict[str, Any]] = []
    seen_emails: set[str] = set()
    lang_by_country = {c: l for c, l, _ in COUNTRIES}
    valid_tiers = {"STANDARD", "SILVER", "GOLD", "VIP"}
    reg_start = datetime(2024, 1, 15, 0, 0, 0, tzinfo=timezone.utc)
    reg_end = datetime(2026, 11, 25, 0, 0, 0, tzinfo=timezone.utc)
    reg_span = int((reg_end - reg_start).total_seconds())

    for batch_idx, raw in enumerate(results, start=1):
        rows = raw.get("customers", [])
        if len(rows) < batch_size:
            print(f"  [warn] batch {batch_idx} returned {len(rows)} customers (expected {batch_size})", flush=True)
        for c in rows[:batch_size]:
            first = str(c.get("first_name", "Alex")).strip()
            last = str(c.get("last_name", "Lind")).strip()
            country = str(c.get("country", "United Kingdom")).strip()
            if country not in lang_by_country:
                country = "United Kingdom"
            lang = lang_by_country[country]
            city = str(c.get("city", "London")).strip()
            tier = str(c.get("loyalty_tier", "STANDARD")).strip().upper()
            if tier not in valid_tiers:
                tier = "STANDARD"
            email = str(c.get("email", f"{first.lower()}.{last.lower()}@example.com")).strip().lower()
            email = re.sub(r"\s+", "", email)
            if "@" not in email:
                email = f"{re.sub(r'[^a-z0-9]', '', first.lower())}.{re.sub(r'[^a-z0-9]', '', last.lower())}@gmail.com"
            if email in seen_emails:
                local, domain = email.split("@", 1)
                suffix = rng.randint(10, 999)
                email = f"{local}{suffix}@{domain}"
                while email in seen_emails:
                    email = f"{local}{rng.randint(1000, 9999)}@{domain}"
            seen_emails.add(email)

            reg_dt = reg_start + timedelta(seconds=rng.randint(0, reg_span))
            customers.append(
                {
                    "customer_id": f"CUST-{len(customers) + 1:04d}",
                    "first_name": first,
                    "last_name": last,
                    "email": email,
                    "country": country,
                    "city": city,
                    "preferred_language": lang,
                    "loyalty_tier": tier,
                    "registered_at": reg_dt.strftime("%Y-%m-%dT%H:%M:%SZ"),
                }
            )

    # Top up if any batch returned slightly fewer than 100
    if len(customers) < 800:
        missing = 800 - len(customers)
        print(f"  -> Topping up {missing} customers with an extra DeepSeek batch...", flush=True)
        extra_plan = {"United Kingdom": missing}
        extra = await call_llm_json(
            client,
            model,
            build_customers_batch_prompt(99, missing, extra_plan),
            semaphore,
            label="customers_topup",
            max_tokens=8000,
        )
        for c in extra.get("customers", [])[:missing]:
            first = str(c.get("first_name", "Emma")).strip()
            last = str(c.get("last_name", "Clarke")).strip()
            email = str(c.get("email", "")).strip().lower()
            if not email or "@" not in email or email in seen_emails:
                email = f"{re.sub(r'[^a-z]', '', first.lower())}.{re.sub(r'[^a-z]', '', last.lower())}{rng.randint(100,999)}@gmail.com"
            seen_emails.add(email)
            reg_dt = reg_start + timedelta(seconds=rng.randint(0, reg_span))
            customers.append(
                {
                    "customer_id": f"CUST-{len(customers) + 1:04d}",
                    "first_name": first,
                    "last_name": last,
                    "email": email,
                    "country": "United Kingdom",
                    "city": str(c.get("city", "London")).strip(),
                    "preferred_language": "en",
                    "loyalty_tier": "STANDARD",
                    "registered_at": reg_dt.strftime("%Y-%m-%dT%H:%M:%SZ"),
                }
            )

    customers = customers[:800]
    for i, c in enumerate(customers, start=1):
        c["customer_id"] = f"CUST-{i:04d}"
    print(f"  -> Generated {len(customers)} unique customers.", flush=True)
    return customers


async def generate_orders(
    client: AsyncOpenAI,
    model: str,
    semaphore: asyncio.Semaphore,
    customers: list[dict[str, Any]],
    products: list[dict[str, Any]],
    rng: random.Random,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Step 3: Generate 1,500 seasonal orders across 2026 and recompute exact line/order totals in Python."""
    print("Step 3/4 — Generating 1,500 realistic orders (Jan–Dec 2026) in 30 parallel batches of 50...", flush=True)
    # 30 chronological date windows from 2026-01-01 to 2026-12-10 (~50 orders each, seasonal weights)
    batch_counts = [
        42, 43, 40, 40, 45, 45, 48, 47, 50, 50,
        48, 47, 45, 45, 48, 47, 50, 50, 52, 53,
        58, 57, 58, 57, 58, 57, 58, 57, 53, 52,
    ]
    assert sum(batch_counts) == 1500
    total_seconds = int((END_DT - START_DT).total_seconds())
    num_batches = len(batch_counts)

    cust_map = {c["customer_id"]: c for c in customers}
    prod_map = {p["product_id"]: p for p in products}
    prod_compact = [
        {
            "product_id": p["product_id"],
            "category": p["category"],
            "product_name": p["product_name"],
            "unit_price_eur": p["unit_price_eur"],
        }
        for p in products
    ]

    # Build 30 batches, each sampling 90 customers (overlapping so customers repeat naturally)
    tasks = []
    windows: list[tuple[datetime, datetime, int]] = []
    for idx, count in enumerate(batch_counts):
        w_start = START_DT + timedelta(seconds=int(total_seconds * idx / num_batches))
        w_end = START_DT + timedelta(seconds=int(total_seconds * (idx + 1) / num_batches))
        windows.append((w_start, w_end, count))
        sample_custs = rng.sample(customers, 90)
        prompt = build_orders_batch_prompt(
            batch_idx=idx + 1,
            count=count,
            date_start=w_start.strftime("%Y-%m-%dT%H:%M:%SZ"),
            date_end=w_end.strftime("%Y-%m-%dT%H:%M:%SZ"),
            customer_sample=sample_custs,
            product_catalog_compact=prod_compact,
        )
        tasks.append(
            call_llm_json(
                client,
                model,
                prompt,
                semaphore,
                label=f"orders_batch_{idx + 1}",
                max_tokens=10000,
            )
        )

    batch_results = await asyncio.gather(*tasks)

    valid_statuses = {"DELIVERED", "SHIPPED", "PROCESSING", "CANCELLED", "RETURNED"}
    raw_orders: list[dict[str, Any]] = []

    for batch_idx, (raw, (w_start, w_end, expected_n)) in enumerate(zip(batch_results, windows), start=1):
        items = raw.get("orders", [])
        if len(items) < expected_n:
            print(f"  [warn] orders batch {batch_idx} returned {len(items)}/{expected_n}; topping up consistently", flush=True)
            while len(items) < expected_n:
                base = rng.choice(items) if items else None
                rand_c = rng.choice(customers)
                rand_dt = w_start + timedelta(seconds=rng.randint(0, max(1, int((w_end - w_start).total_seconds()))))
                n_prod = rng.choices([1, 2, 3, 4], weights=[35, 35, 20, 10])[0]
                chosen_ps = rng.sample(products, n_prod)
                items.append(
                    {
                        "customer_id": rand_c["customer_id"],
                        "order_date": rand_dt.strftime("%Y-%m-%dT%H:%M:%SZ"),
                        "order_status": base["order_status"] if base else "DELIVERED",
                        "carrier": rng.choice(CARRIERS_BY_COUNTRY[rand_c["country"]]),
                        "items": [{"product_id": p["product_id"], "quantity": rng.choices([1, 2, 3], weights=[72, 22, 6])[0]} for p in chosen_ps],
                    }
                )

        for o in items[:expected_n]:
            cid = str(o.get("customer_id", "")).strip()
            if cid not in cust_map:
                cid = rng.choice(customers)["customer_id"]
            cust = cust_map[cid]

            # Parse & clamp order_date within [START_DT, END_DT]
            raw_dt = str(o.get("order_date", "")).strip()
            try:
                dt = datetime.fromisoformat(raw_dt.replace("Z", "+00:00"))
                if dt.tzinfo is None:
                    dt = dt.replace(tzinfo=timezone.utc)
                if dt < START_DT or dt > END_DT:
                    dt = w_start + timedelta(seconds=rng.randint(0, max(1, int((w_end - w_start).total_seconds()))))
            except ValueError:
                dt = w_start + timedelta(seconds=rng.randint(0, max(1, int((w_end - w_start).total_seconds()))))

            # Ensure customer registered before order_date
            cust_reg = datetime.fromisoformat(cust["registered_at"].replace("Z", "+00:00"))
            if cust_reg > dt:
                cust["registered_at"] = (dt - timedelta(days=rng.randint(1, 90))).strftime("%Y-%m-%dT%H:%M:%SZ")

            status = str(o.get("order_status", "DELIVERED")).strip().upper()
            if status not in valid_statuses:
                status = "DELIVERED"
            if dt < datetime(2026, 11, 25, tzinfo=timezone.utc) and status in {"SHIPPED", "PROCESSING"}:
                status = "DELIVERED"

            carrier = str(o.get("carrier", "")).strip()
            allowed_carriers = CARRIERS_BY_COUNTRY[cust["country"]]
            if carrier not in {"DHL Express", "PostNord", "DPD", "GLS", "UPS"}:
                carrier = rng.choice(allowed_carriers)

            # Validate & deduplicate line items
            cleaned_items: list[dict[str, Any]] = []
            seen_pids: set[str] = set()
            for li in o.get("items", []):
                pid = str(li.get("product_id", "")).strip()
                if pid in prod_map and pid not in seen_pids:
                    seen_pids.add(pid)
                    qty = max(1, min(5, int(li.get("quantity", 1))))
                    cleaned_items.append({"product_id": pid, "quantity": qty})
            if not cleaned_items:
                p = rng.choice(products)
                cleaned_items.append({"product_id": p["product_id"], "quantity": 1})

            raw_orders.append(
                {
                    "customer_id": cid,
                    "order_date": dt,
                    "order_status": status,
                    "shipping_country": cust["country"],
                    "carrier": carrier,
                    "items": cleaned_items,
                }
            )

    # Sort all 1,500 orders chronologically and assign clean IDs + exact financials
    raw_orders.sort(key=lambda x: x["order_date"])
    orders: list[dict[str, Any]] = []
    order_items: list[dict[str, Any]] = []
    item_seq = 1

    carrier_prefix = {"DHL Express": "DHL", "PostNord": "PNO", "DPD": "DPD", "GLS": "GLS", "UPS": "UPS"}

    for idx, o in enumerate(raw_orders[:1500], start=1):
        order_id = f"ORD-2026-{idx:05d}"
        total_eur = 0.0
        total_qty = 0
        for li in o["items"]:
            p = prod_map[li["product_id"]]
            qty = li["quantity"]
            unit_p = p["unit_price_eur"]
            line_tot = round(unit_p * qty, 2)
            total_eur = round(total_eur + line_tot, 2)
            total_qty += qty
            order_items.append(
                {
                    "order_item_id": item_seq,
                    "order_id": order_id,
                    "product_id": p["product_id"],
                    "quantity": qty,
                    "unit_price_eur": unit_p,
                    "line_total_eur": line_tot,
                }
            )
            item_seq += 1

        cp = carrier_prefix.get(o["carrier"], "NNH")
        tracking = "" if o["order_status"] in {"PROCESSING", "CANCELLED"} else f"{cp}2026{idx:05d}{rng.randint(10,99)}"
        orders.append(
            {
                "order_id": order_id,
                "customer_id": o["customer_id"],
                "order_date": o["order_date"].strftime("%Y-%m-%dT%H:%M:%SZ"),
                "order_status": o["order_status"],
                "shipping_country": o["shipping_country"],
                "carrier": o["carrier"],
                "tracking_number": tracking,
                "item_count": total_qty,
                "total_amount_eur": total_eur,
            }
        )

    print(
        f"  -> Generated {len(orders)} orders and {len(order_items)} order line items "
        f"(avg {len(order_items)/len(orders):.2f} items/order).",
        flush=True,
    )
    return orders, order_items


def build_email_blueprints(
    customers: list[dict[str, Any]],
    products: list[dict[str, Any]],
    orders: list[dict[str, Any]],
    order_items: list[dict[str, Any]],
    rng: random.Random,
) -> list[dict[str, Any]]:
    """Create 450 chronologically ordered, ground-truthed blueprints for email generation."""
    cust_map = {c["customer_id"]: c for c in customers}
    prod_map = {p["product_id"]: p for p in products}
    items_by_order: dict[str, list[dict[str, Any]]] = {}
    for li in order_items:
        items_by_order.setdefault(li["order_id"], []).append(li)

    fragile_orders = [
        o for o in orders
        if any(prod_map[li["product_id"]]["is_fragile"] for li in items_by_order[o["order_id"]])
        and o["order_status"] in {"DELIVERED", "RETURNED"}
    ]
    delivered_orders = [o for o in orders if o["order_status"] in {"DELIVERED", "RETURNED"}]
    active_orders = [o for o in orders if o["order_status"] in {"PROCESSING", "SHIPPED"}]
    multi_item_orders = [o for o in orders if len(items_by_order[o["order_id"]]) >= 2 and o["order_status"] != "CANCELLED"]

    scenario_hints = {
        "ORDER_STATUS": [
            "Asking for tracking link and delivery ETA",
            "Tracking hasn't updated for 3 days, checking status",
            "Asking if parcel will arrive before weekend dinner party",
            "Checking why order is still in processing state",
        ],
        "DAMAGED_ITEM": [
            "Ceramic/glass item arrived chipped or cracked in transit",
            "Outer box was wet and linen textile has a stain",
            "Lamp shade dented upon arrival, requesting replacement",
            "Broken stoneware item, asking for refund or replacement",
        ],
        "RETURN_REFUND": [
            "Color does not match living room decor, requesting return label",
            "Returned package 10 days ago and checking on refund status",
            "Ordered wrong duvet size, wants to exchange or return",
            "Gift duplicate, requesting easy return instructions",
        ],
        "MISSING_ITEM": [
            "Box arrived intact but one of the ordered items is missing",
            "Ordered 2 sets of napkins/plates, received only 1",
            "Partial delivery arrived without note about second box",
        ],
        "PRODUCT_INQUIRY": [
            "Asking about exact dimensions, washing care, or OEKO-TEX/organic certification",
            "Asking when an out-of-stock shade or size will be restocked",
            "Asking if stoneware is dishwasher and oven safe",
            "Pre-purchase question about shipping to their country and lead time",
        ],
        "ADDRESS_CHANGE": [
            "Typed wrong apartment number or postal code, urgent fix before dispatch",
            "Travelling next week, wants delivery redirected to office address",
        ],
        "BILLING_PROMO": [
            "Welcome 10% discount code didn't apply at checkout",
            "Requesting a VAT invoice PDF for their purchase",
            "Sees two pending card authorizations for one order",
        ],
        "GDPR_REQUEST": [
            "Formal GDPR Article 17 request to permanently erase all personal data and account",
            "GDPR Article 15 subject access request asking for a copy of all stored personal data",
            "Requesting full data deletion and unsubscription from all databases under EU GDPR",
        ],
        "B2B_WHOLESALE": [
            "Boutique hotel or interior design studio requesting trade discount for bulk linen/tableware order",
            "Architect asking for B2B catalog, fabric swatches, and net-30 terms",
        ],
        "COMPLAINT_OTHER": [
            "Frustrated customer unhappy with courier leaving parcel outside in the rain",
            "Vague dissatisfaction about quality vs expectations, threatening poor review",
            "Confusion over a previous support reply and mixed-up order details",
        ],
    }

    blueprints: list[dict[str, Any]] = []
    total_sec = int((END_DT - START_DT).total_seconds())
    unreg_counter = 1

    for category, count, urgent_ratio, needs_order, comp_weights in EMAIL_CATEGORY_PLAN:
        comp_keys = list(comp_weights.keys())
        comp_probs = list(comp_weights.values())

        for _ in range(count):
            complexity = rng.choices(comp_keys, weights=comp_probs)[0]
            is_urgent = rng.random() < urgent_ratio
            hint = rng.choice(scenario_hints[category])

            # Decide existing vs new/unregistered sender
            if category == "B2B_WHOLESALE":
                is_existing = rng.random() < 0.15
            elif category == "PRODUCT_INQUIRY":
                is_existing = rng.random() < 0.45
            elif category == "GDPR_REQUEST":
                is_existing = rng.random() < 0.85
            elif complexity == "AMBIGUOUS":
                is_existing = rng.random() < 0.82
            else:
                is_existing = True

            order = None
            cust = None
            product = None

            if needs_order and is_existing:
                if category == "DAMAGED_ITEM" and fragile_orders:
                    order = rng.choice(fragile_orders if rng.random() < 0.75 else delivered_orders)
                elif category == "MISSING_ITEM" and multi_item_orders:
                    order = rng.choice(multi_item_orders)
                elif category == "ADDRESS_CHANGE" and active_orders and rng.random() < 0.45:
                    order = rng.choice(active_orders)
                elif category == "ORDER_STATUS" and active_orders and rng.random() < 0.35:
                    order = rng.choice(active_orders)
                else:
                    order = rng.choice(orders)

                cust = cust_map[order["customer_id"]]
                o_items = items_by_order[order["order_id"]]
                chosen_li = rng.choice(o_items)
                product = prod_map[chosen_li["product_id"]]

                # Email received realistically 1 hour to 18 days after order_date (clamped to END_DT)
                o_dt = datetime.fromisoformat(order["order_date"].replace("Z", "+00:00"))
                if category == "ADDRESS_CHANGE":
                    delta = timedelta(hours=rng.randint(1, 20))
                elif category == "ORDER_STATUS":
                    delta = timedelta(days=rng.randint(2, 10), hours=rng.randint(0, 23))
                else:
                    delta = timedelta(days=rng.randint(4, 21), hours=rng.randint(0, 23))
                recv_dt = min(END_DT, o_dt + delta)
                if recv_dt < START_DT:
                    recv_dt = START_DT + timedelta(hours=rng.randint(1, 48))

                products_summary = "; ".join(
                    f"{prod_map[li['product_id']]['product_name']} (x{li['quantity']}, {prod_map[li['product_id']]['category']})"
                    for li in o_items
                )
                sender_email = cust["email"]
                sender_name = f"{cust['first_name']} {cust['last_name']}"
                country = cust["country"]
                lang = cust["preferred_language"]
                tier = cust["loyalty_tier"]
                cust_id = cust["customer_id"]
                order_id = order["order_id"]
                order_date = order["order_date"][:10]
                order_status = order["order_status"]
                carrier = order["carrier"]
                order_total = order["total_amount_eur"]
            elif is_existing:
                cust = rng.choice(customers)
                product = rng.choice(products) if category == "PRODUCT_INQUIRY" else None
                recv_dt = START_DT + timedelta(seconds=rng.randint(0, total_sec))
                sender_email = cust["email"]
                sender_name = f"{cust['first_name']} {cust['last_name']}"
                country = cust["country"]
                lang = cust["preferred_language"]
                tier = cust["loyalty_tier"]
                cust_id = cust["customer_id"]
                order_id = None
                order_date = None
                order_status = None
                carrier = None
                order_total = None
                products_summary = (
                    f"{product['product_name']} ({product['category']}, EUR {product['unit_price_eur']}, {product['material']})"
                    if product
                    else "none"
                )
            else:
                fn, ln, country, lang = rng.choice(UNREGISTERED_NAMES)
                domain = rng.choice(["studio-nord.eu", "gmail.com", "outlook.com", "interior-design.eu", "icloud.com"])
                if category == "B2B_WHOLESALE":
                    domain = rng.choice(["atelier-living.eu", "hotel-nord.com", "studio-forma.de", "casa-diseno.es", "maison-clair.fr"])
                sender_email = f"{fn.lower()}.{ln.lower().replace('ö', 'o')}{unreg_counter}@{domain}"
                unreg_counter += 1
                sender_name = f"{fn} {ln}"
                tier = "NONE"
                cust_id = None
                order_id = None
                order_date = None
                order_status = None
                carrier = None
                order_total = None
                product = rng.choice(products) if category in {"PRODUCT_INQUIRY", "B2B_WHOLESALE"} else None
                products_summary = (
                    f"{product['product_name']} ({product['category']}, EUR {product['unit_price_eur']})"
                    if product
                    else "none"
                )
                recv_dt = START_DT + timedelta(seconds=rng.randint(0, total_sec))

            blueprints.append(
                {
                    "received_dt": recv_dt,
                    "received_at": recv_dt.strftime("%Y-%m-%dT%H:%M:%SZ"),
                    "is_existing_customer": is_existing,
                    "customer_id": cust_id,
                    "sender_email": sender_email,
                    "sender_name": sender_name,
                    "country": country,
                    "loyalty_tier": tier,
                    "language": lang,
                    "category": category,
                    "is_urgent": is_urgent,
                    "complexity": complexity,
                    "order_id": order_id,
                    "order_date": order_date,
                    "order_status": order_status,
                    "carrier": carrier,
                    "order_total": order_total,
                    "product_id": product["product_id"] if product else None,
                    "products_summary": products_summary,
                    "scenario_hint": hint,
                }
            )

    # Strictly sort chronologically and assign sequential email IDs
    blueprints.sort(key=lambda b: b["received_dt"])
    for idx, b in enumerate(blueprints, start=1):
        b["slot_id"] = f"EML-2026-{idx:04d}"
    return blueprints


async def generate_emails(
    client: AsyncOpenAI,
    model: str,
    semaphore: asyncio.Semaphore,
    customers: list[dict[str, Any]],
    products: list[dict[str, Any]],
    orders: list[dict[str, Any]],
    order_items: list[dict[str, Any]],
    rng: random.Random,
) -> list[dict[str, Any]]:
    """Step 4: Generate 450 chronologically sorted multilingual emails paired with held-out ground truth."""
    print("Step 4/4 — Generating 450 multilingual customer support emails in 30 parallel batches of 15...", flush=True)
    blueprints = build_email_blueprints(customers, products, orders, order_items, rng)
    batch_size = 15
    batches = [blueprints[i : i + batch_size] for i in range(0, len(blueprints), batch_size)]

    tasks = [
        call_llm_json(
            client,
            model,
            build_emails_batch_prompt(idx + 1, batch),
            semaphore,
            label=f"emails_batch_{idx + 1}",
            max_tokens=10000,
        )
        for idx, batch in enumerate(batches)
    ]
    results = await asyncio.gather(*tasks)

    generated_by_slot: dict[str, dict[str, str]] = {}
    for batch_idx, (res, batch) in enumerate(zip(results, batches), start=1):
        rows = res.get("emails", [])
        if len(rows) != len(batch):
            print(f"  [warn] emails batch {batch_idx} returned {len(rows)}/{len(batch)}", flush=True)
        for idx_in_batch, row in enumerate(rows):
            sid = str(row.get("slot_id", "")).strip()
            if not sid and idx_in_batch < len(batch):
                sid = batch[idx_in_batch]["slot_id"]
            if sid:
                generated_by_slot[sid] = {
                    "subject": str(row.get("subject", "Customer Support Inquiry")).strip(),
                    "body": str(row.get("body", "Hello Nordic Nest Home team, I need assistance.")).strip(),
                }

    # Check for any missing slots and retry once as a single recovery batch
    missing_slots = [b for b in blueprints if b["slot_id"] not in generated_by_slot]
    if missing_slots:
        print(f"  -> Retrying {len(missing_slots)} missing email slots...", flush=True)
        rec = await call_llm_json(
            client,
            model,
            build_emails_batch_prompt(99, missing_slots),
            semaphore,
            label="emails_recovery",
            max_tokens=12000,
        )
        for row in rec.get("emails", []):
            sid = str(row.get("slot_id", "")).strip()
            if sid:
                generated_by_slot[sid] = {
                    "subject": str(row.get("subject", "Support Request")).strip(),
                    "body": str(row.get("body", "Hello, I would like assistance with my inquiry.")).strip(),
                }

    emails: list[dict[str, Any]] = []
    for b in blueprints:
        content = generated_by_slot.get(
            b["slot_id"],
            {
                "subject": f"Nordic Nest Home inquiry {b['order_id'] or ''}".strip(),
                "body": f"Hello Nordic Nest Home support, {b['scenario_hint']}. Best regards, {b['sender_name']}",
            },
        )
        emails.append(
            {
                "email_id": b["slot_id"],
                "received_at": b["received_at"],
                "sender_email": b["sender_email"],
                "sender_name": b["sender_name"],
                "subject": content["subject"],
                "body": content["body"],
                # Evaluation ground truth (kept out of the Kafka payload!)
                "expected_is_existing_customer": b["is_existing_customer"],
                "expected_customer_id": b["customer_id"] or "",
                "expected_order_id": b["order_id"] or "",
                "expected_product_id": b["product_id"] or "",
                "expected_language": b["language"],
                "expected_category": b["category"],
                "expected_is_urgent": b["is_urgent"],
                "expected_complexity": b["complexity"],
            }
        )

    print(f"  -> Generated {len(emails)} chronological multilingual support emails.", flush=True)
    return emails


def save_table(name: str, rows: list[dict[str, Any]]) -> None:
    """Export a generated dataset to both CSV (for SQL/pandas) and JSON (for checkpoints)."""
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    csv_path = OUTPUT_DIR / f"{name}.csv"
    json_path = OUTPUT_DIR / f"{name}.json"

    with csv_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)

    with json_path.open("w", encoding="utf-8") as f:
        json.dump(rows, f, indent=2, ensure_ascii=False)


def load_checkpoint(name: str, expected_len: int) -> list[dict[str, Any]] | None:
    """Reuse an already-complete JSON checkpoint on disk unless FORCE_REGENERATE=true."""
    path = OUTPUT_DIR / f"{name}.json"
    if path.exists() and os.getenv("FORCE_REGENERATE", "false").lower() != "true":
        data = json.loads(path.read_text(encoding="utf-8"))
        if len(data) == expected_len:
            print(f"  [checkpoint] Reusing existing {name}.json ({len(data)} rows)", flush=True)
            return data
    return None


async def main() -> None:
    load_dotenv(ROOT_DIR / ".env")
    api_key = os.getenv("INCEPTRON_API_KEY", "").strip()
    base_url = os.getenv("INCEPTRON_BASE_URL", "https://api.inceptron.io/v1").strip()
    model = os.getenv("INCEPTRON_GEN_MODEL", "deepseek-ai/DeepSeek-V4.1-Flash-1017").strip()

    if not api_key or api_key == "PASTE_YOUR_INCEPTRON_API_KEY_HERE":
        print("ERROR: INCEPTRON_API_KEY is missing in .env", file=sys.stderr)
        sys.exit(1)

    print(f"Using Inceptron endpoint: {base_url} | Model: {model}", flush=True)
    client = AsyncOpenAI(api_key=api_key, base_url=base_url, timeout=180.0)
    semaphore = asyncio.Semaphore(8)
    rng = random.Random(20261210)

    t0 = datetime.now(timezone.utc)
    products = load_checkpoint("products", 50)
    if products is None:
        products = await generate_products(client, model, semaphore)
        save_table("products", products)

    customers = load_checkpoint("customers", 800)
    if customers is None:
        customers = await generate_customers(client, model, semaphore, rng)
        save_table("customers", customers)

    orders = load_checkpoint("orders", 1500)
    order_items_path = OUTPUT_DIR / "order_items.json"
    if orders is not None and order_items_path.exists():
        order_items = json.loads(order_items_path.read_text(encoding="utf-8"))
        print(f"  [checkpoint] Reusing existing order_items.json ({len(order_items)} rows)", flush=True)
    else:
        orders, order_items = await generate_orders(client, model, semaphore, customers, products, rng)
        save_table("customers", customers)
        save_table("orders", orders)
        save_table("order_items", order_items)

    emails = load_checkpoint("support_emails", 450)
    if emails is None:
        emails = await generate_emails(client, model, semaphore, customers, products, orders, order_items, rng)
        save_table("support_emails", emails)

    elapsed = (datetime.now(timezone.utc) - t0).total_seconds()
    print("\n=== Synthetic Dataset Generation Complete ===", flush=True)
    print(f"Elapsed: {elapsed:.1f}s", flush=True)
    print(f"Output directory: {OUTPUT_DIR}", flush=True)
    print(
        f"Counts -> products={len(products)}, customers={len(customers)}, "
        f"orders={len(orders)}, order_items={len(order_items)}, support_emails={len(emails)}",
        flush=True,
    )


if __name__ == "__main__":
    asyncio.run(main())
