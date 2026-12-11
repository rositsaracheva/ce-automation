/**
 * RosiBot — Interactive Multilingual Project Guide (EN / ES / DE / FR)
 * Built for Rositsa Racheva Kaloyanova's Nordic Nest Home Portfolio Showcase.
 *
 * Designed for recruiters, hiring managers, and non-technical visitors:
 * explains every single concept, visual element, badge, chart, and code term
 * on the page in plain, concise, symbol-free language across 4 languages.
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

  // Pre-formatted real metrics pulled directly from the completed Databricks Gold run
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
   * Features a brushed-steel dome head, glowing teal antenna, dark oval visor
   * with blinking yellow eyes, and a classic riveted grid mouth.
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
        <line x1="40" y1="17" x2="40" y2="8" stroke="#53636F" stroke-width="3.2" stroke-linecap="round"/>
        <circle class="rb-antenna-orb" cx="40" cy="6" r="4.2" fill="#0D8A6A" stroke="#171D23" stroke-width="1.5"/>
        <path d="M18 36C18 22 27.5 15 40 15C52.5 15 62 22 62 36V61C62 65.5 58.5 69 54 69H26C21.5 69 18 65.5 18 61V36Z" fill="url(#rbMetal)" stroke="#171D23" stroke-width="2.4"/>
        <path d="M24 26C27 21 33 18.5 39 18.5" stroke="#F4F8FA" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
        <rect x="12" y="39" width="6" height="12" rx="2.5" fill="#7D8E9B" stroke="#171D23" stroke-width="2"/>
        <rect x="62" y="39" width="6" height="12" rx="2.5" fill="#7D8E9B" stroke="#171D23" stroke-width="2"/>
        <rect x="21" y="31" width="38" height="16" rx="8" fill="#171D23" stroke="#334155" stroke-width="1.5"/>
        <g class="rb-eyes">
          <circle cx="31.5" cy="39" r="5.6" fill="#FEF3C7"/>
          <circle cx="48.5" cy="39" r="5.6" fill="#FEF3C7"/>
          <rect x="30" y="37.2" width="3.4" height="3.4" rx="0.6" fill="#171D23"/>
          <rect x="47" y="37.2" width="3.4" height="3.4" rx="0.6" fill="#171D23"/>
        </g>
        <rect x="24" y="52.5" width="32" height="10.5" rx="3.5" fill="#F1F5F9" stroke="#171D23" stroke-width="2"/>
        <line x1="24" y1="57.8" x2="56" y2="57.8" stroke="#171D23" stroke-width="1.5"/>
        <line x1="32" y1="52.5" x2="32" y2="63" stroke="#171D23" stroke-width="1.5"/>
        <line x1="40" y1="52.5" x2="40" y2="63" stroke="#171D23" stroke-width="1.5"/>
        <line x1="48" y1="52.5" x2="48" y2="63" stroke="#171D23" stroke-width="1.5"/>
        <path d="M23 69H57L62 83H18L23 69Z" fill="url(#rbMetalDark)" stroke="#171D23" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="40" cy="76.5" r="2.8" fill="#0D8A6A"/>
      </svg>
    `;
  }

  // Localized interface strings for EN, ES, DE, FR
  const UI = {
    en: {
      fabLabel: "Ask RosiBot",
      subtitle: "Friendly Project Guide",
      placeholder: "Ask about any word, box, or tool on this page...",
      send: "Send",
      resetTitle: "Reset conversation",
      welcome:
        "Hi! I am **RosiBot**, your friendly guide to Rositsa's **Nordic Nest Home** project. Ask me about any term, box, chart, or tool you see on this page in plain English, or click a question below.",
      fallback:
        "I am not sure which part you mean yet, but I can explain any piece of this project in simple terms! Try asking about the Async AI Triage Worker, the red GDPR box, Calibrated Confidence Score, DeepSeek, Kafka, PostgreSQL, Databricks, dbt, Medallion layers, or Docker.",
      chips: [
        { q: "What is this project about?", label: "Project overview" },
        { q: "What is Async AI Triage Worker?", label: "AI Triage Worker" },
        { q: "What does the red GDPR compliance box mean?", label: "Red GDPR box" },
        { q: "What is Calibrated AI Confidence Score?", label: "Confidence score" },
        { q: "What is DeepSeek V4 Flash?", label: "DeepSeek V4" },
        { q: "What is Medallion and dbt?", label: "Medallion & dbt" },
      ],
    },
    es: {
      fabLabel: "Pregunta a RosiBot",
      subtitle: "Guía sencilla del proyecto",
      placeholder: "Pregunta por cualquier término, caja o gráfico...",
      send: "Enviar",
      resetTitle: "Reiniciar conversación",
      welcome:
        "Hola, soy **RosiBot**, tu guía para entender el proyecto **Nordic Nest Home** de Rositsa de forma sencilla. Pregúntame qué significa cualquier palabra, recuadro o herramienta que veas en esta página.",
      fallback:
        "No he identificado bien a qué parte te refieres, pero puedo explicarte cualquier concepto del proyecto de forma clara. Prueba preguntando por el Async AI Triage Worker, el recuadro rojo de GDPR, la puntuación de confianza, DeepSeek, Kafka, PostgreSQL, Databricks, dbt o Docker.",
      chips: [
        { q: "¿De qué va este proyecto?", label: "Resumen" },
        { q: "¿Qué es el Async AI Triage Worker?", label: "AI Triage Worker" },
        { q: "¿Qué significa el recuadro rojo de GDPR?", label: "Recuadro rojo GDPR" },
        { q: "¿Qué es Calibrated AI Confidence Score?", label: "Nivel de confianza" },
        { q: "¿Qué es DeepSeek V4 Flash?", label: "DeepSeek V4" },
        { q: "¿Qué son Medallion y dbt?", label: "Medallion y dbt" },
      ],
    },
    de: {
      fabLabel: "Frag RosiBot",
      subtitle: "Einfacher Projekt-Guide",
      placeholder: "Frag nach jedem Begriff, Kasten oder Tool...",
      send: "Senden",
      resetTitle: "Chat zurücksetzen",
      welcome:
        "Hallo! Ich bin **RosiBot**, dein freundlicher Guide für Rositsas Projekt **Nordic Nest Home**. Frag mich einfach, was ein Begriff, ein Kasten, ein Diagramm oder ein Tool auf dieser Seite bedeutet.",
      fallback:
        "Ich bin mir nicht sicher, welchen Teil du meinst, aber ich erkläre dir jedes Element ganz einfach! Frag zum Beispiel nach dem Async AI Triage Worker, dem roten DSGVO-Kasten, dem Konfidenzwert, DeepSeek, Kafka, PostgreSQL, Databricks, dbt oder Docker.",
      chips: [
        { q: "Worum geht es in diesem Projekt?", label: "Überblick" },
        { q: "Was ist der Async AI Triage Worker?", label: "AI Triage Worker" },
        { q: "Was bedeutet der rote DSGVO-Kasten?", label: "Roter DSGVO-Kasten" },
        { q: "Was ist der Calibrated AI Confidence Score?", label: "Konfidenzwert" },
        { q: "Was ist DeepSeek V4 Flash?", label: "DeepSeek V4" },
        { q: "Was sind Medallion und dbt?", label: "Medallion & dbt" },
      ],
    },
    fr: {
      fabLabel: "Demander à RosiBot",
      subtitle: "Guide simple du projet",
      placeholder: "Posez une question sur un mot, un encadré ou un outil...",
      send: "Envoyer",
      resetTitle: "Réinitialiser le chat",
      welcome:
        "Bonjour ! Je suis **RosiBot**, votre guide pour comprendre simplement le projet **Nordic Nest Home** de Rositsa. Demandez-moi ce que signifie n'importe quel terme, encadré ou outil de cette page.",
      fallback:
        "Je ne vois pas encore à quelle partie vous pensez, mais je peux tout expliquer simplement ! Essayez de demander ce qu'est l'Async AI Triage Worker, l'encadré rouge RGPD, le score de confiance, DeepSeek, Kafka, PostgreSQL, Databricks, dbt ou Docker.",
      chips: [
        { q: "De quoi parle ce projet ?", label: "Vue d'ensemble" },
        { q: "Qu'est-ce que l'Async AI Triage Worker ?", label: "AI Triage Worker" },
        { q: "Que signifie l'encadré rouge RGPD ?", label: "Encadré rouge RGPD" },
        { q: "Qu'est-ce que le Calibrated AI Confidence Score ?", label: "Score de confiance" },
        { q: "Qu'est-ce que DeepSeek V4 Flash ?", label: "DeepSeek V4" },
        { q: "Que sont Medallion et dbt ?", label: "Medallion & dbt" },
      ],
    },
  };

  /**
   * Comprehensive 25-topic plain-language knowledge base in EN, ES, DE, FR.
   * Each entry defines:
   *  - `phrases`: high-priority multi-word expressions (score +8)
   *  - `words`: exact whole-word matches (score +3, never matches inside unrelated words)
   *  - `answers`: concise, plain-language explanations with zero raw symbols
   */
  const KB = [
    {
      id: "non_technical_guide",
      phrases: [
        "not a programmer", "non technical", "explain simply", "simple terms", "for beginners",
        "no soy programador", "no entiendo nada", "explica sencillo", "para principiantes",
        "kein programmierer", "einfach erklaren", "fur anfanger",
        "pas programmeur", "explique simplement", "pour debutants",
      ],
      words: ["beginner", "beginners", "principiante", "anfanger", "debutant", "simply", "sencillo", "einfach", "simplement"],
      answers: {
        en: "No technical background needed! Think of this page as a smart post office for an online home decor shop called **Nordic Nest Home**. Every time a customer sends an email in English, Spanish, French, German, or Swedish, an automated assistant reads it, checks the store's customer list to see what they bought, writes a polite answer in the customer's own language, and decides if it is safe to send automatically. If the email is confusing, angry, or asks to delete personal data under European privacy law, the system stops and hands it to a human.",
        es: "No hace falta saber programación. Imagina esta página como una oficina de correos inteligente para una tienda online de decoración llamada **Nordic Nest Home**. Cada vez que un cliente escribe un email en inglés, español, francés, alemán o sueco, un asistente automático lo lee, mira en la lista de la tienda qué compró, redacta una respuesta amable en el idioma del cliente y decide si es seguro responder solo. Si el email es confuso o pide borrar datos personales por ley de privacidad, el sistema frena y se lo pasa a una persona.",
        de: "Du brauchst keinerlei Programmierkenntnisse! Stell dir diese Seite wie eine intelligente Poststelle für einen Online-Wohnshop namens **Nordic Nest Home** vor. Schreibt ein Kunde auf Englisch, Spanisch, Französisch, Deutsch oder Schwedisch, liest ein KI-Assistent die Nachricht, schaut in der Kundenliste nach der Bestellung, schreibt eine höfliche Antwort in derselben Sprache und prüft, ob man sie sicher automatisch senden darf. Bei unklaren Fällen oder Datenschutz-Anfragen stoppt das System und übergibt an einen Menschen.",
        fr: "Aucune connaissance en programmation n'est nécessaire ! Imaginez cette page comme un bureau de poste intelligent pour une boutique déco appelée **Nordic Nest Home**. À chaque email client en anglais, espagnol, français, allemand ou suédois, un assistant automatique le lit, vérifie la commande du client, rédige une réponse polie dans sa langue et décide si l'envoi automatique est sûr. Si le message est flou ou concerne la suppression de données personnelles, le système s'arrête et le confie à un humain.",
      },
    },
    {
      id: "triage_worker",
      phrases: [
        "async ai triage worker", "ai triage worker", "triage worker", "triage engine",
        "what is triage", "que es triage", "worker de ia", "ki worker", "worker ia",
      ],
      words: ["triage", "worker", "async", "asynchronous", "asincrono", "asynchron", "asynchrone", "concurrency"],
      answers: {
        en: "The **Async AI Triage Worker** is the smart Python program sitting at the center of this project. **Triage** means sorting incoming customer emails by topic and urgency, just like a hospital front desk. **Async** (asynchronous) means it processes up to 5 emails at the exact same time instead of waiting one by one, so busy bursts never slow it down. For each email, it checks the customer database, asks DeepSeek AI to classify and draft a reply, applies the safety rules, and saves the decision.",
        es: "El **Async AI Triage Worker** es el programa central en Python que procesa los emails. **Triage** significa clasificar y priorizar cada caso según su tema y urgencia, como en la recepción de un hospital. **Async** (asíncrono) significa que atiende hasta 5 emails a la vez sin hacer cola uno por uno. Con cada email consulta el CRM en PostgreSQL, pide a la IA que lo analice y redacte una respuesta, aplica las reglas de seguridad y guarda el resultado.",
        de: "Der **Async AI Triage Worker** ist das zentrale Python-Programm in diesem Projekt. **Triage** bedeutet, eingehende Kunden-E-Mails nach Thema und Dringlichkeit zu sortieren, wie bei einer Aufnahme. **Async** (asynchron) heißt, dass bis zu 5 E-Mails gleichzeitig bearbeitet werden, ohne aufeinander zu warten. Für jede E-Mail prüft er die Kundendatenbank, fragt die KI nach Kategorie und Antwortvorschlag, wendet die Sicherheitsregeln an und speichert das Ergebnis.",
        fr: "L'**Async AI Triage Worker** est le programme Python central du projet. **Triage** signifie classer et prioriser chaque email selon son sujet et son urgence, comme à l'accueil d'un hôpital. **Async** (asynchrone) veut dire qu'il traite jusqu'à 5 emails en même temps au lieu d'attendre un par un. Pour chaque message, il vérifie la base clients, demande à l'IA d'analyser et rédiger une réponse, applique les règles de sécurité et enregistre la décision.",
      },
    },
    {
      id: "gdpr_red_box",
      phrases: [
        "compliance guardrail override", "guardrail override", "red box", "recuadro rojo", "caja roja",
        "roter kasten", "rote box", "encadre rouge", "boite rouge", "gdpr request requires human dpo",
        "human dpo verification", "what is dpo", "que es dpo", "what is gdpr", "que es gdpr", "que es rgpd",
        "was ist dsgvo", "qu est ce que le rgpd", "compliance guardrail", "gdpr guardrail",
      ],
      words: ["gdpr", "rgpd", "dsgvo", "dpo", "guardrail", "override", "compliance", "erasure", "privacy"],
      answers: {
        en: "That red warning box (**Compliance Guardrail Override**) is a built-in legal safety net. **GDPR** is the European data privacy law that gives customers the right to ask a company to delete or export all their personal data. Even if the AI is 98% sure an email is a GDPR request, our system blocks automatic replies and forces it to a human **DPO** (Data Protection Officer). All **${M.gdpr} out of ${M.gdpr}** GDPR emails were safely intercepted this way.",
        es: "Ese recuadro rojo (**Compliance Guardrail Override**) es un freno de seguridad legal. El **GDPR** (o RGPD) es la ley europea de protección de datos que permite a un cliente pedir que borren o le envíen todos sus datos personales. Aunque la IA esté segura al 98%, el sistema bloquea cualquier respuesta automática y envía el caso obligatoriamente a un humano (**DPO**, Delegado de Protección de Datos). Así se protegieron los **${M.gdpr} de ${M.gdpr}** casos GDPR.",
        de: "Dieser rote Warnkasten (**Compliance Guardrail Override**) ist eine gesetzliche Sicherheitsbremse. Die **DSGVO** (englisch GDPR) ist das europäische Datenschutzgesetz, das Kunden erlaubt, ihre Daten löschen oder anfordern zu lassen. Selbst wenn die KI zu 98 Prozent sicher ist, blockiert unsere Sicherheitsregel jede automatische Aktion und leitet den Fall zwingend an einen menschlichen Datenschutzbeauftragten (**DPO**) weiter. Alle **${M.gdpr} von ${M.gdpr}** Fälle wurden so sicher abgefangen.",
        fr: "Cet encadré rouge (**Compliance Guardrail Override**) est un garde-fou légal. Le **RGPD** (GDPR en anglais) est la loi européenne qui permet aux clients de demander la suppression ou la copie de leurs données personnelles. Même si l'IA est sûre à 98 pour cent, le système bloque l'automatisation et transfère obligatoirement le dossier à un humain, le **DPO** (Délégué à la Protection des Données). Les **${M.gdpr} demandes RGPD sur ${M.gdpr}** ont été interceptées ainsi.",
      },
    },
    {
      id: "confidence_score",
      phrases: [
        "calibrated ai confidence score", "confidence score", "confidence meter", "confidence bar",
        "nivel de confianza", "puntuacion de confianza", "barra de confianza", "konfidenzwert",
        "konfidenz", "score de confiance", "85 and 95", "85 y 95", "threshold", "thresholds",
      ],
      words: ["calibrated", "confidence", "confianza", "konfidenz", "confiance", "umbral", "umbrales", "seuil", "seuils", "schwelle"],
      answers: {
        en: "The **Calibrated AI Confidence Score** is a rating from 0 to 100 showing how certain the AI is about its decision. **Calibrated** means the score is honest: simple tracking questions get high scores (95 to 100), while vague or angry emails get lower scores (below 85). The little marks at **85%** and **95%** are the decision cutoffs: 95 or higher runs fully automatically, 85 to 94 runs automatically with a quality check afterward, and below 85 goes straight to a human agent.",
        es: "El **Calibrated AI Confidence Score** es una nota de 0 a 100 que indica cuán segura está la IA de su decisión. Que esté **calibrada** significa que es honesta: un email claro sobre un envío saca entre 95 y 100, mientras que una queja confusa baja de 85. Las marcas de **85%** y **95%** son los cortes de decisión: con 95 o más se automatiza por completo, entre 85 y 94 se automatiza con revisión de calidad posterior, y por debajo de 85 pasa a un agente humano.",
        de: "Der **Calibrated AI Confidence Score** ist ein Wert von 0 bis 100, der zeigt, wie sicher sich die KI bei ihrer Entscheidung ist. **Kalibriert** bedeutet ehrlich eingeschätzt: einfache Lieferfragen erhalten 95 bis 100, unklare oder verärgerte Nachrichten unter 85. Die Marken bei **85%** und **95%** sind die Grenzen: ab 95 vollautomatisch, zwischen 85 und 94 automatisch mit Qualitätskontrolle und unter 85 direkt an einen Menschen.",
        fr: "Le **Calibrated AI Confidence Score** est une note de 0 à 100 indiquant à quel point l'IA est sûre de sa décision. **Calibré** veut dire honnête : une question simple de suivi obtient 95 à 100, tandis qu'un message confus descend sous 85. Les repères à **85%** et **95%** sont les seuils d'action : 95 ou plus s'exécute automatiquement, 85 à 94 s'exécute avec contrôle qualité ensuite, et sous 85 part vers un humain.",
      },
    },
    {
      id: "routing_badges",
      phrases: [
        "auto executed", "auto with audit", "manual review", "routing decision", "routing tier",
        "three tier", "3 tier", "3 niveles", "tres niveles", "drei stufen", "trois niveaux",
      ],
      words: ["routing", "enrutamiento", "automated", "automation", "automatizacion", "automatisierung", "automatisation"],
      answers: {
        en: "Every email receives one of three routing decisions based on confidence and safety:\n**AUTO EXECUTED** (green, 95% or higher): the AI handles the email completely on its own.\n**AUTO WITH AUDIT** (amber, 85% to 94%): the AI sends the reply automatically, and a reviewer spot-checks it later for quality.\n**MANUAL REVIEW** (red, below 85% or any GDPR request): a human support agent reviews the AI draft before anything is sent.",
        es: "Cada email recibe una de estas tres decisiones según su confianza y seguridad:\n**AUTO EXECUTED** (verde, 95% o más): la IA resuelve el caso sola al instante.\n**AUTO WITH AUDIT** (ámbar, de 85% a 94%): la IA responde automáticamente y un supervisor revisa una muestra después.\n**MANUAL REVIEW** (rojo, menos de 85% o cualquier caso GDPR): un agente humano revisa el borrador de la IA antes de responder.",
        de: "Jede E-Mail erhält eine von drei Entscheidungen:\n**AUTO EXECUTED** (grün, ab 95%): Die KI erledigt die Anfrage komplett selbstständig.\n**AUTO WITH AUDIT** (gelb, 85% bis 94%): Die KI antwortet automatisch und das QA-Team prüft stichprobenartig nach.\n**MANUAL REVIEW** (rot, unter 85% oder DSGVO): Ein Mensch prüft den KI-Entwurf, bevor etwas gesendet wird.",
        fr: "Chaque email reçoit l'une de ces trois décisions :\n**AUTO EXECUTED** (vert, 95% ou plus) : l'IA gère la demande toute seule.\n**AUTO WITH AUDIT** (ambre, 85% à 94%) : l'IA répond automatiquement et un contrôle qualité vérifie ensuite.\n**MANUAL REVIEW** (rouge, moins de 85% ou RGPD) : un agent humain relit le brouillon avant tout envoi.",
      },
    },
    {
      id: "assigned_teams",
      phrases: [
        "assigned team", "tier2 support", "tier 2", "vip escalations", "b2b sales", "ai autonomous", "ai qa audit",
      ],
      words: ["team", "teams", "equipo", "equipos", "equipe", "equipes", "escalation", "escalations", "priority", "prioridad"],
      answers: {
        en: "Depending on the routing decision and topic, each ticket is sent to a specific team queue: **AI Autonomous** for fully automated emails, **AI QA Audit** for spot-checked automated replies, **GDPR DPO** for privacy requests, **B2B Sales** for wholesale hotel or studio inquiries, **VIP Escalations** for top-tier loyalty customers, and **Tier 2 Support** for complex customer issues.",
        es: "Según la decisión y el tema, cada ticket se asigna a una cola concreta: **AI Autonomous** para los resueltos solos por la IA, **AI QA Audit** para los revisados por calidad, **GDPR DPO** para privacidad, **B2B Sales** para hoteles o estudios mayoristas, **VIP Escalations** para clientes VIP y **Tier 2 Support** para incidencias complejas.",
        de: "Je nach Entscheidung und Thema landet jedes Ticket im passenden Team: **AI Autonomous** für vollautomatische Fälle, **AI QA Audit** für Qualitätsprüfungen, **GDPR DPO** für Datenschutz, **B2B Sales** für Großkunden, **VIP Escalations** für VIP-Kunden und **Tier 2 Support** für komplexe Anliegen.",
        fr: "Selon la décision et le sujet, chaque ticket est dirigé vers la bonne équipe : **AI Autonomous** pour l'automatisation totale, **AI QA Audit** pour le contrôle qualité, **GDPR DPO** pour la confidentialité, **B2B Sales** pour les demandes professionnelles, **VIP Escalations** pour les clients VIP et **Tier 2 Support** pour les cas complexes.",
      },
    },
    {
      id: "deepseek_inceptron",
      phrases: [
        "deepseek v4", "deepseek flash", "deepseek v4 flash", "what is deepseek", "what is inceptron",
        "que es deepseek", "que es inceptron", "was ist deepseek", "qu est ce que deepseek",
      ],
      words: ["deepseek", "inceptron", "llm", "model", "modelo", "modell", "modele", "openai"],
      answers: {
        en: "**DeepSeek V4 Flash** is a fast, affordable AI language model — similar to ChatGPT or Gemini, but specially built to classify text and return clean structured data quickly. **Inceptron** is the European cloud platform that runs DeepSeek on servers inside the EU. We use it both to create realistic fake store data and to read and answer incoming customer emails in real time. Running all ${M.total} emails cost only **$${M.cost}** total.",
        es: "**DeepSeek V4 Flash** es un modelo de inteligencia artificial similar a ChatGPT o Gemini, pero diseñado para ser muy rápido, barato y devolver datos estructurados. **Inceptron** es la plataforma europea que aloja este modelo en servidores dentro de la Unión Europea. Aquí lo usamos para inventar los datos realistas de la tienda y para leer y responder los emails de clientes en tiempo real. Procesar los ${M.total} emails costó solo **$${M.cost}** en total.",
        de: "**DeepSeek V4 Flash** ist ein schnelles, günstiges KI-Sprachmodell — ähnlich wie ChatGPT oder Gemini, aber speziell auf Tempo und strukturierte Antworten optimiert. **Inceptron** ist der europäische Cloud-Anbieter, der das Modell auf EU-Servern betreibt. Wir nutzen es zur Erstellung realistischer Testdaten und zur Live-Analyse der Kunden-E-Mails. Alle ${M.total} E-Mails kosteten zusammen nur **$${M.cost}**.",
        fr: "**DeepSeek V4 Flash** est un modèle d'IA rapide et économique — comme ChatGPT ou Gemini, mais conçu pour classer des textes et produire des données structurées très vite. **Inceptron** est l'hébergeur européen qui fait tourner ce modèle sur des serveurs dans l'UE. Il sert à générer les données fictives du magasin et à traiter les emails clients en temps réel. Les ${M.total} emails ont coûté seulement **$${M.cost}** au total.",
      },
    },
    {
      id: "overview",
      phrases: [
        "what is this project", "project about", "project overview", "how does it work", "how was it built",
        "nordic nest home", "de que va", "como funciona", "como se ha hecho", "resumen del proyecto",
        "worum geht es", "wie funktioniert", "de quoi parle", "comment ca marche", "vue d ensemble",
      ],
      words: ["overview", "purpose", "resumen", "objetivo", "uberblick", "objectif", "nordic"],
      answers: {
        en: "The **main goal** of this project is a **real-time Databricks AI Quality Dashboard** that measures how accurately an AI support assistant classifies and answers customer emails as they arrive — tracking accuracy, confidence, GDPR safety, cost, and hours saved. To test the dashboard realistically instead of using a static file, Rositsa also built a complete live simulation for a fictional store (**Nordic Nest Home**) using DeepSeek V4 Flash APIs, Apache Kafka streaming, PostgreSQL, Docker, and live dbt views.",
        es: "El **objetivo principal** de este proyecto es un **dashboard en tiempo real en Databricks** que permite a una empresa medir cómo de bien clasifica y responde un asistente de IA a los emails de clientes conforme llegan: precisión, confianza, cumplimiento GDPR, coste y horas ahorradas. Para probar el dashboard en un caso realista (y no en un Excel estático), Rositsa montó además toda la simulación en vivo para la tienda ficticia **Nordic Nest Home** usando APIs de DeepSeek V4 Flash, Apache Kafka, PostgreSQL, Docker y vistas en vivo de dbt.",
        de: "Das **Hauptziel** dieses Projekts ist ein **Echtzeit-Qualitäts-Dashboard in Databricks**, mit dem ein Unternehmen live messen kann, wie gut ein KI-Assistent Kunden-E-Mails klassifiziert und beantwortet — inklusive Genauigkeit, Konfidenz, DSGVO-Sicherheit, Kosten und gesparter Zeit. Um das Dashboard realistisch zu testen, baute Rositsa dazu eine komplette Live-Simulation für den fiktiven Shop **Nordic Nest Home** mit DeepSeek-V4-APIs, Apache Kafka, PostgreSQL, Docker und Live-dbt-Views.",
        fr: "L'**objectif principal** de ce projet est un **tableau de bord qualité IA en temps réel sur Databricks** permettant de mesurer la précision, la confiance, le respect du RGPD, le coût et les heures gagnées par un assistant IA au fil des emails. Pour tester ce tableau de bord dans des conditions réalistes plutôt que sur un fichier statique, Rositsa a construit toute la simulation en direct pour la boutique fictive **Nordic Nest Home** avec les API DeepSeek V4 Flash, Apache Kafka, PostgreSQL, Docker et des vues dbt en direct.",
      },
    },
    {
      id: "email_simulator",
      phrases: [
        "email simulator", "chronological email simulator", "traffic simulator", "simulador de emails",
        "1 to 10 emails", "every 5 seconds", "cada 5 segundos", "alle 5 sekunden", "toutes les 5 secondes",
      ],
      words: ["simulator", "simulador", "simulateur", "chronological", "cronologico", "producer", "burst", "bursts"],
      answers: {
        en: "The **Chronological Email Simulator** is a Python script that acts like real customers writing to the support inbox. It reads our 450 synthetic emails in calendar order from January to December 2026 and sends a random wave of 1 to 10 emails every 5 seconds into Kafka until all 450 are sent. It sends only the raw email text, never the hidden answer key.",
        es: "El **Simulador Cronológico de Emails** es un script de Python que imita a clientes reales escribiendo al buzón de soporte. Lee los 450 emails por orden de fecha de enero a diciembre de 2026 y envía una oleada aleatoria de 1 a 10 emails cada 5 segundos hacia Kafka hasta completarlos todos. Solo envía el email tal como lo escribiría el cliente, sin pistas ni etiquetas.",
        de: "Der **Chronologische E-Mail-Simulator** ist ein Python-Skript, das echte Kundenanfragen nachahmt. Es liest unsere 450 Test-E-Mails der Reihe nach von Januar bis Dezember 2026 und sendet alle 5 Sekunden zufällig 1 bis 10 E-Mails an Kafka, bis alle 450 verarbeitet sind — ganz ohne versteckte Lösungen.",
        fr: "Le **Simulateur Chronologique d'Emails** est un script Python qui imite de vrais clients écrivant au support. Il lit nos 450 emails dans l'ordre des dates, de janvier à décembre 2026, et envoie une vague aléatoire de 1 à 10 emails toutes les 5 secondes dans Kafka jusqu'au bout, sans jamais inclure les réponses attendues.",
      },
    },
    {
      id: "kafka",
      phrases: [
        "apache kafka", "kafka kraft", "what is kafka", "que es kafka", "was ist kafka", "qu est ce que kafka",
        "streaming bus", "event streaming", "kafka ui",
      ],
      words: ["kafka", "kraft", "zookeeper", "broker", "topic", "topics", "partition", "partitions", "streaming"],
      answers: {
        en: "**Apache Kafka** is like a super-reliable digital conveyor belt for live messages. When 10 customer emails arrive at the exact same second, Kafka holds them safely in order so the AI worker can pick them up smoothly without ever dropping a single email. **KRaft** simply means we run the modern, simpler version of Kafka that does not need an extra coordination server called Zookeeper.",
        es: "**Apache Kafka** funciona como una cinta transportadora digital ultra fiable para mensajes en tiempo real. Cuando llegan 10 emails en el mismo segundo, Kafka los guarda en orden para que el worker de IA los recoja sin saturarse ni perder ninguno. **KRaft** es simplemente el modo moderno y más ligero de Kafka que ya no necesita un servidor extra llamado Zookeeper.",
        de: "**Apache Kafka** ist wie ein extrem zuverlässiges digitales Förderband für Live-Nachrichten. Kommen 10 E-Mails in derselben Sekunde an, puffert Kafka sie sicher in der richtigen Reihenfolge, damit der KI-Worker nichts verliert. **KRaft** bedeutet, dass wir die moderne, schlankere Kafka-Version ohne den alten Zusatzdienst Zookeeper nutzen.",
        fr: "**Apache Kafka** fonctionne comme un tapis roulant numérique ultra fiable pour les messages en direct. Si 10 emails arrivent à la même seconde, Kafka les met en attente dans l'ordre pour que le worker IA les traite sans jamais en perdre un seul. **KRaft** est simplement la version moderne et plus légère de Kafka, sans serveur Zookeeper supplémentaire.",
      },
    },
    {
      id: "dlq",
      phrases: [
        "dead letter queue", "what is dlq", "que es dlq", "was ist dlq", "file d attente de lettres mortes",
      ],
      words: ["dlq"],
      answers: {
        en: "A **Dead Letter Queue (DLQ)** is a safety folder in Kafka. If a corrupted email or a temporary technical glitch ever prevents a message from being processed after automatic retries, the worker moves that message into the DLQ instead of crashing the whole pipeline. That way engineers can inspect it later. In our full 450-email run, **zero emails** failed into the DLQ.",
        es: "Una **Dead Letter Queue (DLQ)** es una carpeta de seguridad en Kafka. Si algún email corrupto o fallo técnico impide procesar un mensaje tras varios reintentos, el worker lo aparta a la DLQ en lugar de tumbar todo el sistema, para poder revisarlo después. En nuestra simulación de 450 emails hubo **cero errores** en la DLQ.",
        de: "Eine **Dead Letter Queue (DLQ)** ist ein Sicherheitsordner in Kafka. Falls eine fehlerhafte Nachricht trotz Wiederholungen nicht verarbeitet werden kann, landet sie dort, statt die gesamte Pipeline zum Absturz zu bringen. In unserem Lauf mit 450 E-Mails gab es **null Fehler** in der DLQ.",
        fr: "Une **Dead Letter Queue (DLQ)** est un dossier de secours dans Kafka. Si un message corrompu échoue malgré les tentatives automatiques, le worker le place dans la DLQ au lieu de bloquer tout le pipeline. Lors de notre exécution complète de 450 emails, **zéro email** n'a fini dans la DLQ.",
      },
    },
    {
      id: "postgres_crm",
      phrases: [
        "crm lookup", "what is crm", "que es crm", "operational db", "operational database", "existing customer",
        "unregistered prospect", "postgres vs databricks", "oltp vs olap",
      ],
      words: ["postgres", "postgresql", "crm", "oltp", "olap", "prospect", "lookup", "database", "databases"],
      answers: {
        en: "**PostgreSQL** is the live operational database of the online store, holding all 50 products, 800 customers, and 1,500 orders. **CRM** stands for Customer Relationship Management (the store's customer directory). Whenever an email arrives, our worker performs a quick **CRM lookup** in PostgreSQL to check if the sender is an existing customer or a new unregistered visitor, and grabs their real order history so the AI does not have to guess.",
        es: "**PostgreSQL** es la base de datos operativa de la tienda, donde viven los 50 productos, 800 clientes y 1.500 pedidos. **CRM** significa gestión de clientes (el directorio de clientes de la tienda). Cuando entra un email, el worker hace una búsqueda rápida en PostgreSQL para saber si quien escribe ya es cliente o es un contacto nuevo, y obtiene sus pedidos reales para que la IA responda con datos ciertos.",
        de: "**PostgreSQL** ist die operative Datenbank des Online-Shops mit allen 50 Produkten, 800 Kunden und 1.500 Bestellungen. **CRM** steht für Kundenverwaltung. Trifft eine E-Mail ein, schaut der Worker blitzschnell in PostgreSQL nach, ob die Person bereits Kunde ist oder ein neuer Interessent, und lädt die echten Bestelldaten für die KI.",
        fr: "**PostgreSQL** est la base de données opérationnelle du magasin contenant les 50 produits, 800 clients et 1 500 commandes. **CRM** désigne le répertoire clients. À chaque email reçu, le worker vérifie en quelques millisecondes dans PostgreSQL si l'expéditeur est déjà client ou nouveau prospect, et récupère ses vraies commandes pour guider l'IA.",
      },
    },
    {
      id: "medallion",
      phrases: [
        "medallion architecture", "bronze silver gold", "what is bronze", "what is silver", "what is gold",
        "arquitectura medallion", "bronce plata oro", "medallion architektur", "architecture medaillon",
      ],
      words: ["medallion", "medaillon", "bronze", "bronce", "silver", "plata", "silber", "argent", "gold", "oro"],
      answers: {
        en: "The **Medallion Architecture** organizes data in three clean stages, just like cooking a meal:\n**Bronze** stores the raw data exactly as it arrives from Kafka and the store.\n**Silver** cleans it up, removes any accidental duplicates, and connects emails with customer and order details.\n**Gold** presents ready-to-read business summaries and KPIs that directly power the executive dashboard.",
        es: "La **Arquitectura Medallion** organiza los datos en tres capas, igual que al cocinar:\n**Bronze** guarda los datos en bruto tal como llegan de Kafka y de la tienda.\n**Silver** los limpia, elimina posibles duplicados y cruza los emails con los clientes y pedidos.\n**Gold** entrega tablas finales con KPIs listos para visualizar directamente en el dashboard.",
        de: "Die **Medallion-Architektur** ordnet Daten in drei klaren Stufen — wie beim Kochen:\n**Bronze** speichert die Rohdaten genau so, wie sie aus Kafka ankommen.\n**Silver** bereinigt sie, entfernt Duplikate und verknüpft E-Mails mit Kunden- und Bestelldaten.\n**Gold** liefert fertige Kennzahlen für das Management-Dashboard.",
        fr: "L'**Architecture Médaillon** organise les données en trois étapes simples, comme en cuisine :\n**Bronze** conserve les données brutes telles qu'elles arrivent de Kafka.\n**Silver** les nettoie, supprime les doublons et relie les emails aux clients et commandes.\n**Gold** fournit des indicateurs prêts à l'emploi qui alimentent directement le tableau de bord.",
      },
    },
    {
      id: "dbt",
      phrases: [
        "what is dbt", "que es dbt", "que hace dbt", "was macht dbt", "que fait dbt", "live sql views",
        "sql views", "deduplication", "row number", "dbt test", "dbt tests", "dbt build",
      ],
      words: ["dbt", "deduplication", "deduplicacion", "views", "vistas", "macro", "tests"],
      answers: {
        en: "**dbt** (data build tool) is a popular Data Engineering tool that turns SQL queries into organized, tested data models inside Databricks. Here, dbt manages **13 live SQL views** for our Silver and Gold layers. Because they are live views, the moment a new email lands in Bronze, the dashboard sees it instantly with zero delay. dbt also runs **21 automatic quality tests**, including a compliance test proving zero GDPR requests were ever auto-executed.",
        es: "**dbt** (data build tool) es una herramienta muy usada en ingeniería de datos para organizar y probar transformaciones SQL dentro de Databricks. Aquí gestiona **13 vistas SQL en vivo** para Silver y Gold: al ser vistas en vivo, en cuanto llega un email a Bronze aparece al instante en el dashboard. Además ejecuta **21 tests automáticos de calidad**, incluido uno que comprueba que ningún caso GDPR se automatizó sin un humano.",
        de: "**dbt** (data build tool) ist ein Standardwerkzeug im Data Engineering, um SQL-Transformationen in Databricks sauber zu strukturieren und zu testen. Hier pflegt dbt **13 Live-SQL-Views** für Silver und Gold — neue E-Mails erscheinen ohne Verzögerung im Dashboard. Zusätzlich laufen **21 automatische Qualitätstests**, darunter ein DSGVO-Test mit null Verstößen.",
        fr: "**dbt** (data build tool) est un outil phare de Data Engineering qui structure et teste les transformations SQL dans Databricks. Ici, dbt gère **13 vues SQL en direct** pour Silver et Gold : dès qu'un email arrive en Bronze, il apparaît aussitôt sur le tableau de bord. Il exécute aussi **21 tests automatiques de qualité**, dont un test garantissant qu'aucune demande RGPD n'est automatisée.",
      },
    },
    {
      id: "databricks_lakehouse",
      phrases: [
        "what is databricks", "unity catalog", "delta lake", "delta tables", "lakeview", "ai bi dashboard",
        "micro batch", "micro batches", "micro batching", "small file", "lakehouse",
      ],
      words: ["databricks", "delta", "lakehouse", "lakeview", "dashboard", "warehouse", "catalog"],
      answers: {
        en: "**Databricks** is our cloud analytics platform (a Lakehouse) where all business reporting happens. **Unity Catalog** is its secure directory of tables, and **Delta Lake** is the reliable storage format underneath. Instead of sending emails one by one, our worker sends small groups (**micro-batches**) every 3.5 seconds so Databricks stays fast and tidy, feeding a live 2-page **AI/BI Dashboard**.",
        es: "**Databricks** es nuestra plataforma analítica en la nube (un Lakehouse) donde se analizan todos los datos. **Unity Catalog** es su catálogo seguro de tablas y **Delta Lake** el formato fiable donde se guardan. En vez de escribir email a email, el worker envía pequeños grupos (**micro-lotes**) cada 3,5 segundos para mantener un gran rendimiento y alimentar un **AI/BI Dashboard** de 2 páginas en vivo.",
        de: "**Databricks** ist unsere Cloud-Analyseplattform (ein Lakehouse) für alle Auswertungen. **Unity Catalog** verwaltet die Tabellen sicher, **Delta Lake** ist das zuverlässige Speicherformat. Statt einzeln sendet der Worker alle 3,5 Sekunden kleine Pakete (**Mikro-Batches**), damit Databricks schnell bleibt und ein 2-seitiges Live-Dashboard speist.",
        fr: "**Databricks** est notre plateforme analytique cloud (un Lakehouse) pour le pilotage. **Unity Catalog** organise les tables en sécurité et **Delta Lake** assure un stockage fiable. Plutôt qu'un par un, le worker envoie de petits paquets (**micro-lots**) toutes les 3,5 secondes afin de garder des performances rapides et d'alimenter un **AI/BI Dashboard** en direct sur 2 pages.",
      },
    },
    {
      id: "ground_truth_accuracy",
      phrases: [
        "ground truth", "held out ground truth", "category accuracy", "how is accuracy measured",
        "como se mide la precision", "verdad terreno", "verite terrain",
      ],
      words: ["accuracy", "precision", "genauigkeit", "benchmark", "benchmarking"],
      answers: {
        en: "**Held-out ground truth** works just like an answer key hidden from a student during an exam. When we generated the 450 synthetic emails, we saved the true category, language, and customer match separately in Databricks — and never sent those answers to Kafka. After the AI makes its own prediction, Databricks compares the AI's answer against the hidden answer key, proving **${M.catAcc}% category accuracy**, **${M.crmAcc}% CRM match accuracy**, and **${M.langAcc}% language accuracy**.",
        es: "El **ground truth oculto** funciona como la hoja de respuestas de un examen escondida al alumno. Al generar los 450 emails guardamos la categoría, el idioma y el cliente verdaderos aparte en Databricks, sin enviarlos nunca a Kafka. Después de que la IA decide por sí sola, Databricks compara su respuesta con la solución real: **${M.catAcc}% de acierto en categoría**, **${M.crmAcc}% en identificación de cliente** y **${M.langAcc}% en idioma**.",
        de: "**Held-out Ground Truth** funktioniert wie ein versteckter Lösungsschlüssel bei einer Prüfung. Beim Erstellen der 450 E-Mails wurden echte Kategorie, Sprache und Kundenzuordnung getrennt in Databricks gespeichert und nie an Kafka gesendet. Danach vergleicht Databricks die KI-Antwort mit der Lösung: **${M.catAcc}% Kategorie-Genauigkeit**, **${M.crmAcc}% CRM-Trefferquote** und **${M.langAcc}% Spracherkennung**.",
        fr: "La **vérité terrain isolée** (held-out ground truth) fonctionne comme un corrigé caché pendant un examen. Lors de la génération des 450 emails, la vraie catégorie et la langue ont été stockées à part dans Databricks et jamais envoyées à Kafka. Databricks compare ensuite la prédiction de l'IA au corrigé : **${M.catAcc}% de précision sur la catégorie**, **${M.crmAcc}% sur le CRM** et **${M.langAcc}% sur la langue**.",
      },
    },
    {
      id: "sentiment_urgency",
      phrases: [
        "sentiment score", "sentiment heatmap", "customer sentiment", "what is sentiment", "is urgent",
        "matriz de sentimiento", "sentimiento del cliente", "stimmung", "sentiment client",
      ],
      words: ["sentiment", "sentimiento", "heatmap", "frustrated", "urgent", "urgency", "urgencia", "dringend"],
      answers: {
        en: "**Customer Sentiment** measures the emotional tone of each email on a scale from minus 1 (very frustrated) to plus 1 (happy and positive), grouped into four labels: Frustrated, Negative, Neutral, and Positive. **Urgency** detects time-sensitive situations such as a gift arriving tomorrow, broken glass, or an address fix before shipping. The **Sentiment Matrix** chart shows which topics make customers most upset — such as damaged or missing items.",
        es: "El **Sentimiento del Cliente** mide el tono emocional del email en una escala de menos 1 (muy frustrado) a más 1 (positivo), agrupado en cuatro niveles: Frustrado, Negativo, Neutro y Positivo. La **Urgencia** detecta casos con prisa real, como un regalo para mañana, cristal roto o cambiar una dirección antes del envío. El **mapa de calor** muestra qué incidencias generan más enfado, como artículos dañados o faltantes.",
        de: "**Kundenstimmung (Sentiment)** misst den Tonfall jeder E-Mail von minus 1 (sehr frustriert) bis plus 1 (positiv) in vier Stufen: Frustriert, Negativ, Neutral und Positiv. **Dringlichkeit** erkennt zeitkritische Fälle wie zerbrochenes Glas oder Adressänderungen vor Versand. Die **Heatmap** zeigt auf einen Blick, welche Themen die meiste Frustration auslösen.",
        fr: "Le **Sentiment Client** mesure le ton émotionnel de chaque message entre moins 1 (très frustré) et plus 1 (positif), classé en quatre niveaux : Frustré, Négatif, Neutre et Positif. L'**Urgence** repère les cas critiques comme un cadeau pour demain, du verre cassé ou un changement d'adresse avant expédition. La **matrice de chaleur** révèle les sujets les plus sensibles.",
      },
    },
    {
      id: "charts_hotspots",
      phrases: [
        "product hotspots", "product issue hotspots", "fragile", "confidence histogram", "what is histogram",
        "productos con mas tickets", "productos fragiles", "produkthotspots", "produits fragiles",
      ],
      words: ["hotspot", "hotspots", "fragile", "fragil", "histogram", "histograma", "histogramme", "charts", "graficos"],
      answers: {
        en: "The **Product Issue Hotspots** table ranks which Nordic Nest Home products trigger the most support emails, damaged-item claims, and returns. Items marked **FRAGILE** (like hand-glazed stoneware plates or glass lamps) naturally appear near the top for shipping damage, showing how support analytics can help a real retail team improve packaging. The **Confidence Histogram** groups all 450 emails into 5-point confidence buckets so you can clearly see the 85% and 95% cutoffs.",
        es: "La tabla de **Product Issue Hotspots** muestra qué productos de Nordic Nest Home generan más quejas, roturas o devoluciones. Los artículos marcados como **FRAGILE** (cerámica o lámparas de cristal) destacan en daños de transporte, mostrando cómo la analítica ayuda a mejorar el embalaje. El **Histograma de Confianza** agrupa los 450 emails en bloques de 5 puntos para ver claramente los cortes del 85% y 95%.",
        de: "Die Tabelle **Product Issue Hotspots** zeigt, welche Produkte die meisten Support-Tickets, Schäden oder Retouren auslösen. Als **FRAGILE** markierte Artikel wie Keramik oder Glaslampen fallen bei Transportschäden sofort auf — wertvoll für besseres Verpackungsdesign. Das **Konfidenz-Histogramm** gruppiert alle 450 E-Mails in 5-Punkte-Schritten rund um die Grenzen von 85% und 95%.",
        fr: "Le tableau **Product Issue Hotspots** classe les produits Nordic Nest Home générant le plus de tickets, casses ou retours. Les articles marqués **FRAGILE** (céramique, lampes en verre) ressortent sur les dommages de livraison, aidant une vraie équipe à améliorer l'emballage. L'**Histogramme de Confiance** répartit les 450 emails par tranches de 5 points autour des seuils de 85% et 95%.",
      },
    },
    {
      id: "results_roi",
      phrases: [
        "real results", "unit economics", "how much did it cost", "hours saved", "agent hours",
        "resultados reales", "cuanto costo", "horas ahorradas", "echte ergebnisse", "resultats reels",
      ],
      words: ["results", "resultados", "ergebnisse", "resultats", "kpi", "kpis", "roi", "cost", "coste", "kosten", "cout", "latency", "latencia", "tokens"],
      answers: {
        en: "Across all **${M.total} multilingual emails**, the system achieved **${M.autoPct}% automation** (${M.fullAuto} fully automated and ${M.audit} automated with quality check), while sending **${M.manual} emails** to human review including all **${M.gdpr} GDPR requests**. Category accuracy reached **${M.catAcc}%**, average response time was **${M.latSec} seconds**, total AI API cost was just **$${M.cost}**, and the system saved an estimated **${M.hours} hours** of support team work.",
        es: "En los **${M.total} emails multilingües**, el sistema logró un **${M.autoPct}% de automatización** (${M.fullAuto} automáticos totales y ${M.audit} con revisión de calidad) y derivó **${M.manual} emails** a humanos, incluidos los **${M.gdpr} casos GDPR**. La precisión de categoría fue del **${M.catAcc}%**, la latencia media de **${M.latSec} segundos**, el coste total de IA de apenas **$${M.cost}** y se ahorraron unas **${M.hours} horas** de trabajo humano.",
        de: "Bei allen **${M.total} mehrsprachigen E-Mails** erreichte das System **${M.autoPct}% Automatisierung** (${M.fullAuto} vollautomatisch, ${M.audit} mit QA-Prüfung) und leitete **${M.manual} Fälle** an Menschen weiter, inklusive aller **${M.gdpr} DSGVO-Anfragen**. Die Genauigkeit lag bei **${M.catAcc}%**, die Antwortzeit bei **${M.latSec} Sekunden**, die KI-Gesamtkosten bei nur **$${M.cost}** und es wurden rund **${M.hours} Arbeitsstunden** gespart.",
        fr: "Sur l'ensemble des **${M.total} emails multilingues**, le système a atteint **${M.autoPct}% d'automatisation** (${M.fullAuto} automatiques complets et ${M.audit} avec contrôle qualité) et envoyé **${M.manual} cas** aux humains, dont les **${M.gdpr} demandes RGPD**. La précision atteint **${M.catAcc}%**, la latence moyenne **${M.latSec} secondes**, pour seulement **$${M.cost}** de coût IA total et environ **${M.hours} heures** d'agent économisées.",
      },
    },
    {
      id: "docker_replay",
      phrases: [
        "what is docker", "docker compose", "make replay", "replay script", "how to run", "run locally",
        "que es docker", "como ejecutar", "was ist docker", "qu est ce que docker", "rejouer",
      ],
      words: ["docker", "container", "containers", "contenedor", "replay", "makefile", "reproducible"],
      answers: {
        en: "**Docker** packages every part of the project (PostgreSQL, Kafka, the simulator, the AI worker, and dbt) into neat portable boxes called containers, so anyone can launch the entire platform with one command without manual setup headaches. The **make replay** command wipes Kafka, local AI results, and Databricks live tables, then replays all 450 emails from zero — perfect for live demos and interviews.",
        es: "**Docker** empaqueta cada pieza del proyecto (PostgreSQL, Kafka, el simulador, el worker de IA y dbt) en contenedores portátiles, para que cualquiera pueda arrancar todo el sistema con un solo comando sin peleas de instalación. El comando **make replay** vacía Kafka, los resultados locales y las tablas live de Databricks para volver a simular los 450 emails desde cero, ideal para demos y entrevistas.",
        de: "**Docker** verpackt jede Komponente (PostgreSQL, Kafka, Simulator, KI-Worker und dbt) in portable Container, sodass jeder das ganze System mit einem Befehl starten kann. Der Befehl **make replay** setzt Kafka, lokale Ergebnisse und Databricks-Live-Tabellen zurück und spielt alle 450 E-Mails ab Null neu ab — perfekt für Live-Demos.",
        fr: "**Docker** emballe chaque brique du projet (PostgreSQL, Kafka, simulateur, worker IA et dbt) dans des conteneurs portables pour tout lancer en une seule commande. La commande **make replay** vide Kafka, les résultats locaux et les tables live de Databricks afin de rejouer les 450 emails depuis zéro — idéal pour une démonstration en entretien.",
      },
    },
    {
      id: "code_jargon",
      phrases: [
        "what is json", "what is sql", "what is api", "what is temperature", "reasoning effort",
        "prefix caching", "what does the code mean", "que significa el codigo", "que es json", "que es sql",
        "que es api", "was ist json", "was ist sql", "qu est ce que json", "qu est ce que sql",
      ],
      words: ["json", "sql", "api", "temperature", "caching", "code", "codigo", "snippet", "python", "env"],
      answers: {
        en: "Here is a quick plain-English decoder for the code terms on this page:\n**JSON** is a tidy key-value text format computers use to exchange structured data.\n**SQL** is the standard language for querying and transforming database tables.\n**API** is a secure bridge allowing two programs to talk over the internet.\n**temperature 0.1** tells the AI to be factual and consistent rather than creative, and **prefix caching** reuses the product catalog memory so each email costs less.",
        es: "Aquí tienes un traductor sencillo de los términos de código de esta página:\n**JSON** es un formato de texto ordenado con pares clave-valor que usan los programas para pasarse datos.\n**SQL** es el lenguaje estándar para consultar y transformar tablas en bases de datos.\n**API** es un puente seguro para que dos programas se comuniquen por internet.\n**temperature 0.1** le pide a la IA ser precisa y consistente en vez de creativa, y **prefix caching** reutiliza el catálogo en memoria para abaratar cada llamada.",
        de: "Eine einfache Erklärung der Code-Begriffe auf dieser Seite:\n**JSON** ist ein strukturiertes Textformat, mit dem Programme Daten austauschen.\n**SQL** ist die Standardsprache für Datenbankabfragen.\n**API** ist eine sichere Schnittstelle zwischen zwei Programmen über das Internet.\n**temperature 0.1** sorgt dafür, dass die KI sachlich und konsistent bleibt, und **prefix caching** spart Kosten durch Wiederverwendung des Produktkatalogs.",
        fr: "Voici un décodeur simple des termes techniques visibles sur la page :\n**JSON** est un format texte structuré utilisé par les programmes pour échanger des données.\n**SQL** est le langage standard pour interroger et transformer les tables.\n**API** est un pont sécurisé permettant à deux logiciels de communiquer.\n**temperature 0.1** rend l'IA factuelle et stable, et le **prefix caching** réutilise le catalogue produits pour réduire les coûts.",
      },
    },
    {
      id: "synthetic_multilingual",
      phrases: [
        "synthetic data", "fake data", "how many languages", "five languages", "5 languages",
        "datos sinteticos", "que idiomas", "synthetische daten", "donnees synthetiques",
      ],
      words: ["synthetic", "sintetico", "sinteticos", "languages", "idiomas", "sprachen", "langues", "multilingual", "multilingue", "products", "customers", "orders"],
      answers: {
        en: "Every single record in this project is **100% fictional and synthetic**, so no real personal data is ever exposed. DeepSeek V4 Flash generated **50 Scandinavian homeware products**, **800 European customers**, **1,500 orders** spread across 2026, and **450 customer support emails** in **5 European languages**: English, Spanish, French, German, and Swedish. The AI detects each email's language automatically and writes its reply in that exact language.",
        es: "Todos los registros del proyecto son **100% ficticios y sintéticos**, sin exponer nunca datos reales de personas. DeepSeek V4 Flash generó **50 productos escandinavos**, **800 clientes europeos**, **1.500 pedidos** a lo largo de 2026 y **450 emails** en **5 idiomas europeos**: inglés, español, francés, alemán y sueco. La IA detecta el idioma sola y responde en el mismo idioma del cliente.",
        de: "Alle Daten sind **100% synthetisch und fiktiv**, sodass niemals echte Kundendaten offengelegt werden. DeepSeek V4 Flash erstellte **50 skandinavische Produkte**, **800 europäische Kunden**, **1.500 Bestellungen** über das Jahr 2026 und **450 E-Mails** in **5 Sprachen**: Englisch, Spanisch, Französisch, Deutsch und Schwedisch. Die KI erkennt die Sprache automatisch und antwortet passend.",
        fr: "Toutes les données du projet sont **100% fictives et synthétiques**, sans aucune vraie donnée personnelle. DeepSeek V4 Flash a créé **50 produits scandinaves**, **800 clients européens**, **1 500 commandes** sur 2026 et **450 emails** en **5 langues** : anglais, espagnol, français, allemand et suédois. L'IA détecte automatiquement la langue et répond dans la langue du client.",
      },
    },
    {
      id: "security_oauth",
      phrases: [
        "oauth2", "zero secrets", "no secrets", "personal access token", "env example",
        "seguridad", "sin secretos", "claves privadas", "sicherheit", "securite",
      ],
      words: ["security", "oauth", "oauth2", "secrets", "credentials", "gitignore", "pat", "pats"],
      answers: {
        en: "Security is built in from day one: no API keys, passwords, or private workspace URLs exist anywhere in the public GitHub repository. All local credentials stay in a private file ignored by Git, while a public template file shows placeholders so anyone can configure their own keys. For Databricks, the project uses modern **OAuth2** authentication instead of risky long-lived static passwords.",
        es: "La seguridad está cuidada desde el primer día: no hay ninguna API key, contraseña ni URL privada en el repositorio de GitHub. Las credenciales viven en un archivo local ignorado por Git y en el repositorio solo existe una plantilla de ejemplo con marcadores. Además, la conexión a Databricks usa **OAuth2** moderno en lugar de tokens fijos permanentes.",
        de: "Sicherheit ist von Anfang an eingebaut: Weder API-Schlüssel noch Passwörter oder private URLs stehen im öffentlichen GitHub-Repository. Lokale Zugangsdaten bleiben in einer von Git ignorierten Datei, während eine Vorlage Platzhalter zeigt. Für Databricks nutzt das Projekt modernes **OAuth2** statt langlebiger statischer Passwörter.",
        fr: "La sécurité est intégrée dès le départ : aucune clé API, aucun mot de passe ni aucune URL privée ne figure sur GitHub. Les identifiants restent dans un fichier local ignoré par Git, accompagné d'un modèle d'exemple. Pour Databricks, le projet utilise l'authentification moderne **OAuth2** plutôt que des jetons statiques permanents.",
      },
    },
    {
      id: "author",
      phrases: [
        "who built", "who made", "who created", "rositsa", "quien hizo", "quien creo", "wer hat", "qui a cree", "qui a fait",
      ],
      words: ["author", "autora", "creator", "creadora", "portfolio", "linkedin", "cv", "resume"],
      answers: {
        en: "This project was designed and built by **Rositsa Racheva Kaloyanova** as a hands-on Data and AI Engineering portfolio showcase. It combines real-time streaming (Kafka), operational databases (PostgreSQL), applied AI (DeepSeek V4 Flash), cloud Lakehouse transformations (Databricks and dbt), and strict GDPR governance in one clean, reproducible Docker repository.",
        es: "Este proyecto fue diseñado y construido por **Rositsa Racheva Kaloyanova** como proyecto práctico de portfolio en Data y AI Engineering. Combina streaming en tiempo real (Kafka), bases de datos operativas (PostgreSQL), IA aplicada (DeepSeek V4 Flash), analítica Lakehouse (Databricks y dbt) y cumplimiento GDPR en un repositorio reproducible con Docker.",
        de: "Dieses Projekt wurde von **Rositsa Racheva Kaloyanova** als praxisnahes Portfolio-Projekt für Data und AI Engineering entwickelt. Es verbindet Echtzeit-Streaming (Kafka), operative Datenbanken (PostgreSQL), angewandte KI (DeepSeek V4 Flash), Lakehouse-Analytik (Databricks und dbt) und DSGVO-Compliance in einem reproduzierbaren Docker-Projekt.",
        fr: "Ce projet a été conçu et développé par **Rositsa Racheva Kaloyanova** comme projet de portfolio en Data et AI Engineering. Il réunit streaming temps réel (Kafka), base opérationnelle (PostgreSQL), IA appliquée (DeepSeek V4 Flash), Lakehouse (Databricks et dbt) et gouvernance RGPD dans un dépôt Docker reproductible.",
      },
    },
    {
      id: "greeting_easter_egg",
      phrases: [
        "who are you", "quien eres", "wer bist du", "qui es tu", "good morning", "buenos dias",
      ],
      words: ["hello", "hi", "hey", "hola", "buenas", "hallo", "bonjour", "salut", "bender", "futurama", "rosibot"],
      answers: {
        en: "Hey there! I am **RosiBot**, Rositsa's retro-metal robot guide inspired by classic sci-fi cartoons (only much more polite!). Ask me about any word, colored box, chart, or tool on this page and I will explain it in plain English.",
        es: "Hola, soy **RosiBot**, el robot guía retro-metálico de Rositsa inspirado en los robots clásicos de ciencia ficción (pero mucho más educado). Pregúntame por cualquier palabra, recuadro, gráfico o herramienta de la página y te lo explico sin tecnicismos.",
        de: "Hallo! Ich bin **RosiBot**, Rositsas glänzender Retro-Roboter im klassischen Sci-Fi-Stil — nur viel höflicher. Frag mich nach jedem Begriff, Kasten, Diagramm oder Tool auf dieser Seite und ich erkläre es einfach und verständlich.",
        fr: "Bonjour ! Je suis **RosiBot**, le robot rétro-métallique de Rositsa inspiré des dessins animés de science-fiction (en beaucoup plus poli !). Posez-moi une question sur n'importe quel mot, encadré, graphique ou outil de cette page.",
      },
    },
  ];

  /** Strip accents & punctuation for clean matching across EN, ES, DE, and FR. */
  function normalize(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /** Detect language gently only when strong language markers appear in the user's message. */
  function detectLanguage(rawText, fallbackLang) {
    const t = " " + normalize(rawText) + " ";
    const scores = { en: 0, es: 0, de: 0, fr: 0 };
    const hints = {
      es: [" que ", " como ", " significa ", " proyecto ", " hola ", " funciona ", " recuadro ", " rojo ", " confianza ", " porque ", " donde ", " cual ", " son "],
      de: [" was ", " wie ", " bedeutet ", " projekt ", " hallo ", " funktioniert ", " kasten ", " roter ", " dsgvo ", " konfidenz ", " worum ", " warum ", " sind "],
      fr: [" comment ", " signifie ", " projet ", " bonjour ", " fonctionne ", " encadre ", " rouge ", " rgpd ", " confiance ", " quel ", " pourquoi ", " salut ", " sont "],
      en: [" what ", " how ", " why ", " does ", " mean ", " means ", " project ", " hello ", " red box ", " explain ", " built "],
    };
    Object.keys(hints).forEach((lang) => {
      hints[lang].forEach((h) => {
        if (t.includes(h)) scores[lang] += 1;
      });
    });
    if (/[¿¡ñ]/.test(rawText.toLowerCase())) scores.es += 2;
    if (/[äöüß]/.test(rawText.toLowerCase())) scores.de += 2;
    if (/[çœ]|qu['’]|l['’]|d['’]|c['’]est/.test(rawText.toLowerCase())) scores.fr += 2;

    let best = fallbackLang;
    let bestScore = scores[fallbackLang] || 0;
    Object.keys(scores).forEach((lang) => {
      if (scores[lang] > bestScore) {
        bestScore = scores[lang];
        best = lang;
      }
    });
    return best;
  }

  /**
   * Match user question using whole-word tokens and weighted phrases so
   * short words never accidentally match inside unrelated words.
   */
  function findAnswer(query, lang) {
    const norm = normalize(query);
    const wordSet = new Set(norm.split(" ").filter(Boolean));
    let bestEntry = null;
    let bestScore = 0;

    KB.forEach((entry) => {
      let score = 0;
      // High weight for multi-word exact phrase hits
      (entry.phrases || []).forEach((ph) => {
        const nph = normalize(ph);
        if (nph && norm.includes(nph)) {
          score += nph.split(" ").length >= 3 ? 12 : 8;
        }
      });
      // Exact whole-word token matches (never partial substring accidents)
      (entry.words || []).forEach((w) => {
        const nw = normalize(w);
        if (nw && wordSet.has(nw)) {
          score += 3;
        }
      });
      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    });

    if (bestEntry && bestScore > 0) {
      const raw = bestEntry.answers[lang] || bestEntry.answers.en;
      return raw.replace(/\$\{M\.(\w+)\}/g, (_, key) =>
        M[key] !== undefined ? String(M[key]) : ""
      );
    }
    return UI[lang].fallback;
  }

  /** Format clean readable paragraphs and bold highlights without noisy symbols. */
  function formatReply(text) {
    // Interpolate live Databricks metric placeholders (e.g., ${M.total} -> 450)
    const hydrated = text.replace(/\$\{M\.(\w+)\}/g, (_, key) =>
      M[key] !== undefined ? String(M[key]) : ""
    );
    return hydrated
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br><br>");
  }

  /** Inject RosiBot stylesheet into document head. */
  function injectStyles() {
    const style = document.createElement("style");
    style.textContent = `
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
      .rb-launcher-title { font-weight: 700; font-size: 0.88rem; }
      .rb-launcher-langs {
        font-family: var(--font-mono, monospace);
        font-size: 0.66rem;
        color: #0D8A6A;
        font-weight: 600;
      }
      .rb-eyes { transform-origin: 40px 39px; animation: rbBlink 5.5s infinite; }
      @keyframes rbBlink {
        0%, 94%, 100% { transform: scaleY(1); }
        97% { transform: scaleY(0.12); }
      }
      .rb-antenna-orb { animation: rbGlow 2.4s ease-in-out infinite; }
      @keyframes rbGlow { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }

      .rb-drawer {
        position: fixed;
        right: 24px;
        bottom: 92px;
        width: min(430px, calc(100vw - 32px));
        max-height: min(650px, calc(100vh - 110px));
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
        padding: 13px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .rb-head-left { display: flex; align-items: center; gap: 10px; }
      .rb-name { font-weight: 700; font-size: 0.98rem; display: flex; align-items: center; gap: 6px; }
      .rb-status-dot { width: 7px; height: 7px; border-radius: 50%; background: #0D8A6A; display: inline-block; }
      .rb-sub { font-size: 0.74rem; color: #B4C0CB; }
      .rb-head-actions { display: flex; align-items: center; gap: 6px; }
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

      .rb-langbar {
        display: flex;
        gap: 6px;
        padding: 8px 14px;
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
        max-width: 92%;
        padding: 11px 14px;
        border-radius: 14px;
        font-size: 0.85rem;
        line-height: 1.55;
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
      .rb-msg.user {
        align-self: flex-end;
        background: #171D23;
        color: #FFFFFF;
        border-bottom-right-radius: 4px;
      }

      .rb-chips {
        padding: 8px 12px;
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
        font-size: 0.73rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.14s ease;
      }
      .rb-chip:hover {
        border-color: #0B6396;
        color: #0B6396;
        background: #E7F2F8;
      }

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

  /** Build the RosiBot DOM, bind per-language threads, and expose test/open hooks. */
  function init() {
    injectStyles();

    let currentLang = "en";
    let isOpen = false;

    // Isolated conversation history per language so each flag shows strictly one language
    const historyByLang = {
      en: [{ role: "bot", text: UI.en.welcome }],
      es: [{ role: "bot", text: UI.es.welcome }],
      de: [{ role: "bot", text: UI.de.welcome }],
      fr: [{ role: "bot", text: UI.fr.welcome }],
    };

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

    function renderMessages() {
      const items = historyByLang[currentLang] || [];
      msgBox.innerHTML = items
        .map((m) => `<div class="rb-msg ${m.role}">${formatReply(m.text)}</div>`)
        .join("");
      msgBox.scrollTop = msgBox.scrollHeight;
    }

    function appendMessage(role, text) {
      historyByLang[currentLang].push({ role, text });
      const div = document.createElement("div");
      div.className = `rb-msg ${role}`;
      div.innerHTML = formatReply(text);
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
      const detected = detectLanguage(q, currentLang);
      if (detected !== currentLang) {
        setLanguage(detected);
      }
      appendMessage("user", q);
      const reply = findAnswer(q, currentLang);
      setTimeout(() => appendMessage("bot", reply), 180);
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

    setLanguage("en");
    window.openRosiBot = () => toggleDrawer(true);
    window._rosibotFindAnswer = findAnswer;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
