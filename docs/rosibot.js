/**
 * RosiBot — Interactive Multilingual Project Guide (EN / ES / DE / FR)
 * Built for Rositsa Racheva Kaloyanova's Nordic Nest Home Portfolio Showcase.
 *
 * Runs 100% client-side on GitHub Pages (zero backend or exposed API keys)
 * using a weighted, accent-insensitive keyword & phrase matcher grounded in
 * the live Databricks Gold metrics from `window.NORDIC_NEST_DATA`.
 */
(function () {
  "use strict";

  const DATA = window.NORDIC_NEST_DATA || {};
  const K = DATA.kpis || {
    total_emails_processed: 450,
    automation_rate: 0.6644,
    total_full_auto: 41,
    total_auto_with_audit: 258,
    total_manual_review: 151,
    total_gdpr_guardrail_overrides: 22,
    category_accuracy_rate: 0.98,
    customer_id_accuracy_rate: 1.0,
    language_accuracy_rate: 0.9911,
    avg_confidence_score: 85.92,
    avg_llm_latency_ms: 8354,
    total_estimated_cost_usd: 0.5449,
    total_agent_hours_saved: 36.17,
  };

  // Pre-formatted real metrics pulled directly from Databricks Gold
  const M = {
    total: K.total_emails_processed,
    autoPct: (K.automation_rate * 100).toFixed(1),
    fullAuto: K.total_full_auto,
    audit: K.total_auto_with_audit,
    manual: K.total_manual_review,
    gdpr: K.total_gdpr_guardrail_overrides,
    catAcc: (K.category_accuracy_rate * 100).toFixed(1),
    crmAcc: (K.customer_id_accuracy_rate * 100).toFixed(1),
    langAcc: (K.language_accuracy_rate * 100).toFixed(1),
    conf: Number(K.avg_confidence_score).toFixed(1),
    latSec: (K.avg_llm_latency_ms / 1000).toFixed(1),
    cost: Number(K.total_estimated_cost_usd).toFixed(2),
    hours: Number(K.total_agent_hours_saved).toFixed(1),
  };

  /**
   * Custom Futurama-inspired retro-metallic robot SVG mascot ("RosiBot").
   * Features a brushed-steel dome head, glowing antenna, dark oval visor with
   * expressive blinking eyes, and a classic riveted grid mouth.
   */
  function getRosiBotSvg(size = 44) {
    return `
      <svg class="rb-svg" width="${size}" height="${size}" viewBox="0 0 80 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="rbMetal" x1="14" y1="16" x2="66" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#D7E0E7"/>
            <stop offset="50%" stop-color="#9BAAB6"/>
            <stop offset="100%" stop-color="#6B7C89"/>
          </linearGradient>
          <linearGradient id="rbMetalDark" x1="16" y1="60" x2="64" y2="84" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#8797A4"/>
            <stop offset="100%" stop-color="#53636F"/>
          </linearGradient>
        </defs>
        <!-- Antenna shaft + glowing Nordic-teal orb -->
        <line x1="40" y1="17" x2="40" y2="8" stroke="#53636F" stroke-width="3.2" stroke-linecap="round"/>
        <circle class="rb-antenna-orb" cx="40" cy="6" r="4.2" fill="#0D8A6A" stroke="#171D23" stroke-width="1.5"/>
        <!-- Metallic dome head -->
        <path d="M18 36C18 22 27.5 15 40 15C52.5 15 62 22 62 36V61C62 65.5 58.5 69 54 69H26C21.5 69 18 65.5 18 61V36Z" fill="url(#rbMetal)" stroke="#171D23" stroke-width="2.4"/>
        <!-- Subtle metallic highlight -->
        <path d="M24 26C27 21 33 18.5 39 18.5" stroke="#F4F8FA" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
        <!-- Side ear bolts -->
        <rect x="12" y="39" width="6" height="12" rx="2.5" fill="#7D8E9B" stroke="#171D23" stroke-width="2"/>
        <rect x="62" y="39" width="6" height="12" rx="2.5" fill="#7D8E9B" stroke="#171D23" stroke-width="2"/>
        <!-- Recessed dark Futurama-style visor -->
        <rect x="21" y="31" width="38" height="16" rx="8" fill="#171D23" stroke="#334155" stroke-width="1.5"/>
        <!-- Expressive retro square-pupil eyes -->
        <g class="rb-eyes">
          <circle cx="31.5" cy="39" r="5.6" fill="#FEF3C7"/>
          <circle cx="48.5" cy="39" r="5.6" fill="#FEF3C7"/>
          <rect x="30" y="37.2" width="3.4" height="3.4" rx="0.6" fill="#171D23"/>
          <rect x="47" y="37.2" width="3.4" height="3.4" rx="0.6" fill="#171D23"/>
        </g>
        <!-- Classic retro metallic mouth grille -->
        <rect x="24" y="52.5" width="32" height="10.5" rx="3.5" fill="#F1F5F9" stroke="#171D23" stroke-width="2"/>
        <line x1="24" y1="57.8" x2="56" y2="57.8" stroke="#171D23" stroke-width="1.5"/>
        <line x1="32" y1="52.5" x2="32" y2="63" stroke="#171D23" stroke-width="1.5"/>
        <line x1="40" y1="52.5" x2="40" y2="63" stroke="#171D23" stroke-width="1.5"/>
        <line x1="48" y1="52.5" x2="48" y2="63" stroke="#171D23" stroke-width="1.5"/>
        <!-- Shoulders / chest collar -->
        <path d="M23 69H57L62 83H18L23 69Z" fill="url(#rbMetalDark)" stroke="#171D23" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="40" cy="76.5" r="2.8" fill="#0D8A6A"/>
      </svg>
    `;
  }

  // Localized UI copy for English, Spanish, German, and French
  const UI = {
    en: {
      fabLabel: "Ask RosiBot",
      subtitle: "Interactive Pipeline Guide",
      placeholder: "Ask me about Kafka, DeepSeek, dbt, GDPR, Databricks...",
      send: "Send",
      resetTitle: "Reset conversation",
      welcome:
        "Beep-boop! I'm **RosiBot**, Rositsa's shiny retro-metal guide to the *Nordic Nest Home* AI pipeline. Ask me anything about the architecture or tap a quick question below!",
      fallback:
        "My shiny metal circuits specialize in Rositsa's **Nordic Nest Home** data pipeline! Try asking me about **DeepSeek & Inceptron**, **Kafka**, **PostgreSQL**, **GDPR & confidence routing**, **dbt**, **Databricks**, **Docker**, or the **real 450-email results**.",
      chips: [
        { q: "What is this project about?", label: "Project overview" },
        { q: "What is DeepSeek & Inceptron?", label: "DeepSeek & Inceptron" },
        { q: "How does Apache Kafka work here?", label: "Apache Kafka" },
        { q: "How do confidence tiers and GDPR work?", label: "Confidence & GDPR" },
        { q: "What does dbt do in Databricks?", label: "dbt & Medallion" },
        { q: "What were the real 450-email results?", label: "Real 450 results" },
      ],
    },
    es: {
      fabLabel: "Pregunta a RosiBot",
      subtitle: "Guía interactiva del proyecto",
      placeholder: "Pregúntame por Kafka, DeepSeek, dbt, GDPR, Databricks...",
      send: "Enviar",
      resetTitle: "Reiniciar conversación",
      welcome:
        "¡Bip-bup! Soy **RosiBot**, el robot guía del proyecto *Nordic Nest Home* de Rositsa. Pregúntame cualquier duda sobre la arquitectura o pulsa una pregunta rápida abajo.",
      fallback:
        "¡Mis circuitos metálicos solo dominan el pipeline de **Nordic Nest Home** de Rositsa! Pregúntame por **DeepSeek e Inceptron**, **Kafka**, **PostgreSQL**, **reglas de confianza y GDPR**, **dbt**, **Databricks**, **Docker** o los **resultados reales de los 450 emails**.",
      chips: [
        { q: "¿De qué va este proyecto?", label: "Resumen del proyecto" },
        { q: "¿Qué es DeepSeek e Inceptron?", label: "DeepSeek e Inceptron" },
        { q: "¿Para qué sirve Apache Kafka?", label: "Apache Kafka" },
        { q: "¿Cómo funcionan los umbrales y el GDPR?", label: "Confianza y GDPR" },
        { q: "¿Qué hace dbt en Databricks?", label: "dbt y Medallion" },
        { q: "¿Cuáles fueron los resultados reales?", label: "Resultados reales" },
      ],
    },
    de: {
      fabLabel: "Frag RosiBot",
      subtitle: "Interaktiver Pipeline-Guide",
      placeholder: "Frag mich zu Kafka, DeepSeek, dbt, DSGVO, Databricks...",
      send: "Senden",
      resetTitle: "Chat zurücksetzen",
      welcome:
        "Piep-piep! Ich bin **RosiBot**, Rositsas glänzender Retro-Roboter für die *Nordic Nest Home* KI-Pipeline. Stell mir jede Frage zur Architektur oder klicke unten auf ein Thema!",
      fallback:
        "Meine metallischen Schaltkreise sind auf Rositsas **Nordic Nest Home** Datenpipeline spezialisiert! Frag mich gern zu **DeepSeek & Inceptron**, **Kafka**, **PostgreSQL**, **Konfidenz & DSGVO**, **dbt**, **Databricks**, **Docker** oder den **echten 450-E-Mail-Ergebnissen**.",
      chips: [
        { q: "Worum geht es in diesem Projekt?", label: "Projektübersicht" },
        { q: "Was ist DeepSeek & Inceptron?", label: "DeepSeek & Inceptron" },
        { q: "Wie funktioniert Apache Kafka hier?", label: "Apache Kafka" },
        { q: "Wie funktionieren Konfidenz & DSGVO?", label: "Konfidenz & DSGVO" },
        { q: "Was macht dbt in Databricks?", label: "dbt & Medallion" },
        { q: "Was waren die echten Ergebnisse?", label: "Echte 450 Ergebnisse" },
      ],
    },
    fr: {
      fabLabel: "Demander à RosiBot",
      subtitle: "Guide interactif du projet",
      placeholder: "Posez une question sur Kafka, DeepSeek, dbt, RGPD...",
      send: "Envoyer",
      resetTitle: "Réinitialiser la conversation",
      welcome:
        "Bip-boup ! Je suis **RosiBot**, le robot rétro-métallique qui présente le pipeline IA *Nordic Nest Home* de Rositsa. Posez-moi vos questions sur l'architecture ou cliquez sur un raccourci ci-dessous !",
      fallback:
        "Mes circuits métalliques sont spécialisés dans le pipeline **Nordic Nest Home** de Rositsa ! Demandez-moi des détails sur **DeepSeek & Inceptron**, **Kafka**, **PostgreSQL**, **les seuils de confiance et le RGPD**, **dbt**, **Databricks**, **Docker** ou les **résultats réels sur 450 emails**.",
      chips: [
        { q: "Quel est l'objectif de ce projet ?", label: "Vue d'ensemble" },
        { q: "Qu'est-ce que DeepSeek et Inceptron ?", label: "DeepSeek & Inceptron" },
        { q: "Comment fonctionne Apache Kafka ici ?", label: "Apache Kafka" },
        { q: "Comment marchent la confiance et le RGPD ?", label: "Confiance & RGPD" },
        { q: "Que fait dbt dans Databricks ?", label: "dbt & Médaillon" },
        { q: "Quels sont les résultats réels ?", label: "Résultats 450 emails" },
      ],
    },
  };

  /**
   * Multilingual Knowledge Base — each entry has language-agnostic weighted keywords
   * and tailored clear answers in EN, ES, DE, and FR referencing live Databricks metrics.
   */
  const KB = [
    {
      id: "greeting_easter_egg",
      keywords: [
        "hello", "hi", "hey", "hola", "buenas", "hallo", "bonjour", "salut",
        "bender", "futurama", "rosibot", "who are you", "quien eres", "wer bist du", "qui es tu",
      ],
      answers: {
        en: "Hey human! I'm **RosiBot** — 40% brushed steel, 60% event-driven Lakehouse enthusiasm (and 0% Futurama mischief, I promise!). I'm here to explain every component of **Rositsa Racheva Kaloyanova's** real-time AI support pipeline. Ask me about Kafka, DeepSeek, dbt, GDPR guardrails, or Databricks!",
        es: "¡Hola humano! Soy **RosiBot** — 40% acero cepillado, 60% pasión por los Lakehouse en tiempo real (¡y 0% travesuras de Futurama, prometido!). Estoy aquí para explicarte cada pieza del proyecto de **Rositsa Racheva Kaloyanova**. Pregúntame por Kafka, DeepSeek, dbt, GDPR o Databricks.",
        de: "Hallo Mensch! Ich bin **RosiBot** — 40 % gebürsteter Stahl, 60 % Begeisterung für Echtzeit-Lakehouses (und 0 % Futurama-Unfug, versprochen!). Ich erkläre dir gern jedes Bauteil von **Rositsa Racheva Kaloyanovas** KI-Pipeline: Kafka, DeepSeek, dbt, DSGVO oder Databricks!",
        fr: "Salut humain ! Je suis **RosiBot** — 40 % acier brossé, 60 % passion pour le Lakehouse temps réel (et 0 % bêtises façon Futurama, promis !). Je suis là pour expliquer chaque brique du projet de **Rositsa Racheva Kaloyanova** : Kafka, DeepSeek, dbt, RGPD ou Databricks !",
      },
    },
    {
      id: "author",
      keywords: [
        "rositsa", "author", "creator", "who built", "who made", "portfolio", "linkedin", "cv", "resume",
        "quien hizo", "autora", "creadora", "wer hat", "qui a cree", "qui a fait",
      ],
      answers: {
        en: "This project was designed and built by **Rositsa Racheva Kaloyanova** as a hands-on Data & AI Engineering portfolio project. It demonstrates end-to-end architecture across **Docker, PostgreSQL, Apache Kafka (KRaft), DeepSeek V4 Flash, dbt-databricks, Unity Catalog, and Databricks AI/BI Dashboards** — all reproducible with `make replay` and zero secrets committed to Git.",
        es: "Este proyecto fue diseñado y construido por **Rositsa Racheva Kaloyanova** como proyecto práctico de portfolio de Data & AI Engineering. Demuestra una arquitectura completa con **Docker, PostgreSQL, Apache Kafka (KRaft), DeepSeek V4 Flash, dbt-databricks, Unity Catalog y Databricks AI/BI Dashboards**, reproducible con `make replay` y sin ningún secreto en Git.",
        de: "Dieses Projekt wurde von **Rositsa Racheva Kaloyanova** als praxisnahes Data- & AI-Engineering-Portfolio entwickelt. Es zeigt eine End-to-End-Architektur mit **Docker, PostgreSQL, Apache Kafka (KRaft), DeepSeek V4 Flash, dbt-databricks, Unity Catalog und Databricks AI/BI Dashboards** — reproduzierbar per `make replay` und ohne Secrets in Git.",
        fr: "Ce projet a été conçu et réalisé par **Rositsa Racheva Kaloyanova** comme projet de portfolio en Data & AI Engineering. Il démontre une architecture complète combinant **Docker, PostgreSQL, Apache Kafka (KRaft), DeepSeek V4 Flash, dbt-databricks, Unity Catalog et Databricks AI/BI Dashboards**, reproductible avec `make replay` et sans aucun secret dans Git.",
      },
    },
    {
      id: "overview",
      keywords: [
        "overview", "about", "what is this", "nordic nest", "purpose", "goal", "explain the project",
        "de que va", "resumen", "explica", "objetivo", "proposito",
        "worum geht", "ubersicht", "ziel", "erklare",
        "objectif", "vue d ensemble", "resume", "explique", "a quoi sert",
      ],
      answers: {
        en: "**Nordic Nest Home** is a fictional Zara Home-style Scandinavian e-commerce brand. The project simulates an end-to-end **real-time AI customer support pipeline**:\n1. **DeepSeek V4 Flash** generates 50 products, 800 European customers, 1,500 orders, and 450 multilingual emails.\n2. A Python simulator streams 1–10 emails every 5 seconds into **Apache Kafka**.\n3. An async AI worker enriches each email via **PostgreSQL**, classifies it with DeepSeek V4 Flash, applies a **3-tier confidence + GDPR guardrail**, and streams micro-batches to **Databricks**.\n4. **dbt** builds live Silver/Gold views feeding a real-time **Databricks AI/BI Dashboard**.",
        es: "**Nordic Nest Home** es una marca ficticia de decoración escandinava (estilo Zara Home). El proyecto simula un **sistema completo de automatización de atención al cliente con IA en tiempo real**:\n1. **DeepSeek V4 Flash** genera 50 productos, 800 clientes europeos, 1.500 pedidos y 450 emails multilingües.\n2. Un simulador en Python envía de 1 a 10 emails cada 5 segundos a **Apache Kafka**.\n3. Un worker asíncrono consulta **PostgreSQL**, analiza cada email con DeepSeek V4 Flash, aplica **3 niveles de confianza + guardrail GDPR** y envía micro-lotes a **Databricks**.\n4. **dbt** crea vistas en vivo Silver/Gold para un **Databricks AI/BI Dashboard**.",
        de: "**Nordic Nest Home** ist eine fiktive skandinavische Wohnmarke (ähnlich wie Zara Home). Das Projekt simuliert eine **Echtzeit-KI-Pipeline für den Kundensupport**:\n1. **DeepSeek V4 Flash** erzeugt 50 Produkte, 800 europäische Kunden, 1.500 Bestellungen und 450 mehrsprachige E-Mails.\n2. Ein Python-Simulator sendet alle 5 Sekunden 1–10 E-Mails an **Apache Kafka**.\n3. Ein asynchroner KI-Worker prüft **PostgreSQL**, klassifiziert mit DeepSeek V4 Flash, wendet **3 Konfidenzstufen + DSGVO-Guardrail** an und streamt Mikro-Batches an **Databricks**.\n4. **dbt** erstellt Live-Silver/Gold-Views für ein **Databricks AI/BI Dashboard**.",
        fr: "**Nordic Nest Home** est une marque scandinave fictive de décoration (style Zara Home). Le projet simule un **pipeline IA temps réel de support client** :\n1. **DeepSeek V4 Flash** génère 50 produits, 800 clients européens, 1 500 commandes et 450 emails multilingues.\n2. Un simulateur Python envoie 1 à 10 emails toutes les 5 secondes vers **Apache Kafka**.\n3. Un worker IA asynchrone interroge **PostgreSQL**, classe chaque email avec DeepSeek V4 Flash, applique **3 niveaux de confiance + garde-fou RGPD**, puis envoie des micro-lots vers **Databricks**.\n4. **dbt** crée des vues temps réel Silver/Gold pour un **Databricks AI/BI Dashboard**.",
      },
    },
    {
      id: "deepseek_inceptron",
      keywords: [
        "deepseek", "inceptron", "llm", "model", "modelo", "modell", "modele", "ai", "ia", "ki",
        "flash", "openai", "prompt", "api", "token", "cost", "coste", "kosten", "cout",
      ],
      answers: {
        en: "**DeepSeek V4 Flash** (`deepseek-ai/DeepSeek-V4.1-Flash-1017`) is a fast, low-cost open-weight Large Language Model (similar to ChatGPT or Gemini, but optimized for speed and structured JSON). **Inceptron** is the European cloud API hosting it on EU servers with an OpenAI-compatible interface.\n\nWe use it in two places:\n• **Offline:** generating the realistic synthetic products, customers, orders, and 450 multilingual emails.\n• **Real-time:** triaging every incoming Kafka email with CRM context (`${M.catAcc}%` category accuracy across all ${M.total} emails for just **$${M.cost} total**!).",
        es: "**DeepSeek V4 Flash** (`deepseek-ai/DeepSeek-V4.1-Flash-1017`) es un modelo de lenguaje (LLM) abierto, muy rápido y económico (del estilo de ChatGPT o Gemini, pero optimizado para velocidad y JSON estructurado). **Inceptron** es el proveedor europeo que lo aloja en servidores de la UE con una API compatible con OpenAI.\n\nLo usamos en dos fases:\n• **Offline:** para generar los 50 productos, 800 clientes, 1.500 pedidos y 450 emails multilingües.\n• **Tiempo real:** para analizar cada email que llega de Kafka junto al CRM (`${M.catAcc}%` de precisión en los ${M.total} emails por solo **$${M.cost} en total**).",
        de: "**DeepSeek V4 Flash** (`deepseek-ai/DeepSeek-V4.1-Flash-1017`) ist ein schnelles, kostengünstiges Open-Weight-Sprachmodell (ähnlich wie ChatGPT oder Gemini, aber auf Geschwindigkeit und strukturiertes JSON optimiert). **Inceptron** ist der europäische Cloud-API-Anbieter, der es auf EU-Servern OpenAI-kompatibel hostet.\n\nWir nutzen es zweifach:\n• **Offline:** Generierung der 50 Produkte, 800 Kunden, 1.500 Bestellungen und 450 mehrsprachigen E-Mails.\n• **Echtzeit:** Triage jeder eingehenden Kafka-E-Mail mit CRM-Kontext (`${M.catAcc}%` Genauigkeit bei allen ${M.total} E-Mails für nur **$${M.cost} gesamt**!).",
        fr: "**DeepSeek V4 Flash** (`deepseek-ai/DeepSeek-V4.1-Flash-1017`) est un grand modèle de langage (LLM) open-weight rapide et économique (comme ChatGPT ou Gemini, optimisé pour le JSON structuré). **Inceptron** est l'hébergeur européen qui le sert sur des serveurs UE via une API compatible OpenAI.\n\nNous l'utilisons à deux moments :\n• **Hors ligne :** génération des 50 produits, 800 clients, 1 500 commandes et 450 emails multilingues.\n• **Temps réel :** triage de chaque email Kafka enrichi par le CRM (`${M.catAcc}%` de précision sur les ${M.total} emails pour seulement **$${M.cost} au total** !).",
      },
    },
    {
      id: "kafka",
      keywords: [
        "kafka", "kraft", "topic", "stream", "streaming", "queue", "cola", "broker", "dlq", "dead letter",
        "simulator", "simulador", "simulateur", "producer", "consumer", "partition",
      ],
      answers: {
        en: "**Apache Kafka (KRaft mode — no Zookeeper)** acts as our real-time event streaming backbone inside Docker:\n• The **Email Simulator** publishes bursts of **1–10 emails every 5 seconds** to topic `nordic_nest.support.emails.raw` (3 partitions) — strictly excluding ground-truth labels.\n• The **AI Triage Worker** consumes messages concurrently (5 async workers) so bursts don't create lag.\n• Any unrecoverable error routes to the **Dead Letter Queue** (`nordic_nest.support.emails.dlq`) — our full 450-email run completed with **0 DLQ failures**!\n• **Kafka UI** runs locally on port `8085` for live topic/offset visibility.",
        es: "**Apache Kafka (modo KRaft, sin Zookeeper)** actúa como el bus de eventos en tiempo real dentro de Docker:\n• El **Simulador de Emails** publica bloques de **1 a 10 emails cada 5 segundos** al topic `nordic_nest.support.emails.raw` (3 particiones), sin enviar nunca etiquetas de *ground truth*.\n• El **AI Triage Worker** los consume en paralelo (5 tareas asíncronas) para absorber picos sin acumular lag.\n• Si algún mensaje fallara, pasa a una **Dead Letter Queue** (`nordic_nest.support.emails.dlq`) — ¡en nuestra corrida de 450 emails hubo **0 fallos en DLQ**!\n• Además incluye **Kafka UI** en el puerto `8085`.",
        de: "**Apache Kafka (KRaft-Modus — ohne Zookeeper)** ist das Echtzeit-Event-Backbone in Docker:\n• Der **E-Mail-Simulator** sendet alle 5 Sekunden **1–10 E-Mails** an das Topic `nordic_nest.support.emails.raw` (3 Partitionen) — ohne Ground-Truth-Labels.\n• Der **AI Triage Worker** verarbeitet Nachrichten parallel (5 asynchrone Worker), damit Lastspitzen keinen Rückstau erzeugen.\n• Fehlerhafte Nachrichten landen in der **Dead Letter Queue** (`nordic_nest.support.emails.dlq`) — bei allen 450 E-Mails gab es **0 DLQ-Fehler**!\n• **Kafka UI** läuft lokal auf Port `8085`.",
        fr: "**Apache Kafka (mode KRaft, sans Zookeeper)** est la colonne vertébrale temps réel dans Docker :\n• Le **Simulateur d'Emails** publie des rafales de **1 à 10 emails toutes les 5 secondes** sur `nordic_nest.support.emails.raw` (3 partitions), sans jamais inclure les labels de vérité terrain.\n• Le **Worker IA** consomme en parallèle (5 tâches asynchrones) pour éviter tout retard.\n• Toute erreur irrécupérable part vers une **Dead Letter Queue** (`nordic_nest.support.emails.dlq`) — **0 erreur DLQ** sur nos 450 emails !\n• **Kafka UI** est accessible sur le port `8085`.",
      },
    },
    {
      id: "gdpr_confidence",
      keywords: [
        "gdpr", "rgpd", "dsgvo", "guardrail", "confidence", "confianza", "konfidenz", "confiance",
        "85", "95", "threshold", "umbral", "schwelle", "seuil", "routing", "manual", "audit", "dpo", "privacy", "compliance",
      ],
      answers: {
        en: "Every AI decision passes through a **deterministic 3-tier routing & GDPR compliance engine** before any action runs:\n• **Tier 0 — GDPR Guardrail (Mandatory):** Any `GDPR_REQUEST` (Article 15 export / Article 17 erasure) is **ALWAYS** routed to `MANUAL_REVIEW` (`GDPR_DPO`), even if AI confidence is 98%! All **${M.gdpr}/${M.gdpr}** GDPR requests were safely intercepted.\n• **Tier 1 (`>= 95%`):** `AUTO_EXECUTED` autonomously (${M.fullAuto} emails).\n• **Tier 2 (`85% – 94%`):** `AUTO_WITH_AUDIT` — automated with QA spot-check flag (${M.audit} emails).\n• **Tier 3 (`< 85%`):** `MANUAL_REVIEW` — escalated to Tier 2, VIP, or B2B teams (${M.manual} total manual).\nPlus, a custom **dbt compliance test** (`assert_gdpr_never_auto_executed.sql`) verifies 0 violations!",
        es: "Cada decisión de la IA pasa por una **política determinista de 3 niveles + guardrail GDPR** antes de ejecutar nada:\n• **Nivel 0 — Guardrail GDPR (obligatorio):** Cualquier `GDPR_REQUEST` (borrado Art. 17 o acceso Art. 15) va **SIEMPRE** a `MANUAL_REVIEW` (`GDPR_DPO`), ¡incluso con 98% de confianza! Se interceptaron **${M.gdpr}/${M.gdpr}**.\n• **Nivel 1 (`>= 95%`):** `AUTO_EXECUTED` automático total (${M.fullAuto} emails).\n• **Nivel 2 (`85% – 94%`):** `AUTO_WITH_AUDIT` — automático con revisión QA posterior (${M.audit} emails).\n• **Nivel 3 (`< 85%`):** `MANUAL_REVIEW` — escalado a equipos humanos (${M.manual} manuales en total).\nAdemás, un **test singular de dbt** (`assert_gdpr_never_auto_executed.sql`) verifica automáticamente 0 incumplimientos.",
        de: "Jede KI-Entscheidung durchläuft eine **deterministische 3-Stufen-Routing- & DSGVO-Policy**:\n• **Stufe 0 — DSGVO-Guardrail (Pflicht):** Jede `GDPR_REQUEST` (Löschung Art. 17 / Auskunft Art. 15) geht **IMMER** an `MANUAL_REVIEW` (`GDPR_DPO`), selbst bei 98 % Konfidenz! Alle **${M.gdpr}/${M.gdpr}** Anfragen wurden sicher abgefangen.\n• **Stufe 1 (`>= 95 %`):** `AUTO_EXECUTED` vollautomatisch (${M.fullAuto} E-Mails).\n• **Stufe 2 (`85–94 %`):** `AUTO_WITH_AUDIT` — automatisch mit QA-Prüfung (${M.audit} E-Mails).\n• **Stufe 3 (`< 85 %`):** `MANUAL_REVIEW` — Eskalation an Spezialistenteams (${M.manual} manuell gesamt).\nEin eigener **dbt-Test** (`assert_gdpr_never_auto_executed.sql`) beweist 0 Verstöße!",
        fr: "Chaque décision IA passe par un **moteur déterministe à 3 niveaux + garde-fou RGPD** :\n• **Niveau 0 — Garde-fou RGPD (obligatoire) :** Toute `GDPR_REQUEST` (effacement Art. 17 / accès Art. 15) part **TOUJOURS** en `MANUAL_REVIEW` (`GDPR_DPO`), même à 98 % de confiance ! **${M.gdpr}/${M.gdpr}** interceptées.\n• **Niveau 1 (`>= 95 %`) :** `AUTO_EXECUTED` en autonomie complète (${M.fullAuto} emails).\n• **Niveau 2 (`85–94 %`) :** `AUTO_WITH_AUDIT` — automatisé avec contrôle QA (${M.audit} emails).\n• **Niveau 3 (`< 85 %`) :** `MANUAL_REVIEW` — escaladé aux équipes humaines (${M.manual} au total).\nUn **test dbt dédié** (`assert_gdpr_never_auto_executed.sql`) vérifie 0 violation !",
      },
    },
    {
      id: "dbt_databricks",
      keywords: [
        "dbt", "databricks", "medallion", "bronze", "silver", "gold", "delta", "unity catalog",
        "dashboard", "lakeview", "lakehouse", "sql", "view", "vista", "views", "test", "quality", "warehouse",
      ],
      answers: {
        en: "We bridge local Docker to **Databricks Unity Catalog** using a clean **Medallion Architecture**:\n• **Bronze (`nordic_nest_bronze`):** Raw Delta tables. The Kafka worker flushes micro-batches every ~3.5s via the Databricks SQL Statement Execution API (OAuth2), preventing small-file fragmentation.\n• **Silver (`nordic_nest_silver`):** **dbt** live SQL views deduplicate events (`ROW_NUMBER()`), join CRM & order data, calculate LLM token costs, and compare against held-out ground truth.\n• **Gold (`nordic_nest_gold`):** 6 live analytics views powering our 2-page **Databricks AI/BI Dashboard (Lakeview)** with **zero transformation lag**.\n• **Governance:** `dbt build` runs **13 models + 21 data tests = 34/34 PASS**!",
        es: "Conectamos Docker local con **Databricks Unity Catalog** usando una **Arquitectura Medallion**:\n• **Bronze (`nordic_nest_bronze`):** Tablas Delta crudas. El worker de Kafka envía micro-lotes cada ~3,5 s vía Databricks SQL Statement Execution API (OAuth2), evitando fragmentación de archivos.\n• **Silver (`nordic_nest_silver`):** Vistas SQL en vivo gestionadas por **dbt** que deduplican eventos (`ROW_NUMBER()`), cruzan CRM/pedidos, calculan costes de tokens y evalúan contra *ground truth*.\n• **Gold (`nordic_nest_gold`):** 6 vistas analíticas en vivo que alimentan el **Databricks AI/BI Dashboard (Lakeview)** sin retraso.\n• **Calidad:** `dbt build` ejecuta **13 modelos + 21 tests = 34/34 PASS**.",
        de: "Wir verbinden lokales Docker mit **Databricks Unity Catalog** über eine **Medallion-Architektur**:\n• **Bronze (`nordic_nest_bronze`):** Rohe Delta-Tabellen. Der Kafka-Worker schreibt alle ~3,5 s Mikro-Batches über die Databricks SQL Statement Execution API (OAuth2).\n• **Silver (`nordic_nest_silver`):** Live-SQL-Views von **dbt** deduplizieren (`ROW_NUMBER()`), verknüpfen CRM-/Bestelldaten, berechnen Token-Kosten und vergleichen mit der Ground Truth.\n• **Gold (`nordic_nest_gold`):** 6 Live-Views für das 2-seitige **Databricks AI/BI Dashboard (Lakeview)** ohne Verzögerung.\n• **Qualität:** `dbt build` besteht **13 Modelle + 21 Tests = 34/34 PASS**!",
        fr: "Nous relions Docker local à **Databricks Unity Catalog** via une **Architecture Médaillon** :\n• **Bronze (`nordic_nest_bronze`) :** Tables Delta brutes alimentées en micro-lots toutes les ~3,5 s via l'API Databricks SQL (OAuth2).\n• **Silver (`nordic_nest_silver`) :** Vues SQL temps réel gérées par **dbt** (déduplication `ROW_NUMBER()`, jointures CRM/commandes, coûts de tokens et évaluation sur vérité terrain).\n• **Gold (`nordic_nest_gold`) :** 6 vues analytiques en direct alimentant le **Databricks AI/BI Dashboard (Lakeview)** sans latence.\n• **Qualité :** `dbt build` valide **13 modèles + 21 tests = 34/34 PASS** !",
      },
    },
    {
      id: "postgres",
      keywords: [
        "postgres", "postgresql", "database", "base de datos", "datenbank", "bdd", "oltp", "crm", "orders", "pedidos",
      ],
      answers: {
        en: "**PostgreSQL 16** acts as the **OLTP operational database** (fast row-level lookups & writes), completely separate from **Databricks** (our OLAP analytics Lakehouse):\n• Holds the live `products` (50), `customers` (800, indexed by lowercase email), `orders` (1,500), and `order_items` (3,265) tables.\n• Every time an email arrives in Kafka, the worker queries PostgreSQL in milliseconds to verify whether the sender is an existing customer and fetch their order items.\n• Also stores the operational `email_triage_results`, `automated_actions`, and `manual_review_queue` tables.",
        es: "**PostgreSQL 16** actúa como la **base de datos operacional OLTP** (consultas rápidas por fila), separada de **Databricks** (nuestro Lakehouse analítico OLAP):\n• Guarda `products` (50), `customers` (800, indexado por email), `orders` (1.500) y `order_items` (3.265).\n• Cada vez que llega un email por Kafka, el worker consulta PostgreSQL en milisegundos para saber si el remitente es cliente existente y obtener sus pedidos.\n• También almacena las tablas operativas `email_triage_results`, `automated_actions` y `manual_review_queue`.",
        de: "**PostgreSQL 16** dient als **operationale OLTP-Datenbank** (schnelle Einzelabfragen), sauber getrennt von **Databricks** (unserem OLAP-Analytics-Lakehouse):\n• Speichert `products` (50), `customers` (800, nach E-Mail indiziert), `orders` (1.500) und `order_items` (3.265).\n• Bei jeder Kafka-E-Mail prüft der Worker in Millisekunden, ob der Absender Bestandskunde ist, und lädt die zugehörigen Bestellpositionen.\n• Speichert zudem `email_triage_results`, `automated_actions` und `manual_review_queue`.",
        fr: "**PostgreSQL 16** joue le rôle de **base opérationnelle OLTP** (recherches rapides par ligne), bien séparée de **Databricks** (notre Lakehouse analytique OLAP) :\n• Contient `products` (50), `customers` (800, indexé par email), `orders` (1 500) et `order_items` (3 265).\n• À chaque email Kafka, le worker interroge PostgreSQL en quelques millisecondes pour vérifier si l'expéditeur est client et récupérer ses commandes.\n• Stocke aussi `email_triage_results`, `automated_actions` et `manual_review_queue`.",
      },
    },
    {
      id: "results_metrics",
      keywords: [
        "result", "results", "metric", "metrics", "kpi", "accuracy", "precision", "stat", "number", "450", "roi", "hours",
        "resultado", "resultados", "metricas", "precision", "horas",
        "ergebnis", "ergebnisse", "kennzahlen", "genauigkeit",
        "resultat", "resultats", "metriques", "chiffres", "precision",
      ],
      answers: {
        en: "Here are the **verified live results** from the full **${M.total}/${M.total}** Databricks Gold run:\n• **AI Automation Rate:** `${M.autoPct}%` (`${M.fullAuto}` Full Auto + `${M.audit}` Auto w/ Audit)\n• **Manual Review Queue:** `${M.manual}` tickets (including **${M.gdpr}/${M.gdpr} GDPR guardrail overrides**)\n• **Category Accuracy (vs Ground Truth):** `${M.catAcc}%`\n• **CRM Customer Match Accuracy:** `${M.crmAcc}%` · **Language Accuracy:** `${M.langAcc}%`\n• **Mean Confidence:** `${M.conf}%` · **Avg Latency:** `${M.latSec}s`\n• **Unit Economics:** Total LLM spend of only **$${M.cost}**, unlocking **${M.hours} support agent hours**!",
        es: "Estos son los **resultados reales verificados** de la corrida completa **${M.total}/${M.total}** en Databricks Gold:\n• **Tasa de Automatización IA:** `${M.autoPct}%` (`${M.fullAuto}` Full Auto + `${M.audit}` Auto + Auditoría)\n• **Cola de Revisión Manual:** `${M.manual}` tickets (incluidos **${M.gdpr}/${M.gdpr} overrides del guardrail GDPR**)\n• **Precisión de Categoría (vs Ground Truth):** `${M.catAcc}%`\n• **Precisión Match CRM:** `${M.crmAcc}%` · **Detección de Idioma:** `${M.langAcc}%`\n• **Confianza Media:** `${M.conf}%` · **Latencia Media:** `${M.latSec}s`\n• **ROI:** Solo **$${M.cost}** de coste total de LLM, ahorrando **${M.hours} horas de agente**.",
        de: "Hier sind die **verifizierten Live-Ergebnisse** des kompletten **${M.total}/${M.total}**-Laufs in Databricks Gold:\n• **KI-Automatisierungsquote:** `${M.autoPct}%` (`${M.fullAuto}` Vollauto + `${M.audit}` Auto + QA)\n• **Manuelle Prüfliste:** `${M.manual}` Tickets (inkl. **${M.gdpr}/${M.gdpr} DSGVO-Guardrail-Overrides**)\n• **Kategorie-Genauigkeit (vs. Ground Truth):** `${M.catAcc}%`\n• **CRM-Matching:** `${M.crmAcc}%` · **Spracherkennung:** `${M.langAcc}%`\n• **Ø Konfidenz:** `${M.conf}%` · **Ø Latenz:** `${M.latSec}s`\n• **Wirtschaftlichkeit:** Nur **$${M.cost}** gesamte LLM-Kosten bei **${M.hours} eingesparten Agentenstunden**!",
        fr: "Voici les **résultats réels vérifiés** sur les **${M.total}/${M.total}** emails dans Databricks Gold :\n• **Taux d'Automatisation IA :** `${M.autoPct}%` (`${M.fullAuto}` Auto complet + `${M.audit}` Auto + Audit)\n• **File de Revue Manuelle :** `${M.manual}` tickets (dont **${M.gdpr}/${M.gdpr} interceptions RGPD**)\n• **Précision de Catégorie (vs Vérité Terrain) :** `${M.catAcc}%`\n• **Correspondance CRM :** `${M.crmAcc}%` · **Détection de Langue :** `${M.langAcc}%`\n• **Confiance Moyenne :** `${M.conf}%` · **Latence Moyenne :** `${M.latSec}s`\n• **ROI :** Seulement **$${M.cost}** de coût LLM total pour **${M.hours} heures d'agent économisées** !",
      },
    },
    {
      id: "docker_replay_security",
      keywords: [
        "docker", "compose", "container", "replay", "run", "install", "setup", "env", "secret", "oauth", "github", "security",
        "ejecutar", "correr", "seguridad", "repetir", "arrancar",
        "ausfuhren", "starten", "sicherheit", "wiederholen",
        "lancer", "executer", "securite", "rejouer", "demarrer",
      ],
      answers: {
        en: "The entire local stack runs in **Docker Compose** (PostgreSQL 16, Kafka KRaft, Kafka UI, Seeder, Email Simulator, AI Triage Worker, and `dbt-databricks`):\n• **Security:** Zero secrets in Git — `.env` is gitignored, `.env.example` provides placeholders, and Databricks uses **OAuth2** (M2M Service Principal or short-lived CLI token) instead of static PATs.\n• **Live Demo Replay:** Running `make replay` (`./scripts/replay_simulation.sh`) resets Kafka topics, PostgreSQL triage tables, and Databricks live Bronze tables — replaying all 450 emails from zero without regenerating the synthetic dataset!",
        es: "Todo el stack local corre en **Docker Compose** (PostgreSQL 16, Kafka KRaft, Kafka UI, Seeder, Email Simulator, AI Triage Worker y `dbt-databricks`):\n• **Seguridad:** Cero secretos en Git — `.env` está en `.gitignore`, `.env.example` trae placeholders y Databricks usa **OAuth2** en lugar de PATs estáticos.\n• **Replay en 1 comando:** `make replay` (`./scripts/replay_simulation.sh`) vacía Kafka, PostgreSQL (resultados IA) y las tablas live Bronze de Databricks para relanzar los 450 emails desde cero sin regenerar el dataset.",
        de: "Der gesamte lokale Stack läuft in **Docker Compose** (PostgreSQL 16, Kafka KRaft, Kafka UI, Seeder, Simulator, AI Worker und `dbt-databricks`):\n• **Sicherheit:** Null Secrets in Git — `.env` ist in `.gitignore`, `.env.example` liefert Platzhalter und Databricks nutzt **OAuth2** statt statischer PATs.\n• **1-Befehl-Replay:** `make replay` (`./scripts/replay_simulation.sh`) leert Kafka, PostgreSQL-Ergebnisse und Databricks-Bronze-Tabellen, um alle 450 E-Mails ab 0 neu abzuspielen!",
        fr: "Toute la stack locale tourne sous **Docker Compose** (PostgreSQL 16, Kafka KRaft, Kafka UI, Seeder, Simulateur, Worker IA et `dbt-databricks`) :\n• **Sécurité :** Zéro secret dans Git — `.env` est ignoré, `.env.example` sert de modèle et Databricks utilise **OAuth2** plutôt que des PATs statiques.\n• **Relecture en 1 commande :** `make replay` (`./scripts/replay_simulation.sh`) purge Kafka, PostgreSQL et les tables live Bronze de Databricks pour rejouer les 450 emails depuis zéro sans régénérer le dataset !",
      },
    },
    {
      id: "synthetic_data_languages",
      keywords: [
        "synthetic", "dataset", "data", "product", "customer", "language", "multilingual", "ground truth", "faker", "europe",
        "sintetico", "datos", "idioma", "idiomas", "multilingue", "productos", "clientes",
        "synthetisch", "daten", "sprache", "sprachen", "mehrsprachig", "produkte",
        "synthetique", "donnees", "langue", "langues", "multilingue", "produits",
      ],
      answers: {
        en: "All data is **100% synthetic** and generated via batched async DeepSeek V4 Flash API calls (`services/data_generator/generate_dataset.py`):\n• **50 products** across 8 Scandinavian homeware categories (with `is_fragile` flags for stoneware & glass).\n• **800 customers** across 8 European countries and **5 languages** (`EN`, `ES`, `FR`, `DE`, `SV`).\n• **1,500 multi-item orders** (`3,265` line items) spanning Jan 1 – Dec 10, 2026.\n• **450 chronological emails** including 66 unregistered prospects and held-out `expected_*` ground truth joined ONLY inside Databricks Silver to measure real AI accuracy (`${M.catAcc}%`).",
        es: "Todos los datos son **100% sintéticos**, generados en lotes asíncronos con DeepSeek V4 Flash (`services/data_generator/generate_dataset.py`):\n• **50 productos** de hogar escandinavo en 8 categorías (con marca `is_fragile` para cerámica y vidrio).\n• **800 clientes** en 8 países europeos y **5 idiomas** (`EN`, `ES`, `FR`, `DE`, `SV`).\n• **1.500 pedidos** (`3.265` líneas) entre el 1 de enero y el 10 de diciembre de 2026.\n• **450 emails cronológicos**, incluidos 66 remitentes no registrados y columnas *ground truth* guardadas aparte para medir la precisión real en Databricks (`${M.catAcc}%`).",
        de: "Alle Daten sind **100 % synthetisch**, asynchron generiert mit DeepSeek V4 Flash (`services/data_generator/generate_dataset.py`):\n• **50 Produkte** in 8 skandinavischen Wohnkategorien (inkl. `is_fragile` für Keramik & Glas).\n• **800 Kunden** in 8 europäischen Ländern und **5 Sprachen** (`EN`, `ES`, `FR`, `DE`, `SV`).\n• **1.500 Bestellungen** (`3.265` Positionen) vom 1. Jan. bis 10. Dez. 2026.\n• **450 chronologische E-Mails** inkl. 66 nicht registrierter Interessenten und getrennter Ground Truth zur Genauigkeitsmessung in Databricks (`${M.catAcc}%`).",
        fr: "Toutes les données sont **100 % synthétiques**, générées par lots asynchrones via DeepSeek V4 Flash (`services/data_generator/generate_dataset.py`) :\n• **50 produits** dans 8 catégories scandinaves (avec indicateur `is_fragile` pour la céramique et le verre).\n• **800 clients** dans 8 pays européens et **5 langues** (`EN`, `ES`, `FR`, `DE`, `SV`).\n• **1 500 commandes** (`3 265` lignes) du 1er janv. au 10 déc. 2026.\n• **450 emails chronologiques**, dont 66 prospects non inscrits et une vérité terrain isolée pour mesurer la vraie précision dans Databricks (`${M.catAcc}%`).",
      },
    },
  ];

  /** Strip accents & lowercase text for reliable multilingual matching. */
  function normalize(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /** Light heuristic to auto-switch language if the visitor types in ES, DE, FR, or EN. */
  function detectLanguage(rawText, fallbackLang) {
    const t = " " + normalize(rawText) + " ";
    const scores = { en: 0, es: 0, de: 0, fr: 0 };
    const hints = {
      es: [" que ", " como ", " para ", " proyecto ", " hola ", " funciona ", " resultados ", " datos ", " confianza ", " porque ", " donde ", " cual "],
      de: [" was ", " wie ", " ist ", " sind ", " projekt ", " hallo ", " funktioniert ", " ergebnisse ", " daten ", " dsgvo ", " konfidenz ", " worum ", " warum "],
      fr: [" que ", " comment ", " est ", " projet ", " bonjour ", " fonctionne ", " resultats ", " donnees ", " rgpd ", " confiance ", " quel ", " pourquoi ", " salut "],
      en: [" what ", " how ", " why ", " does ", " project ", " hello ", " results ", " confidence ", " explain ", " built ", " work "],
    };
    Object.keys(hints).forEach((lang) => {
      hints[lang].forEach((h) => {
        if (t.includes(h)) scores[lang] += 1;
      });
    });
    if (/[¿¡ñ]/.test(rawText.toLowerCase())) scores.es += 2;
    if (/[äöüß]/.test(rawText.toLowerCase())) scores.de += 2;
    if (/[çœ]|qu['’]|l['’]|d['’]/.test(rawText.toLowerCase())) scores.fr += 2;

    let best = fallbackLang;
    let bestScore = 0;
    Object.keys(scores).forEach((lang) => {
      if (scores[lang] > bestScore) {
        bestScore = scores[lang];
        best = lang;
      }
    });
    return best;
  }

  /** Score every KB entry against the visitor's question and return the best match. */
  function findAnswer(query, lang) {
    const norm = normalize(query);
    let bestEntry = null;
    let bestScore = 0;

    KB.forEach((entry) => {
      let score = 0;
      entry.keywords.forEach((kw) => {
        const nkw = normalize(kw);
        if (!nkw) return;
        if (norm === nkw) {
          score += 5;
        } else if (norm.includes(nkw)) {
          score += nkw.includes(" ") ? 4 : 2;
        }
      });
      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    });

    if (bestEntry && bestScore > 0) {
      return bestEntry.answers[lang] || bestEntry.answers.en;
    }
    return UI[lang].fallback;
  }

  /** Render lightweight safe Markdown (**bold**, *italic*, `code`, newlines) inside bubbles. */
  function formatMarkdown(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/`(.+?)`/g, "<code>$1</code>")
      .replace(/\n/g, "<br>");
  }

  /** Inject RosiBot CSS cleanly into document head. */
  function injectStyles() {
    const style = document.createElement("style");
    style.textContent = `
      /* RosiBot Floating Mascot & Drawer */
      .rb-launcher {
        position: fixed;
        right: 24px;
        bottom: 24px;
        z-index: 200;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 16px 8px 10px;
        border-radius: 999px;
        border: 1.5px solid #171D23;
        background: #FFFFFF;
        color: #171D23;
        box-shadow: 0 12px 32px rgba(23, 29, 35, 0.16), 0 2px 6px rgba(23, 29, 35, 0.08);
        cursor: pointer;
        font-family: var(--font-sans, sans-serif);
        transition: transform 0.18s ease, box-shadow 0.18s ease;
      }
      .rb-launcher:hover {
        transform: translateY(-3px);
        box-shadow: 0 16px 38px rgba(23, 29, 35, 0.22);
      }
      .rb-launcher-text {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        line-height: 1.15;
      }
      .rb-launcher-title {
        font-weight: 700;
        font-size: 0.88rem;
      }
      .rb-launcher-langs {
        font-family: var(--font-mono, monospace);
        font-size: 0.66rem;
        color: #0D8A6A;
        font-weight: 600;
      }
      .rb-eyes {
        transform-origin: 40px 39px;
        animation: rbBlink 5.5s infinite;
      }
      @keyframes rbBlink {
        0%, 94%, 100% { transform: scaleY(1); }
        97% { transform: scaleY(0.12); }
      }
      .rb-antenna-orb {
        animation: rbGlow 2.4s ease-in-out infinite;
      }
      @keyframes rbGlow {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.55; }
      }

      /* Chat Drawer */
      .rb-drawer {
        position: fixed;
        right: 24px;
        bottom: 94px;
        width: min(410px, calc(100vw - 32px));
        max-height: min(620px, calc(100vh - 120px));
        background: #FFFFFF;
        border: 1.5px solid #D2CBC0;
        border-radius: 20px;
        box-shadow: 0 24px 60px rgba(23, 29, 35, 0.22);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        z-index: 201;
        opacity: 0;
        transform: translateY(16px) scale(0.97);
        pointer-events: none;
        transition: opacity 0.2s ease, transform 0.22s cubic-bezier(.22,1,.36,1);
        font-family: var(--font-sans, sans-serif);
      }
      .rb-drawer.open {
        opacity: 1;
        transform: translateY(0) scale(1);
        pointer-events: auto;
      }
      .rb-head {
        background: #171D23;
        color: #F7F5F0;
        padding: 14px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .rb-head-left {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .rb-name {
        font-weight: 700;
        font-size: 0.98rem;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .rb-status-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #0D8A6A;
        display: inline-block;
      }
      .rb-sub {
        font-size: 0.72rem;
        color: #B4C0CB;
      }
      .rb-head-actions {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .rb-close {
        background: rgba(255,255,255,0.12);
        border: none;
        color: #fff;
        width: 30px;
        height: 30px;
        border-radius: 8px;
        font-size: 0.95rem;
        cursor: pointer;
        display: grid;
        place-items: center;
      }
      .rb-close:hover { background: rgba(255,255,255,0.22); }

      /* Language Bar */
      .rb-langbar {
        display: flex;
        gap: 6px;
        padding: 9px 14px;
        background: #F7F5F0;
        border-bottom: 1px solid #E5E0D6;
      }
      .rb-lang-btn {
        flex: 1;
        padding: 5px 8px;
        border-radius: 8px;
        border: 1px solid #D2CBC0;
        background: #FFFFFF;
        color: #52606D;
        font-family: var(--font-mono, monospace);
        font-size: 0.72rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.14s ease;
      }
      .rb-lang-btn.active {
        background: #0B6396;
        border-color: #0B6396;
        color: #FFFFFF;
      }

      /* Messages Area */
      .rb-messages {
        flex: 1;
        overflow-y: auto;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        background: #FCFBF8;
      }
      .rb-msg {
        max-width: 90%;
        padding: 10px 13px;
        border-radius: 14px;
        font-size: 0.84rem;
        line-height: 1.5;
        animation: rbMsgIn 0.2s ease;
      }
      @keyframes rbMsgIn {
        from { opacity: 0; transform: translateY(5px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .rb-msg.bot {
        align-self: flex-start;
        background: #FFFFFF;
        border: 1px solid #E5E0D6;
        color: #171D23;
        border-bottom-left-radius: 4px;
      }
      .rb-msg.bot code {
        font-family: var(--font-mono, monospace);
        font-size: 0.77rem;
        background: #EFECE4;
        padding: 1px 5px;
        border-radius: 4px;
      }
      .rb-msg.user {
        align-self: flex-end;
        background: #171D23;
        color: #FFFFFF;
        border-bottom-right-radius: 4px;
      }

      /* Quick Topic Chips */
      .rb-chips {
        padding: 8px 14px 10px;
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        background: #F7F5F0;
        border-top: 1px solid #E5E0D6;
      }
      .rb-chip {
        padding: 5px 10px;
        border-radius: 999px;
        border: 1px solid #D2CBC0;
        background: #FFFFFF;
        color: #171D23;
        font-family: inherit;
        font-size: 0.74rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.14s ease;
      }
      .rb-chip:hover {
        border-color: #0B6396;
        color: #0B6396;
        background: #E7F2F8;
      }

      /* Input Form */
      .rb-form {
        display: flex;
        gap: 8px;
        padding: 10px 12px;
        background: #FFFFFF;
        border-top: 1px solid #E5E0D6;
      }
      .rb-input {
        flex: 1;
        border: 1px solid #D2CBC0;
        border-radius: 10px;
        padding: 9px 12px;
        font-family: inherit;
        font-size: 0.84rem;
        outline: none;
      }
      .rb-input:focus { border-color: #0B6396; }
      .rb-send {
        padding: 9px 14px;
        border-radius: 10px;
        border: none;
        background: #0D8A6A;
        color: #FFFFFF;
        font-family: inherit;
        font-size: 0.82rem;
        font-weight: 700;
        cursor: pointer;
      }
      .rb-send:hover { background: #0A7358; }

      @media (max-width: 640px) {
        .rb-launcher { right: 14px; bottom: 14px; }
        .rb-drawer { right: 14px; bottom: 82px; }
      }
    `;
    document.head.appendChild(style);
  }

  /** Build DOM elements, attach listeners, and expose `window.openRosiBot()`. */
  function init() {
    injectStyles();

    let currentLang = "en";
    let isOpen = false;

    // Keep an isolated chat thread per language so switching EN/ES/DE/FR never mixes languages
    const historyByLang = {
      en: [{ role: "bot", text: UI.en.welcome }],
      es: [{ role: "bot", text: UI.es.welcome }],
      de: [{ role: "bot", text: UI.de.welcome }],
      fr: [{ role: "bot", text: UI.fr.welcome }],
    };

    // Floating launcher button
    const launcher = document.createElement("button");
    launcher.className = "rb-launcher";
    launcher.type = "button";
    launcher.setAttribute("aria-label", "Open RosiBot Q&A Assistant");
    launcher.innerHTML = `
      ${getRosiBotSvg(42)}
      <span class="rb-launcher-text">
        <span class="rb-launcher-title" id="rb-fab-label">${UI.en.fabLabel}</span>
        <span class="rb-launcher-langs">EN · ES · DE · FR</span>
      </span>
    `;

    // Chat drawer container
    const drawer = document.createElement("aside");
    drawer.className = "rb-drawer";
    drawer.setAttribute("aria-label", "RosiBot Interactive Assistant");
    drawer.innerHTML = `
      <div class="rb-head">
        <div class="rb-head-left">
          ${getRosiBotSvg(38)}
          <div>
            <div class="rb-name">RosiBot <span class="rb-status-dot"></span></div>
            <div class="rb-sub" id="rb-subtitle">${UI.en.subtitle}</div>
          </div>
        </div>
        <div class="rb-head-actions">
          <button class="rb-close" type="button" id="rb-reset" title="${UI.en.resetTitle}" aria-label="Reset conversation">↺</button>
          <button class="rb-close" type="button" id="rb-close" aria-label="Close RosiBot">✕</button>
        </div>
      </div>
      <div class="rb-langbar" id="rb-langbar">
        <button type="button" class="rb-lang-btn active" data-lang="en">🇬🇧 EN</button>
        <button type="button" class="rb-lang-btn" data-lang="es">🇪🇸 ES</button>
        <button type="button" class="rb-lang-btn" data-lang="de">🇩🇪 DE</button>
        <button type="button" class="rb-lang-btn" data-lang="fr">🇫🇷 FR</button>
      </div>
      <div class="rb-messages" id="rb-messages"></div>
      <div class="rb-chips" id="rb-chips"></div>
      <form class="rb-form" id="rb-form">
        <input class="rb-input" id="rb-input" type="text" autocomplete="off" placeholder="${UI.en.placeholder}" />
        <button class="rb-send" id="rb-send" type="submit">${UI.en.send}</button>
      </form>
    `;

    document.body.appendChild(launcher);
    document.body.appendChild(drawer);

    const msgBox = drawer.querySelector("#rb-messages");
    const chipsBox = drawer.querySelector("#rb-chips");
    const input = drawer.querySelector("#rb-input");
    const sendBtn = drawer.querySelector("#rb-send");
    const resetBtn = drawer.querySelector("#rb-reset");
    const subtitle = drawer.querySelector("#rb-subtitle");
    const fabLabel = launcher.querySelector("#rb-fab-label");

    /** Re-render the entire message pane strictly for the currently active language. */
    function renderMessages() {
      const items = historyByLang[currentLang] || [];
      msgBox.innerHTML = items
        .map((m) => `<div class="rb-msg ${m.role}">${formatMarkdown(m.text)}</div>`)
        .join("");
      msgBox.scrollTop = msgBox.scrollHeight;
    }

    function appendMessage(role, markdownText) {
      historyByLang[currentLang].push({ role, text: markdownText });
      const div = document.createElement("div");
      div.className = `rb-msg ${role}`;
      div.innerHTML = formatMarkdown(markdownText);
      msgBox.appendChild(div);
      msgBox.scrollTop = msgBox.scrollHeight;
    }

    function renderChips() {
      chipsBox.innerHTML = UI[currentLang].chips
        .map((c) => `<button type="button" class="rb-chip" data-q="${c.q.replace(/"/g, "&quot;")}">${c.label}</button>`)
        .join("");
      chipsBox.querySelectorAll(".rb-chip").forEach((btn) => {
        btn.addEventListener("click", () => handleQuestion(btn.dataset.q));
      });
    }

    /** Switch active language cleanly — updates all labels, chips, and displays only that language's thread. */
    function setLanguage(lang) {
      if (!UI[lang]) return;
      currentLang = lang;
      drawer.querySelectorAll(".rb-lang-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.lang === lang);
      });
      subtitle.textContent = UI[lang].subtitle;
      input.placeholder = UI[lang].placeholder;
      sendBtn.textContent = UI[lang].send;
      resetBtn.title = UI[lang].resetTitle;
      fabLabel.textContent = UI[lang].fabLabel;
      renderChips();
      renderMessages();
    }

    function handleQuestion(rawText) {
      const q = (rawText || "").trim();
      if (!q) return;
      // If visitor explicitly types in another supported language, switch to that language's clean thread first
      const detected = detectLanguage(q, currentLang);
      if (detected !== currentLang) {
        setLanguage(detected);
      }
      appendMessage("user", q);
      const reply = findAnswer(q, currentLang);
      setTimeout(() => appendMessage("bot", reply), 200);
    }

    function toggleDrawer(forceOpen) {
      isOpen = typeof forceOpen === "boolean" ? forceOpen : !isOpen;
      drawer.classList.toggle("open", isOpen);
      if (isOpen) {
        setTimeout(() => input.focus(), 180);
      }
    }

    launcher.addEventListener("click", () => toggleDrawer());
    drawer.querySelector("#rb-close").addEventListener("click", () => toggleDrawer(false));
    resetBtn.addEventListener("click", () => {
      historyByLang[currentLang] = [{ role: "bot", text: UI[currentLang].welcome }];
      renderMessages();
    });

    drawer.querySelectorAll(".rb-lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
    });

    drawer.querySelector("#rb-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = input.value;
      input.value = "";
      handleQuestion(q);
    });

    // Initialize default English thread (single clean greeting)
    setLanguage("en");

    // Expose global opener so buttons in the page hero can launch RosiBot directly
    window.openRosiBot = () => toggleDrawer(true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
