-- Silver intermediate view: enriches deduplicated AI triage decisions with CRM customer
-- attributes, order totals, token unit economics, estimated agent time saved, and
-- held-out simulation ground truth for unbiased accuracy benchmarking.
SELECT
    t.email_id,
    t.received_at,
    DATE(t.received_at) AS received_date,
    DATE_TRUNC('MONTH', t.received_at) AS received_month,
    t.processed_at,
    DATE_TRUNC('MINUTE', t.processed_at) AS processed_minute,
    t.sender_email,
    t.sender_name,
    t.subject,

    -- Customer enrichment
    t.is_existing_customer,
    t.matched_customer_id,
    COALESCE(c.full_name, t.sender_name) AS customer_name,
    COALESCE(c.country, 'Unknown / Prospect') AS customer_country,
    c.city AS customer_city,
    COALESCE(c.loyalty_tier, 'PROSPECT') AS loyalty_tier,

    -- Order enrichment
    t.related_order_id,
    o.order_status,
    o.carrier,
    o.item_count AS order_item_count,
    o.total_amount_eur AS order_total_eur,
    t.related_product_ids,
    t.related_product_categories,

    -- AI classification & sentiment
    t.detected_language,
    CASE t.detected_language
        WHEN 'en' THEN 'English'
        WHEN 'es' THEN 'Spanish'
        WHEN 'fr' THEN 'French'
        WHEN 'de' THEN 'German'
        WHEN 'sv' THEN 'Swedish'
        ELSE UPPER(t.detected_language)
    END AS language_name,
    t.category,
    t.is_urgent,
    t.urgency_reason,
    t.sentiment,
    t.sentiment_score,
    t.confidence_score,
    CASE
        WHEN t.confidence_score >= 95 THEN '95-100% (Full Auto)'
        WHEN t.confidence_score >= 85 THEN '85-94% (Auto + Audit)'
        WHEN t.confidence_score >= 70 THEN '70-84% (Manual Review)'
        ELSE '<70% (Low Confidence)'
    END AS confidence_band,

    -- Routing & governance
    t.routing_decision,
    t.guardrail_override,
    t.guardrail_reason,
    t.recommended_action,
    t.recommended_reply,
    t.ai_reasoning,
    COALESCE(a.action_status, 'RECORDED') AS action_status,
    COALESCE(a.assigned_team, 'UNASSIGNED') AS assigned_team,
    COALESCE(a.priority, 'NORMAL') AS priority,

    -- Telemetry & unit economics (DeepSeek V4 Flash pricing: $0.15/1M in, $0.60/1M out)
    t.model_used,
    t.llm_latency_ms,
    t.prompt_tokens,
    t.completion_tokens,
    (t.prompt_tokens + t.completion_tokens) AS total_tokens,
    ROUND((t.prompt_tokens * 0.15 + t.completion_tokens * 0.60) / 1000000.0, 6) AS estimated_llm_cost_usd,
    CASE
        WHEN t.routing_decision IN ('AUTO_EXECUTED', 'AUTO_WITH_AUDIT') THEN 6.5
        ELSE 1.5
    END AS estimated_agent_minutes_saved,

    -- Ground truth benchmarking
    gt.expected_is_existing_customer,
    gt.expected_category,
    gt.expected_language,
    gt.expected_is_urgent,
    gt.expected_complexity,
    CASE WHEN gt.email_id IS NOT NULL THEN (t.category = gt.expected_category) END AS is_category_correct,
    CASE WHEN gt.email_id IS NOT NULL THEN (t.is_existing_customer = gt.expected_is_existing_customer) END AS is_customer_match_correct,
    CASE WHEN gt.email_id IS NOT NULL THEN (t.detected_language = gt.expected_language) END AS is_language_correct,
    CASE WHEN gt.email_id IS NOT NULL THEN (t.is_urgent = gt.expected_is_urgent) END AS is_urgency_correct
FROM {{ ref('stg_email_triage_events') }} t
LEFT JOIN {{ ref('stg_automated_actions') }} a
    ON t.email_id = a.email_id
LEFT JOIN {{ ref('stg_customers') }} c
    ON t.matched_customer_id = c.customer_id
LEFT JOIN {{ ref('stg_orders') }} o
    ON t.related_order_id = o.order_id
LEFT JOIN {{ source('nordic_nest_bronze', 'bronze_support_emails_ground_truth') }} gt
    ON t.email_id = gt.email_id
