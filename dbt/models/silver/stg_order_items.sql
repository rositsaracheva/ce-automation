-- Silver staging view: typed line items connecting orders to Nordic Nest Home products
SELECT
    CAST(order_item_id AS INT) AS order_item_id,
    TRIM(order_id) AS order_id,
    TRIM(product_id) AS product_id,
    CAST(quantity AS INT) AS quantity,
    CAST(unit_price_eur AS DOUBLE) AS unit_price_eur,
    CAST(line_total_eur AS DOUBLE) AS line_total_eur
FROM {{ source('nordic_nest_bronze', 'bronze_order_items') }}
