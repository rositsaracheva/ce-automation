{#
  Custom dbt schema macro:
  Overrides dbt's default `<target_schema>_<custom_schema>` concatenation so models
  land directly in clean Unity Catalog schemas (e.g. `workspace.nordic_nest_silver`
  and `workspace.nordic_nest_gold`).
#}
{% macro generate_schema_name(custom_schema_name, node) -%}
    {%- if custom_schema_name is none -%}
        {{ target.schema }}
    {%- else -%}
        {{ custom_schema_name | trim }}
    {%- endif -%}
{%- endmacro %}
