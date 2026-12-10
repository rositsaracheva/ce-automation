-- Silver live deduplication view: keeps the latest action/escalation status per `email_id`
WITH ranked AS (
    SELECT
        TRIM(email_id) AS email_id,
        UPPER(TRIM(action_type)) AS action_type,
        UPPER(TRIM(action_status)) AS action_status,
        UPPER(TRIM(routing_decision)) AS routing_decision,
        CAST(executed_at AS TIMESTAMP) AS executed_at,
        UPPER(TRIM(assigned_team)) AS assigned_team,
        UPPER(TRIM(priority)) AS priority,
        payload_json,
        ROW_NUMBER() OVER (PARTITION BY TRIM(email_id) ORDER BY CAST(executed_at AS TIMESTAMP) DESC) AS rn
    FROM {{ source('nordic_nest_bronze', 'bronze_automated_actions') }}
)
SELECT
    email_id,
    action_type,
    action_status,
    routing_decision,
    executed_at,
    assigned_team,
    priority,
    payload_json
FROM ranked
WHERE rn = 1
