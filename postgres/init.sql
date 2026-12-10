-- =============================================================================
-- Nordic Nest Home — Operational & AI Triage PostgreSQL Schema
-- =============================================================================

CREATE TABLE IF NOT EXISTS products (
    product_id        VARCHAR(20) PRIMARY KEY,
    sku               VARCHAR(32) NOT NULL UNIQUE,
    product_name      VARCHAR(200) NOT NULL,
    category          VARCHAR(80) NOT NULL,
    sub_category      VARCHAR(80) NOT NULL,
    unit_price_eur    NUMERIC(10, 2) NOT NULL,
    cost_eur          NUMERIC(10, 2) NOT NULL,
    is_fragile        BOOLEAN NOT NULL DEFAULT FALSE,
    material          VARCHAR(150),
    short_description TEXT
);

CREATE TABLE IF NOT EXISTS customers (
    customer_id        VARCHAR(20) PRIMARY KEY,
    first_name         VARCHAR(80) NOT NULL,
    last_name          VARCHAR(80) NOT NULL,
    email              VARCHAR(180) NOT NULL UNIQUE,
    country            VARCHAR(80) NOT NULL,
    city               VARCHAR(100) NOT NULL,
    preferred_language VARCHAR(10) NOT NULL,
    loyalty_tier       VARCHAR(20) NOT NULL,
    registered_at      TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_customers_email_lower ON customers (LOWER(email));

CREATE TABLE IF NOT EXISTS orders (
    order_id          VARCHAR(30) PRIMARY KEY,
    customer_id       VARCHAR(20) NOT NULL REFERENCES customers(customer_id),
    order_date        TIMESTAMPTZ NOT NULL,
    order_status      VARCHAR(30) NOT NULL,
    shipping_country  VARCHAR(80) NOT NULL,
    carrier           VARCHAR(50) NOT NULL,
    tracking_number   VARCHAR(64),
    item_count        INTEGER NOT NULL,
    total_amount_eur  NUMERIC(10, 2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_customer_date ON orders (customer_id, order_date DESC);

CREATE TABLE IF NOT EXISTS order_items (
    order_item_id   INTEGER PRIMARY KEY,
    order_id        VARCHAR(30) NOT NULL REFERENCES orders(order_id),
    product_id      VARCHAR(20) NOT NULL REFERENCES products(product_id),
    quantity        INTEGER NOT NULL,
    unit_price_eur  NUMERIC(10, 2) NOT NULL,
    line_total_eur  NUMERIC(10, 2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items (order_id);

-- Chronological seed inbox (450 synthetic emails)
CREATE TABLE IF NOT EXISTS support_emails_seed (
    email_id                      VARCHAR(30) PRIMARY KEY,
    received_at                   TIMESTAMPTZ NOT NULL,
    sender_email                  VARCHAR(180) NOT NULL,
    sender_name                   VARCHAR(150) NOT NULL,
    subject                       TEXT NOT NULL,
    body                          TEXT NOT NULL,
    expected_is_existing_customer BOOLEAN,
    expected_customer_id          VARCHAR(20),
    expected_order_id             VARCHAR(30),
    expected_product_id           VARCHAR(20),
    expected_language             VARCHAR(10),
    expected_category             VARCHAR(50),
    expected_is_urgent            BOOLEAN,
    expected_complexity           VARCHAR(30),
    sent_to_kafka                 BOOLEAN NOT NULL DEFAULT FALSE,
    sent_at                       TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_seed_unsent_order ON support_emails_seed (sent_to_kafka, received_at, email_id);

-- AI Triage output table (populated in real time by Kafka consumer)
CREATE TABLE IF NOT EXISTS email_triage_results (
    email_id                   VARCHAR(30) PRIMARY KEY,
    received_at                TIMESTAMPTZ NOT NULL,
    processed_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    sender_email               VARCHAR(180) NOT NULL,
    sender_name                VARCHAR(150),
    subject                    TEXT NOT NULL,
    body                       TEXT NOT NULL,
    is_existing_customer       BOOLEAN NOT NULL,
    matched_customer_id        VARCHAR(20),
    related_order_id           VARCHAR(30),
    related_product_ids        TEXT,
    related_product_categories TEXT,
    detected_language          VARCHAR(10) NOT NULL,
    category                   VARCHAR(50) NOT NULL,
    is_urgent                  BOOLEAN NOT NULL,
    urgency_reason             TEXT,
    sentiment                  VARCHAR(20) NOT NULL,
    sentiment_score            NUMERIC(4, 2) NOT NULL,
    confidence_score           NUMERIC(5, 2) NOT NULL,
    routing_decision           VARCHAR(30) NOT NULL,
    guardrail_override         BOOLEAN NOT NULL DEFAULT FALSE,
    guardrail_reason           TEXT,
    recommended_action         VARCHAR(60) NOT NULL,
    recommended_reply          TEXT NOT NULL,
    ai_reasoning               TEXT,
    model_used                 VARCHAR(120) NOT NULL,
    llm_latency_ms             INTEGER NOT NULL,
    prompt_tokens              INTEGER NOT NULL DEFAULT 0,
    completion_tokens          INTEGER NOT NULL DEFAULT 0,
    synced_to_databricks       BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_triage_processed_at ON email_triage_results (processed_at DESC);
CREATE INDEX IF NOT EXISTS idx_triage_routing ON email_triage_results (routing_decision, category);

-- Automated actions audit log
CREATE TABLE IF NOT EXISTS automated_actions (
    action_id        SERIAL PRIMARY KEY,
    email_id         VARCHAR(30) NOT NULL REFERENCES email_triage_results(email_id),
    action_type      VARCHAR(60) NOT NULL,
    action_status    VARCHAR(30) NOT NULL,
    routing_decision VARCHAR(30) NOT NULL,
    executed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    payload_json     JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- Manual review queue for <85% confidence or GDPR compliance overrides
CREATE TABLE IF NOT EXISTS manual_review_queue (
    review_id     SERIAL PRIMARY KEY,
    email_id      VARCHAR(30) NOT NULL UNIQUE REFERENCES email_triage_results(email_id),
    priority      VARCHAR(20) NOT NULL,
    queue_reason  TEXT NOT NULL,
    assigned_team VARCHAR(40) NOT NULL,
    status        VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
