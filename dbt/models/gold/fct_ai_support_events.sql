-- Gold live fact view (1 row per triaged email): primary wide dataset backing
-- the Databricks AI/BI Dashboard with precomputed binary flags for cross-filtering.
SELECT
    *,
    CASE WHEN routing_decision IN ('AUTO_EXECUTED', 'AUTO_WITH_AUDIT') THEN 1 ELSE 0 END AS automated_flag,
    CASE WHEN routing_decision = 'AUTO_EXECUTED' THEN 1 ELSE 0 END AS full_auto_flag,
    CASE WHEN routing_decision = 'AUTO_WITH_AUDIT' THEN 1 ELSE 0 END AS auto_audit_flag,
    CASE WHEN routing_decision = 'MANUAL_REVIEW' THEN 1 ELSE 0 END AS manual_review_flag,
    CASE WHEN guardrail_override THEN 1 ELSE 0 END AS guardrail_override_flag,
    CASE WHEN is_urgent THEN 1 ELSE 0 END AS urgent_flag,
    CASE WHEN is_existing_customer THEN 'Existing Customer' ELSE 'New / Unregistered' END AS customer_type_label
FROM {{ ref('int_enriched_support_cases') }}
