# Nordic Nest Home — Real-Time AI Customer Support Automation Pipeline

**Built by Rositsa Racheva Kaloyanova**

[![Interactive Showcase](https://img.shields.io/badge/✨_Launch_Interactive_Presentation-Open_Visual_Showcase-0B6396?style=for-the-badge)](https://rositsaracheva.github.io/ce-automation/)
[![Apache Kafka](https://img.shields.io/badge/Apache_Kafka-KRaft_3.8-231F20?style=flat-square&logo=apachekafka&logoColor=white)](#architecture-overview)
[![Databricks](https://img.shields.io/badge/Databricks-Unity_Catalog_%2B_AI%2FBI-FF3621?style=flat-square&logo=databricks&logoColor=white)](#4-lakehouse-medallion-architecture-with-dbt-databricks)
[![dbt](https://img.shields.io/badge/dbt-34%2F34_Models_%26_Tests_Passing-FF694B?style=flat-square&logo=dbt&logoColor=white)](#4-lakehouse-medallion-architecture-with-dbt-databricks)
[![Docker](https://img.shields.io/badge/Docker-Compose_Stack-2496ED?style=flat-square&logo=docker&logoColor=white)](#quickstart--run-locally-in-docker)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)](#architecture-overview)

> **Interactive Visual Presentation:** Prefer an interactive, visual walkthrough instead of reading Markdown?  
> 👉 **[Open the Nordic Nest Home Interactive Showcase →](https://rositsaracheva.github.io/ce-automation/)** *(powered by GitHub Pages — includes clickable architecture nodes, a real 5-language email triage simulator, live Databricks Gold charts, and dbt SQL explorer).*

An end-to-end **Data Engineering & Applied AI portfolio project** simulating a real-time customer support automation platform for **Nordic Nest Home**, a fictional European Scandinavian minimalist homeware brand (similar to Zara Home).

> **Project Intent:** This repository was built by **Rositsa Racheva Kaloyanova** as a hands-on learning and portfolio exercise to design, containerize, and operate a modern event-driven lakehouse architecture combining **Apache Kafka**, **PostgreSQL**, **Docker**, **DeepSeek V4 Flash** (via [Inceptron](https://inceptron.io)), **dbt (`dbt-databricks`)**, **Databricks Unity Catalog**, and a live **Databricks AI/BI Dashboard (Lakeview)**.

---

## Verified 450-Email Live Simulation Results

Observed end-to-end metrics from `workspace.nordic_nest_gold.mart_ai_performance_kpis` after streaming all **450 chronological multilingual emails** (`EN`, `ES`, `FR`, `DE`, `SV`) through Kafka → DeepSeek V4 Flash → PostgreSQL → Databricks Unity Catalog:

| Metric | Observed Result | Notes |
| :--- | :---: | :--- |
| **Emails Processed** | **450 / 450 (100%)** | Zero dead-letter queue failures |
| **AI Automation Rate** | **66.4%** | `41` Full Auto (`≥95%`) + `258` Auto w/ QA Audit (`85–94%`) |
| **Manual Review Queue** | **33.6% (`151`)** | `<85%` confidence or compliance-escalated tickets |
| **GDPR Guardrail Overrides** | **22 / 22 (100% safe)** | `0` GDPR requests ever auto-executed (`dbt test` verified) |
| **Category Accuracy (vs Ground Truth)** | **98.0%** | Ground-truth labels strictly withheld from Kafka payloads |
| **CRM Customer Match Accuracy** | **100.0%** | Distinguishes registered customers vs unregistered prospects |
| **Language Detection Accuracy** | **99.1%** | Native replies drafted in `EN`, `ES`, `FR`, `DE`, `SV` |
| **Mean AI Confidence** | **85.9%** | Well-calibrated across routine, moderate & ambiguous cases |
| **dbt Build & Quality Suite** | **34 / 34 PASS** | `13` live Silver/Gold views + `21` schema & compliance tests |
| **Total LLM Cost / Capacity Unlocked** | **\$0.54 · 36.2 hrs saved** | `2.21M` tokens on DeepSeek V4 Flash |

---

## Architecture Overview

```mermaid
flowchart LR
    subgraph GEN["1. Synthetic Data Generation"]
        LLM1["DeepSeek V4 Flash<br/>(Inceptron API)"] --> CSV["Synthetic Dataset<br/>50 Products · 800 Customers<br/>1,500 Orders · 450 Emails"]
    end

    subgraph LOCAL["2. Local Real-Time Stack (Docker Compose)"]
        CSV --> PG_REF[("PostgreSQL 16<br/>CRM, Orders & Seed Inbox")]
        PG_REF --> SIM["Python Email Simulator<br/>1–10 emails / 5s<br/>Chronological Jan–Dec 2026"]
        SIM --> KAFKA["Apache Kafka (KRaft)<br/>Topic: support.emails.raw<br/>+ DLQ + Kafka UI"]
        KAFKA --> WORKER["AI Triage Worker<br/>(Async Python)"]
        PG_REF -. "CRM & Order Lookup" .-> WORKER
        WORKER <--> LLM2["DeepSeek V4 Flash<br/>(Inceptron API)"]
        WORKER --> POLICY{"Confidence &amp; GDPR<br/>Routing Policy"}
        POLICY -- ">= 95%" --> AUTO["AUTO_EXECUTED"]
        POLICY -- "85% – 94%" --> AUDIT["AUTO_WITH_AUDIT"]
        POLICY -- "< 85% or GDPR" --> MANUAL["MANUAL_REVIEW Queue"]
        AUTO & AUDIT & MANUAL --> PG_OUT[("PostgreSQL 16<br/>Triage, Actions & Queue")]
    end

    subgraph DBX["3. Databricks Lakehouse (Unity Catalog)"]
        WORKER -- "Real-Time Micro-Batches<br/>(every ~3.5s)" --> BRONZE[("Bronze Delta Tables<br/>nordic_nest_bronze")]
        CSV -. "Reference Seed" .-> BRONZE
        BRONZE --> SILVER["dbt Silver Live Views<br/>nordic_nest_silver<br/>(Dedup + CRM Enrichment)"]
        SILVER --> GOLD["dbt Gold Live Views<br/>nordic_nest_gold<br/>(KPIs, Accuracy, Hotspots)"]
        GOLD --> DASH["Databricks AI/BI Dashboard<br/>(Lakeview Live Monitoring)"]
    end
```

---

## Key Capabilities & Engineering Highlights

### 1. LLM-Generated Realistic European E-Commerce Dataset
All synthetic datasets are generated via structured async API calls to **DeepSeek V4 Flash** on Inceptron (`deepseek-ai/DeepSeek-V4.1-Flash-1017`), with referential integrity validation and exact financial reconciliation:
- **50 Scandinavian Homeware Products** across 8 categories (`Bedding & Linens`, `Tableware & Ceramics`, `Lighting`, `Rugs & Textiles`, `Home Fragrance`, `Bath & Spa`, `Living Room Decor`, `Kitchen & Storage`), including fragility flags.
- **800 European Customers** across 8 countries (`United Kingdom`, `Spain`, `France`, `Germany`, `Sweden`, `Denmark`, `Netherlands`, `Ireland`) and 5 languages (`en`, `es`, `fr`, `de`, `sv`).
- **1,500 Orders** (`3,265` line items) distributed chronologically from **January 1, 2026 to December 10, 2026** with realistic multi-item baskets, carriers, and statuses.
- **450 Multilingual Customer Support Emails** spanning 10 support categories (order tracking, damaged fragile items, returns/refunds, missing items, product care FAQs, urgent address changes, billing/promo issues, **EU GDPR Article 15/17 erasure & data access requests**, B2B wholesale inquiries, and escalations), including both registered customers (`384`) and unrecognized/prospect senders (`66`).

### 2. Event-Driven Streaming & Real-Time AI Triage
- **Chronological Traffic Simulator (`services/email_simulator`)**: Streams the 450 emails from PostgreSQL to Apache Kafka (`nordic_nest.support.emails.raw`) in chronological order, emitting a random burst of **1 to 10 emails every 5 seconds** until all 450 emails have been dispatched. Ground-truth metadata is strictly excluded from the Kafka payload.
- **Async AI Triage Worker (`services/ai_triage_worker`)**:
  - Enriches every incoming email with live **PostgreSQL CRM lookups** (sender email lookup, regex order ID extraction, order line items, and cached 50-product catalog context).
  - Calls **DeepSeek V4 Flash** via Inceptron's OpenAI-compatible API to detect language, verify customer identity, link related orders/products, categorize the ticket, evaluate urgency and customer sentiment (`-1.0` to `+1.0`), draft a reply **in the customer's language**, and output a calibrated `0–100%` confidence score.
  - Publishes unrecoverable failures to a **Dead Letter Queue (`nordic_nest.support.emails.dlq`)**.

### 3. Three-Tier Confidence Routing & Mandatory GDPR Compliance Guardrail
Every AI decision passes through a deterministic policy engine before any action is executed:

| Rule | Routing Decision | Action Status | Assigned Team |
| :--- | :--- | :--- | :--- |
| Category = `GDPR_REQUEST` *(any confidence)* | `MANUAL_REVIEW` *(with `guardrail_override=true` if ≥85%)* | `ESCALATED_DPO` | `GDPR_DPO` |
| Confidence **≥ 95%** | `AUTO_EXECUTED` | `EXECUTED` | `AI_AUTONOMOUS` |
| Confidence **85% – 94%** | `AUTO_WITH_AUDIT` | `EXECUTED_PENDING_QA` | `AI_QA_AUDIT` |
| Confidence **< 85%** | `MANUAL_REVIEW` | `QUEUED_FOR_HUMAN` | `VIP_ESCALATIONS` / `B2B_SALES` / `TIER2_SUPPORT` |

### 4. Lakehouse Medallion Architecture with `dbt-databricks`
- **Bronze (`nordic_nest_bronze`)**: Raw Delta tables for static e-commerce reference data plus real-time micro-batched streaming tables (`bronze_email_triage_events`, `bronze_automated_actions`) flushed every ~3.5 seconds from the Kafka worker.
- **Silver (`nordic_nest_silver`)**: dbt live SQL views handling at-least-once deduplication (`ROW_NUMBER()`), type normalization, CRM/order joins, token unit-economics, and ground-truth accuracy benchmarking.
- **Gold (`nordic_nest_gold`)**: Live analytics views powering the Databricks AI/BI Dashboard with **zero transformation lag** as Kafka events arrive:
  - `fct_ai_support_events` — wide analytical fact view supporting cross-filtering
  - `mart_ai_performance_kpis` — live executive KPI snapshot
  - `mart_category_sentiment_matrix` — support category × sentiment cross-tab
  - `mart_product_issue_hotspots` — top products driving tickets & fragile-item damage
  - `mart_language_routing_summary` — multilingual AI quality across `EN`, `ES`, `FR`, `DE`, `SV`
  - `mart_manual_review_backlog` — prioritized human escalation & GDPR DPO queue
- **Automated Governance Testing**: Includes 21 dbt schema & singular tests (`unique`, `not_null`, `relationships`, `accepted_values`) plus `dbt/tests/assert_gdpr_never_auto_executed.sql` asserting zero GDPR requests are ever auto-executed.

---

## Repository Structure

```text
ce-automation/
├── .env.example                          # Public environment template (no secrets)
├── docker-compose.yml                    # Full local stack (Postgres, Kafka, Kafka UI, Python services, dbt)
├── Makefile                              # Convenience targets (generate, seed, dbt-build, dashboard, up, replay, down)
├── docs/
│   ├── index.html                        # Interactive HTML visual showcase (GitHub Pages)
│   └── showcase-data.js                  # Real 450-email Databricks Gold metrics & examples
├── postgres/
│   └── init.sql                          # Operational e-commerce + AI triage PostgreSQL schema
├── services/
│   ├── common/
│   │   ├── config.py                     # Centralized environment configuration
│   │   └── databricks_sink.py            # Async Databricks SQL Statement Execution micro-batch sink
│   ├── data_generator/
│   │   ├── prompts.py                    # DeepSeek V4 Flash generation prompts
│   │   ├── generate_dataset.py           # Async batched dataset generator with checkpoints
│   │   └── seed_databases.py             # Idempotent seeder for PostgreSQL & Databricks Bronze
│   ├── email_simulator/
│   │   └── simulator.py                  # Chronological 1-10 emails / 5s Kafka producer
│   └── ai_triage_worker/
│       ├── prompts.py                    # Real-time triage & confidence calibration prompt
│       └── worker.py                     # Async Kafka consumer, CRM lookup, DeepSeek V4 triage & dual sink
├── dbt/
│   ├── dbt_project.yml
│   ├── profiles.yml                      # 100% env_var()-driven (OAuth M2M + CLI OAuth token targets)
│   ├── macros/generate_schema_name.sql
│   ├── models/{bronze,silver,gold}/      # Medallion SQL models & YAML contracts
│   └── tests/assert_gdpr_never_auto_executed.sql
├── databricks/
│   ├── setup_bronze_tables.sql           # Unity Catalog Bronze Delta DDL
│   └── dashboard/
│       ├── nordic_nest_ai_support_dashboard.lvdash.json
│       └── deploy_dashboard.sh           # Databricks CLI Lakeview create + publish script
├── scripts/
│   ├── refresh_databricks_oauth.sh       # Mints short-lived OAuth2 token from Databricks CLI profile
│   ├── replay_simulation.sh              # One-command reset (Kafka + Postgres + Databricks) & live replay
│   └── export_showcase_data.py           # Refreshes docs/showcase-data.js from Databricks Gold views
└── data/generated/                       # Synthetic CSV/JSON datasets (100% fictional data)
```

---

## Quickstart — Run Locally in Docker

### Prerequisites
- **Docker** & **Docker Compose**
- **Inceptron API Key** ([inceptron.io](https://inceptron.io)) with access to `deepseek-ai/DeepSeek-V4.1-Flash-1017`
- **Databricks Workspace** + **Databricks CLI** (`>= v1.0.0`) authenticated via OAuth2 (or an OAuth M2M Service Principal)
- *(Optional)* `uv` / Python 3.12 if regenerating the synthetic dataset from scratch

### 1. Configure Environment Variables
Copy the placeholder template and fill in your local credentials (never commit `.env`):
```bash
cp .env.example .env
```

Authenticate your Databricks CLI via OAuth2:
```bash
databricks auth login --host https://<your-workspace>.cloud.databricks.com --profile <your-profile>
```

### 2. Generate the Synthetic Dataset *(Optional — pre-generated files included)*
```bash
make generate
```

### 3. Seed PostgreSQL & Databricks Bronze Tables and Build dbt Views
```bash
make seed
make dbt-build
```

### 4. Deploy the Databricks AI/BI Dashboard
```bash
make dashboard
```

### 5. Run the Live 450-Email Simulation
```bash
make up
```
- **Kafka UI**: Open `http://localhost:8085` to inspect live partitions, offsets, and raw email messages.
- **Databricks Dashboard**: Open your published Lakeview dashboard URL and click **Refresh** (or configure a 1-minute schedule) to watch all 450 emails stream in live.

### 6. Replay the Simulation from Zero (Without Regenerating Data)
To clear Kafka topics/offsets, reset local PostgreSQL triage tables, truncate Databricks Bronze live event tables, and immediately replay all 450 chronological emails from email #1:
```bash
./scripts/replay_simulation.sh
# or simply:
make replay
```

---

## Security & Privacy Practices
- **Zero Secrets in Git**: `.env`, `.databrickscfg`, and local runtime artifacts are excluded via `.gitignore`.
- **Environment-Driven dbt**: `dbt/profiles.yml` reads all connection parameters via `env_var()` and supports OAuth2 M2M Service Principals as well as short-lived CLI OAuth2 tokens (avoiding long-lived PATs).
- **100% Synthetic Data**: All names, emails, orders, and support messages are synthetically generated by DeepSeek V4 Flash for Nordic Nest Home.

---

**Author:** Rositsa Racheva Kaloyanova · [GitHub](https://github.com/rositsaracheva) · [Interactive Showcase](https://rositsaracheva.github.io/ce-automation/)
