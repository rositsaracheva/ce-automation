-- Gold mart: compares AI volume, automation rate, confidence, accuracy, and latency across EN/ES/FR/DE/SV
SELECT
    detected_language,
    language_name,
    COUNT(*) AS email_count,
    SUM(full_auto_flag) AS full_auto_count,
    SUM(auto_audit_flag) AS auto_audit_count,
    SUM(manual_review_flag) AS manual_review_count,
    ROUND(AVG(CAST(automated_flag AS DOUBLE)), 4) AS automation_rate,
    ROUND(AVG(confidence_score), 2) AS avg_confidence_score,
    ROUND(AVG(CAST(is_category_correct AS DOUBLE)), 4) AS category_accuracy_rate,
    ROUND(AVG(llm_latency_ms), 0) AS avg_llm_latency_ms
FROM {{ ref('fct_ai_support_events') }}
GROUP BY detected_language, language_name
ORDER BY email_count DESC
