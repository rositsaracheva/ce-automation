-- Gold mart: Category x Customer Sentiment cross-tab powering the sentiment heatmap
SELECT
    category,
    sentiment,
    COUNT(*) AS email_count,
    SUM(automated_flag) AS automated_count,
    SUM(manual_review_flag) AS manual_review_count,
    ROUND(AVG(CAST(automated_flag AS DOUBLE)), 4) AS automation_rate,
    ROUND(AVG(confidence_score), 2) AS avg_confidence_score,
    ROUND(AVG(sentiment_score), 3) AS avg_sentiment_score,
    SUM(urgent_flag) AS urgent_count
FROM {{ ref('fct_ai_support_events') }}
GROUP BY category, sentiment
ORDER BY email_count DESC
