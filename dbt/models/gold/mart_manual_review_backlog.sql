-- Gold operational queue: prioritizes all MANUAL_REVIEW tickets (GDPR DPO + low-confidence escalations)
-- by CRITICAL -> HIGH -> NORMAL priority and newest processed timestamp.
SELECT
    email_id,
    processed_at,
    received_at,
    priority,
    assigned_team,
    category,
    language_name,
    customer_name,
    sender_email,
    loyalty_tier,
    related_order_id,
    is_urgent,
    sentiment,
    confidence_score,
    guardrail_override,
    COALESCE(guardrail_reason, ai_reasoning) AS escalation_reason,
    recommended_action,
    subject,
    recommended_reply
FROM {{ ref('fct_ai_support_events') }}
WHERE routing_decision = 'MANUAL_REVIEW'
ORDER BY
    CASE priority WHEN 'CRITICAL' THEN 1 WHEN 'HIGH' THEN 2 ELSE 3 END,
    processed_at DESC
