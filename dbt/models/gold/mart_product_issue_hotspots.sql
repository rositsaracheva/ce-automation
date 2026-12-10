-- Gold mart: explodes comma-separated product IDs matched by the AI and joins the
-- product catalog to pinpoint SKUs driving the most damage, missing-item, and return tickets.
WITH exploded AS (
    SELECT
        e.email_id,
        e.category AS email_category,
        e.sentiment,
        e.sentiment_score,
        e.confidence_score,
        e.routing_decision,
        e.automated_flag,
        e.is_urgent,
        TRIM(pid) AS product_id
    FROM {{ ref('fct_ai_support_events') }} e
    LATERAL VIEW EXPLODE(SPLIT(e.related_product_ids, ',')) exploded_ids AS pid
    WHERE e.related_product_ids IS NOT NULL AND TRIM(e.related_product_ids) <> ''
)
SELECT
    p.product_id,
    p.sku,
    p.product_name,
    p.category AS product_category,
    p.is_fragile,
    p.unit_price_eur,
    COUNT(DISTINCT x.email_id) AS support_ticket_count,
    SUM(CASE WHEN x.email_category = 'DAMAGED_ITEM' THEN 1 ELSE 0 END) AS damaged_item_tickets,
    SUM(CASE WHEN x.email_category = 'RETURN_REFUND' THEN 1 ELSE 0 END) AS return_refund_tickets,
    SUM(CASE WHEN x.email_category = 'MISSING_ITEM' THEN 1 ELSE 0 END) AS missing_item_tickets,
    ROUND(AVG(x.confidence_score), 2) AS avg_confidence_score,
    ROUND(AVG(x.sentiment_score), 3) AS avg_sentiment_score,
    ROUND(AVG(CAST(x.automated_flag AS DOUBLE)), 4) AS automation_rate
FROM exploded x
JOIN {{ ref('stg_products') }} p
    ON x.product_id = p.product_id
GROUP BY p.product_id, p.sku, p.product_name, p.category, p.is_fragile, p.unit_price_eur
ORDER BY support_ticket_count DESC
