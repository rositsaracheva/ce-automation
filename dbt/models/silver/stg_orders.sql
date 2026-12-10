-- Silver staging view: standardizes e-commerce orders and derives monthly grain for trend charts
SELECT
    TRIM(order_id) AS order_id,
    TRIM(customer_id) AS customer_id,
    CAST(order_date AS TIMESTAMP) AS order_date,
    DATE_TRUNC('MONTH', CAST(order_date AS TIMESTAMP)) AS order_month,
    UPPER(TRIM(order_status)) AS order_status,
    TRIM(shipping_country) AS shipping_country,
    TRIM(carrier) AS carrier,
    NULLIF(TRIM(tracking_number), '') AS tracking_number,
    CAST(item_count AS INT) AS item_count,
    CAST(total_amount_eur AS DOUBLE) AS total_amount_eur
FROM {{ source('nordic_nest_bronze', 'bronze_orders') }}
