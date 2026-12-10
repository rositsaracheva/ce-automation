-- Singular dbt compliance test:
-- Asserts that NO GDPR_REQUEST email was ever auto-executed (must ALWAYS route to MANUAL_REVIEW).
SELECT
    email_id,
    category,
    confidence_score,
    routing_decision,
    guardrail_override
FROM {{ ref('fct_ai_support_events') }}
WHERE category = 'GDPR_REQUEST'
  AND routing_decision <> 'MANUAL_REVIEW'
