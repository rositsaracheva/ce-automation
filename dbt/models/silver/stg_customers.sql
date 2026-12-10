-- Silver staging view: normalizes customer emails/tiers and concatenates full names
SELECT
    TRIM(customer_id) AS customer_id,
    TRIM(first_name) AS first_name,
    TRIM(last_name) AS last_name,
    CONCAT(TRIM(first_name), ' ', TRIM(last_name)) AS full_name,
    LOWER(TRIM(email)) AS email,
    TRIM(country) AS country,
    TRIM(city) AS city,
    LOWER(TRIM(preferred_language)) AS preferred_language,
    UPPER(TRIM(loyalty_tier)) AS loyalty_tier,
    CAST(registered_at AS TIMESTAMP) AS registered_at
FROM {{ source('nordic_nest_bronze', 'bronze_customers') }}
