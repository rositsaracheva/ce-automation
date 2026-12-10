-- =============================================================================
-- Nordic Nest Home — Databricks Unity Catalog Bronze Layer DDL
-- Default catalog: `workspace` (override via DATABRICKS_CATALOG)
-- Schemas: nordic_nest_bronze, nordic_nest_silver, nordic_nest_gold
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS workspace.nordic_nest_bronze;
CREATE SCHEMA IF NOT EXISTS workspace.nordic_nest_silver;
CREATE SCHEMA IF NOT EXISTS workspace.nordic_nest_gold;

-- 1. Reference Catalog: 50 Scandinavian Homeware Products
CREATE TABLE IF NOT EXISTS workspace.nordic_nest_bronze.bronze_products (
    product_id        STRING,
    sku               STRING,
    product_name      STRING,
    category          STRING,
    sub_category      STRING,
    unit_price_eur    DOUBLE,
    cost_eur          DOUBLE,
    is_fragile        BOOLEAN,
    material          STRING,
    short_description STRING
) USING DELTA;

-- 2. Reference CRM: 800 European Customers
CREATE TABLE IF NOT EXISTS workspace.nordic_nest_bronze.bronze_customers (
    customer_id        STRING,
    first_name         STRING,
    last_name          STRING,
    email              STRING,
    country            STRING,
    city               STRING,
    preferred_language STRING,
    loyalty_tier       STRING,
    registered_at      TIMESTAMP
) USING DELTA;

-- 3. Reference Orders: 1,500 Orders (Jan 1, 2026 – Dec 10, 2026)
CREATE TABLE IF NOT EXISTS workspace.nordic_nest_bronze.bronze_orders (
    order_id          STRING,
    customer_id       STRING,
    order_date        TIMESTAMP,
    order_status      STRING,
    shipping_country  STRING,
    carrier           STRING,
    tracking_number   STRING,
    item_count        INT,
    total_amount_eur  DOUBLE
) USING DELTA;

-- 4. Reference Order Line Items
CREATE TABLE IF NOT EXISTS workspace.nordic_nest_bronze.bronze_order_items (
    order_item_id  INT,
    order_id       STRING,
    product_id     STRING,
    quantity       INT,
    unit_price_eur DOUBLE,
    line_total_eur DOUBLE
) USING DELTA;

-- 5. Evaluation Ground Truth (benchmarking AI accuracy — NEVER sent to Kafka)
CREATE TABLE IF NOT EXISTS workspace.nordic_nest_bronze.bronze_support_emails_ground_truth (
    email_id                      STRING,
    received_at                   TIMESTAMP,
    expected_is_existing_customer BOOLEAN,
    expected_customer_id          STRING,
    expected_order_id             STRING,
    expected_product_id           STRING,
    expected_language             STRING,
    expected_category             STRING,
    expected_is_urgent            BOOLEAN,
    expected_complexity           STRING
) USING DELTA;

-- 6. Real-Time Stream: AI Triage Decisions (fed continuously by Kafka AI Worker)
CREATE TABLE IF NOT EXISTS workspace.nordic_nest_bronze.bronze_email_triage_events (
    email_id                   STRING,
    received_at                TIMESTAMP,
    processed_at               TIMESTAMP,
    sender_email               STRING,
    sender_name                STRING,
    subject                    STRING,
    is_existing_customer       BOOLEAN,
    matched_customer_id        STRING,
    related_order_id           STRING,
    related_product_ids        STRING,
    related_product_categories STRING,
    detected_language          STRING,
    category                   STRING,
    is_urgent                  BOOLEAN,
    urgency_reason             STRING,
    sentiment                  STRING,
    sentiment_score            DOUBLE,
    confidence_score           DOUBLE,
    routing_decision           STRING,
    guardrail_override         BOOLEAN,
    guardrail_reason           STRING,
    recommended_action         STRING,
    recommended_reply          STRING,
    ai_reasoning               STRING,
    model_used                 STRING,
    llm_latency_ms             INT,
    prompt_tokens              INT,
    completion_tokens          INT
) USING DELTA;

-- 7. Real-Time Stream: Automated Actions & Escalations Audit Log
CREATE TABLE IF NOT EXISTS workspace.nordic_nest_bronze.bronze_automated_actions (
    email_id         STRING,
    action_type      STRING,
    action_status    STRING,
    routing_decision STRING,
    executed_at      TIMESTAMP,
    assigned_team    STRING,
    priority         STRING,
    payload_json     STRING
) USING DELTA;
