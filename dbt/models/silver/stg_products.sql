-- Silver staging view: cleans product catalog attributes and computes gross margin %
SELECT
    TRIM(product_id) AS product_id,
    TRIM(sku) AS sku,
    TRIM(product_name) AS product_name,
    TRIM(category) AS category,
    TRIM(sub_category) AS sub_category,
    CAST(unit_price_eur AS DOUBLE) AS unit_price_eur,
    CAST(cost_eur AS DOUBLE) AS cost_eur,
    ROUND((unit_price_eur - cost_eur) / NULLIF(unit_price_eur, 0), 4) AS gross_margin_pct,
    CAST(is_fragile AS BOOLEAN) AS is_fragile,
    TRIM(material) AS material,
    TRIM(short_description) AS short_description
FROM {{ source('nordic_nest_bronze', 'bronze_products') }}
