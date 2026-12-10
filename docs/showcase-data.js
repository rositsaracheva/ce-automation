// Auto-generated from live Databricks Gold views (`workspace.nordic_nest_gold`)
window.NORDIC_NEST_DATA = {
  "kpis": {
    "total_emails_processed": 450,
    "total_automated": 299,
    "total_full_auto": 41,
    "total_auto_with_audit": 258,
    "total_manual_review": 151,
    "total_gdpr_guardrail_overrides": 22,
    "total_urgent_tickets": 119,
    "automation_rate": 0.6644,
    "full_auto_rate": 0.0911,
    "manual_review_rate": 0.3356,
    "avg_confidence_score": 85.92,
    "avg_sentiment_score": -0.101,
    "category_accuracy_rate": 0.98,
    "customer_id_accuracy_rate": 1.0,
    "language_accuracy_rate": 0.9911,
    "avg_llm_latency_ms": 8354.0,
    "total_tokens_consumed": 2208867,
    "total_estimated_cost_usd": 0.5449,
    "total_agent_hours_saved": 36.17
  },
  "categories": [
    {
      "category": "ORDER_STATUS",
      "full_auto": 23,
      "auto_audit": 50,
      "manual_review": 9,
      "total": 82,
      "avg_conf": 90.9
    },
    {
      "category": "RETURN_REFUND",
      "full_auto": 10,
      "auto_audit": 50,
      "manual_review": 15,
      "total": 75,
      "avg_conf": 86.8
    },
    {
      "category": "DAMAGED_ITEM",
      "full_auto": 0,
      "auto_audit": 39,
      "manual_review": 31,
      "total": 70,
      "avg_conf": 79.8
    },
    {
      "category": "PRODUCT_INQUIRY",
      "full_auto": 1,
      "auto_audit": 46,
      "manual_review": 17,
      "total": 64,
      "avg_conf": 85.8
    },
    {
      "category": "MISSING_ITEM",
      "full_auto": 0,
      "auto_audit": 30,
      "manual_review": 12,
      "total": 42,
      "avg_conf": 83.5
    },
    {
      "category": "BILLING_PROMO",
      "full_auto": 7,
      "auto_audit": 25,
      "manual_review": 3,
      "total": 35,
      "avg_conf": 89.5
    },
    {
      "category": "ADDRESS_CHANGE",
      "full_auto": 0,
      "auto_audit": 14,
      "manual_review": 16,
      "total": 30,
      "avg_conf": 82.7
    },
    {
      "category": "GDPR_REQUEST",
      "full_auto": 0,
      "auto_audit": 0,
      "manual_review": 22,
      "total": 22,
      "avg_conf": 97.5
    },
    {
      "category": "B2B_WHOLESALE",
      "full_auto": 0,
      "auto_audit": 0,
      "manual_review": 16,
      "total": 16,
      "avg_conf": 79.9
    },
    {
      "category": "COMPLAINT_OTHER",
      "full_auto": 0,
      "auto_audit": 4,
      "manual_review": 10,
      "total": 14,
      "avg_conf": 77.3
    }
  ],
  "confidence_bins": [
    {
      "bin_start": 45.0,
      "routing_decision": "MANUAL_REVIEW",
      "cnt": 1
    },
    {
      "bin_start": 55.0,
      "routing_decision": "MANUAL_REVIEW",
      "cnt": 2
    },
    {
      "bin_start": 60.0,
      "routing_decision": "MANUAL_REVIEW",
      "cnt": 33
    },
    {
      "bin_start": 65.0,
      "routing_decision": "MANUAL_REVIEW",
      "cnt": 9
    },
    {
      "bin_start": 70.0,
      "routing_decision": "MANUAL_REVIEW",
      "cnt": 22
    },
    {
      "bin_start": 75.0,
      "routing_decision": "MANUAL_REVIEW",
      "cnt": 30
    },
    {
      "bin_start": 80.0,
      "routing_decision": "MANUAL_REVIEW",
      "cnt": 32
    },
    {
      "bin_start": 85.0,
      "routing_decision": "AUTO_WITH_AUDIT",
      "cnt": 79
    },
    {
      "bin_start": 90.0,
      "routing_decision": "AUTO_WITH_AUDIT",
      "cnt": 179
    },
    {
      "bin_start": 95.0,
      "routing_decision": "AUTO_EXECUTED",
      "cnt": 41
    },
    {
      "bin_start": 95.0,
      "routing_decision": "MANUAL_REVIEW",
      "cnt": 22
    }
  ],
  "languages": [
    {
      "detected_language": "en",
      "language_name": "English",
      "email_count": 154,
      "full_auto_count": 12,
      "auto_audit_count": 104,
      "manual_review_count": 38,
      "automation_rate": 0.7532,
      "avg_confidence_score": 87.92,
      "category_accuracy_rate": 0.9675,
      "avg_llm_latency_ms": 7704.0
    },
    {
      "detected_language": "es",
      "language_name": "Spanish",
      "email_count": 96,
      "full_auto_count": 8,
      "auto_audit_count": 54,
      "manual_review_count": 34,
      "automation_rate": 0.6458,
      "avg_confidence_score": 84.38,
      "category_accuracy_rate": 0.9688,
      "avg_llm_latency_ms": 8625.0
    },
    {
      "detected_language": "de",
      "language_name": "German",
      "email_count": 75,
      "full_auto_count": 6,
      "auto_audit_count": 39,
      "manual_review_count": 30,
      "automation_rate": 0.6,
      "avg_confidence_score": 85.0,
      "category_accuracy_rate": 0.9867,
      "avg_llm_latency_ms": 8547.0
    },
    {
      "detected_language": "sv",
      "language_name": "Swedish",
      "email_count": 69,
      "full_auto_count": 7,
      "auto_audit_count": 32,
      "manual_review_count": 30,
      "automation_rate": 0.5652,
      "avg_confidence_score": 84.04,
      "category_accuracy_rate": 1.0,
      "avg_llm_latency_ms": 9108.0
    },
    {
      "detected_language": "fr",
      "language_name": "French",
      "email_count": 56,
      "full_auto_count": 8,
      "auto_audit_count": 29,
      "manual_review_count": 19,
      "automation_rate": 0.6607,
      "avg_confidence_score": 86.61,
      "category_accuracy_rate": 1.0,
      "avg_llm_latency_ms": 8488.0
    }
  ],
  "sentiment_matrix": [
    {
      "category": "DAMAGED_ITEM",
      "sentiment": "NEGATIVE",
      "email_count": 61
    },
    {
      "category": "RETURN_REFUND",
      "sentiment": "NEUTRAL",
      "email_count": 55
    },
    {
      "category": "ORDER_STATUS",
      "sentiment": "NEUTRAL",
      "email_count": 51
    },
    {
      "category": "PRODUCT_INQUIRY",
      "sentiment": "NEUTRAL",
      "email_count": 41
    },
    {
      "category": "ORDER_STATUS",
      "sentiment": "NEGATIVE",
      "email_count": 28
    },
    {
      "category": "PRODUCT_INQUIRY",
      "sentiment": "POSITIVE",
      "email_count": 23
    },
    {
      "category": "MISSING_ITEM",
      "sentiment": "NEGATIVE",
      "email_count": 23
    },
    {
      "category": "ADDRESS_CHANGE",
      "sentiment": "NEUTRAL",
      "email_count": 22
    },
    {
      "category": "GDPR_REQUEST",
      "sentiment": "NEUTRAL",
      "email_count": 22
    },
    {
      "category": "MISSING_ITEM",
      "sentiment": "NEUTRAL",
      "email_count": 19
    },
    {
      "category": "BILLING_PROMO",
      "sentiment": "NEGATIVE",
      "email_count": 18
    },
    {
      "category": "RETURN_REFUND",
      "sentiment": "NEGATIVE",
      "email_count": 16
    },
    {
      "category": "BILLING_PROMO",
      "sentiment": "NEUTRAL",
      "email_count": 13
    },
    {
      "category": "COMPLAINT_OTHER",
      "sentiment": "NEGATIVE",
      "email_count": 10
    },
    {
      "category": "B2B_WHOLESALE",
      "sentiment": "POSITIVE",
      "email_count": 8
    },
    {
      "category": "ADDRESS_CHANGE",
      "sentiment": "NEGATIVE",
      "email_count": 8
    },
    {
      "category": "B2B_WHOLESALE",
      "sentiment": "NEUTRAL",
      "email_count": 8
    },
    {
      "category": "DAMAGED_ITEM",
      "sentiment": "FRUSTRATED",
      "email_count": 7
    },
    {
      "category": "COMPLAINT_OTHER",
      "sentiment": "FRUSTRATED",
      "email_count": 4
    },
    {
      "category": "ORDER_STATUS",
      "sentiment": "POSITIVE",
      "email_count": 3
    },
    {
      "category": "BILLING_PROMO",
      "sentiment": "POSITIVE",
      "email_count": 3
    },
    {
      "category": "RETURN_REFUND",
      "sentiment": "POSITIVE",
      "email_count": 2
    },
    {
      "category": "RETURN_REFUND",
      "sentiment": "FRUSTRATED",
      "email_count": 2
    },
    {
      "category": "DAMAGED_ITEM",
      "sentiment": "NEUTRAL",
      "email_count": 2
    },
    {
      "category": "BILLING_PROMO",
      "sentiment": "FRUSTRATED",
      "email_count": 1
    }
  ],
  "product_hotspots": [
    {
      "product_id": "NNH-018",
      "product_name": "Bergen Linen Drum Lampshade",
      "product_category": "Lighting",
      "is_fragile": false,
      "support_ticket_count": 36,
      "damaged_item_tickets": 10,
      "return_refund_tickets": 5,
      "avg_sentiment_score": -0.118
    },
    {
      "product_id": "NNH-001",
      "product_name": "Solvik Stonewashed Linen Duvet Cover",
      "product_category": "Bedding & Linens",
      "is_fragile": false,
      "support_ticket_count": 35,
      "damaged_item_tickets": 2,
      "return_refund_tickets": 6,
      "avg_sentiment_score": 0.083
    },
    {
      "product_id": "NNH-009",
      "product_name": "Aarhus Matte Stoneware Dinner Plate",
      "product_category": "Tableware & Ceramics",
      "is_fragile": true,
      "support_ticket_count": 32,
      "damaged_item_tickets": 5,
      "return_refund_tickets": 3,
      "avg_sentiment_score": -0.047
    },
    {
      "product_id": "NNH-039",
      "product_name": "Solvang Hand-Thrown Ceramic Vase",
      "product_category": "Living Room Decor",
      "is_fragile": true,
      "support_ticket_count": 27,
      "damaged_item_tickets": 6,
      "return_refund_tickets": 5,
      "avg_sentiment_score": -0.106
    },
    {
      "product_id": "NNH-011",
      "product_name": "Odense Stoneware Mug Set of 4",
      "product_category": "Tableware & Ceramics",
      "is_fragile": true,
      "support_ticket_count": 27,
      "damaged_item_tickets": 5,
      "return_refund_tickets": 4,
      "avg_sentiment_score": -0.057
    },
    {
      "product_id": "NNH-005",
      "product_name": "Nordkapp Linen Duvet Cover",
      "product_category": "Bedding & Linens",
      "is_fragile": false,
      "support_ticket_count": 25,
      "damaged_item_tickets": 0,
      "return_refund_tickets": 4,
      "avg_sentiment_score": 0.173
    },
    {
      "product_id": "NNH-007",
      "product_name": "Vesterøy Linen Pillowcase",
      "product_category": "Bedding & Linens",
      "is_fragile": false,
      "support_ticket_count": 21,
      "damaged_item_tickets": 0,
      "return_refund_tickets": 6,
      "avg_sentiment_score": 0.118
    },
    {
      "product_id": "NNH-043",
      "product_name": "Stavanger Sculptural Ceramic Object",
      "product_category": "Living Room Decor",
      "is_fragile": true,
      "support_ticket_count": 20,
      "damaged_item_tickets": 7,
      "return_refund_tickets": 5,
      "avg_sentiment_score": -0.225
    }
  ],
  "examples": [
    {
      "email_id": "EML-2026-0021",
      "received_at": "2026-01-30T04:55:10+00:00",
      "sender_name": "Antoine Rousseau",
      "sender_email": "antoine.rousseau1980@orange.fr",
      "subject": "Demande d'accès à mes données personnelles (Article 15 RGPD)",
      "body": "Bonjour,\n\nConformément à l'article 15 du RGPD, je souhaite obtenir une copie de l'ensemble des données personnelles que vous détenez à mon sujet, y compris l'historique de mes commandes, mes coordonnées et toute autre information me concernant.\n\nMerci de me faire parvenir ces éléments dans les meilleurs délais.\n\nCordialement,\nAntoine Rousseau",
      "is_existing_customer": true,
      "matched_customer_id": "CUST-0278",
      "customer_country": "France",
      "loyalty_tier": "STANDARD",
      "related_order_id": null,
      "detected_language": "fr",
      "category": "GDPR_REQUEST",
      "is_urgent": false,
      "sentiment": "NEUTRAL",
      "sentiment_score": 0.0,
      "confidence_score": 98.0,
      "routing_decision": "MANUAL_REVIEW",
      "guardrail_override": true,
      "guardrail_reason": "Compliance guardrail: GDPR_REQUEST requires human DPO verification (overrode 98.0% AI confidence)",
      "recommended_action": "ESCALATE_GDPR_DPO",
      "recommended_reply": "Bonjour Monsieur Rousseau,\n\nNous avons bien reçu votre demande d'accès à vos données personnelles au titre de l'article 15 du RGPD. Celle-ci a été transmise à notre Délégué à la Protection des Données (DPO) pour traitement.\n\nNous pourrons être amenés à vérifier votre identité avant de vous communiquer les informations demandées. Vous recevrez une réponse dans les délais prévus par la réglementation applicable.\n\nCordialement,\nService Client Nordic Nest Home",
      "llm_latency_ms": 7114,
      "assigned_team": "GDPR_DPO",
      "label": "French · GDPR Override",
      "language_name": "French"
    },
    {
      "email_id": "EML-2026-0028",
      "received_at": "2026-02-05T17:41:00+00:00",
      "sender_name": "Lucía Fernández",
      "sender_email": "lucia.fernandez91890@gmail.com",
      "subject": "Vela dañada en el pedido ORD-2026-00071",
      "body": "Hola,\n\nAcabo de recibir mi pedido ORD-2026-00071 y una de las velas Havn Smoked Cedar ha llegado con el vaso roto. Hay trozos de cristal dentro de la caja. ¿Podéis enviarme una unidad de repuesto?\n\nGracias,\nLucía Fernández",
      "is_existing_customer": true,
      "matched_customer_id": "CUST-0713",
      "customer_country": "Spain",
      "loyalty_tier": "STANDARD",
      "related_order_id": "ORD-2026-00071",
      "detected_language": "es",
      "category": "DAMAGED_ITEM",
      "is_urgent": true,
      "sentiment": "NEGATIVE",
      "sentiment_score": -0.45,
      "confidence_score": 92.0,
      "routing_decision": "AUTO_WITH_AUDIT",
      "guardrail_override": false,
      "guardrail_reason": null,
      "recommended_action": "ISSUE_REPLACEMENT",
      "recommended_reply": "Hola Lucía,\n\nLamentamos mucho que la vela Havn Smoked Cedar de tu pedido ORD-2026-00071 haya llegado con el vaso roto. Entendemos que los fragmentos de cristal son un riesgo, así que, por favor, no manipules el contenido sin protección y desecha la caja con cuidado.\n\nVamos a gestionar el envío de una unidad de repuesto. Para completar la incidencia, ¿podrías adjuntarnos una foto de la vela dañada y del embalaje? Así podremos tramitarlo lo antes posible.\n\nGracias por avisarnos y disculpa las molestias.\nEquipo de Nordic Nest Home",
      "llm_latency_ms": 7803,
      "assigned_team": "AI_QA_AUDIT",
      "label": "Spanish · Urgent Damaged Item",
      "language_name": "Spanish"
    },
    {
      "email_id": "EML-2026-0029",
      "received_at": "2026-02-06T19:37:00+00:00",
      "sender_name": "Oliver Chapman",
      "sender_email": "oliver.chapman93@yahoo.co.uk",
      "subject": "Will order ORD-2026-00115 arrive before the weekend?",
      "body": "Hi,\n\nI ordered the Bergen Arched Wall Mirror (ORD-2026-00115) and I'm hosting a dinner party this Saturday. Could you let me know if it's likely to arrive before then? I'd like to have it up on the wall in time.\n\nThanks,\nOliver Chapman",
      "is_existing_customer": true,
      "matched_customer_id": "CUST-0511",
      "customer_country": "United Kingdom",
      "loyalty_tier": "STANDARD",
      "related_order_id": "ORD-2026-00115",
      "detected_language": "en",
      "category": "ORDER_STATUS",
      "is_urgent": true,
      "sentiment": "NEUTRAL",
      "sentiment_score": 0.1,
      "confidence_score": 98.0,
      "routing_decision": "AUTO_EXECUTED",
      "guardrail_override": false,
      "guardrail_reason": null,
      "recommended_action": "SEND_TRACKING_UPDATE",
      "recommended_reply": "Hi Oliver,\n\nThank you for reaching out. Good news — our records show that order ORD-2026-00115 for the Bergen Arched Wall Mirror has been marked as delivered. The UPS tracking number is UPS20260011563.\n\nIf you have not yet received the parcel, please check with UPS using that tracking number or reply to this email and we will be happy to help further.\n\nKind regards,\nNordic Nest Home Customer Care",
      "llm_latency_ms": 7820,
      "assigned_team": "AI_AUTONOMOUS",
      "label": "English · Full Auto",
      "language_name": "English"
    },
    {
      "email_id": "EML-2026-0010",
      "received_at": "2026-01-15T22:33:26+00:00",
      "sender_name": "Freja Holm",
      "sender_email": "freja.holm55@maison-clair.fr",
      "subject": "Förfrågan om B2B-katalog och tygprover",
      "body": "Hej,\n\nJag är arkitekt och letar efter leverantörer av textilier och inredning till ett pågående projekt. Skulle ni kunna skicka er B2B-katalog samt tygprover? Jag är också intresserad av att veta om ni erbjuder netto-30 villkor. Ser fram emot att höra från er.\n\nVänliga hälsningar\nFreja Holm",
      "is_existing_customer": false,
      "matched_customer_id": null,
      "customer_country": "Prospect / Unregistered",
      "loyalty_tier": "PROSPECT",
      "related_order_id": null,
      "detected_language": "sv",
      "category": "B2B_WHOLESALE",
      "is_urgent": false,
      "sentiment": "POSITIVE",
      "sentiment_score": 0.45,
      "confidence_score": 78.0,
      "routing_decision": "MANUAL_REVIEW",
      "guardrail_override": false,
      "guardrail_reason": null,
      "recommended_action": "FORWARD_TO_B2B_SALES",
      "recommended_reply": "Hej Freja,\n\nTack för ditt meddelande och för att du har hört av dig till Nordic Nest Home. Vad roligt att du överväger våra textilier och inredningsprodukter till ditt pågående projekt.\n\nDin förfrågan gäller B2B-katalog, tygprover samt eventuella netto-30-villkor, och vi har därför vidarebefordrat den till vårt B2B-team som hanterar arkitekt- och projektförfrågningar. De kommer att återkomma till dig med relevant underlag, information om prover och vilka betalningsvillkor vi kan erbjuda.\n\nHar du samtidigt specifika produktkategorier eller material du är särskilt intresserad av får du gärna svara på detta mejl så kan vi säkerställa att du får rätt prover och information.\n\nVänliga hälsningar\nNordic Nest Home Kundservice",
      "llm_latency_ms": 4944,
      "assigned_team": "B2B_SALES",
      "label": "Swedish · Low Conf. Manual",
      "language_name": "Swedish"
    },
    {
      "email_id": "EML-2026-0002",
      "received_at": "2026-01-05T04:22:52+00:00",
      "sender_name": "Hannah Richter",
      "sender_email": "hannah.richter34@studio-nord.eu",
      "subject": "Frage zu Maßen und Pflege der Leinenbettwäsche",
      "body": "Hallo liebes Team,\n\nich interessiere mich für Ihre Leinenbettwäsche und würde gerne wissen, welche genauen Maße die Deckenbezüge in Größe 200x200 cm haben und ob diese bei 60 Grad waschbar ist. Außerdem wäre es super, wenn Sie mir sagen könnten, ob der Stoff OEKO-TEX-zertifiziert ist. Vielen Dank im Voraus!\n\nViele Grüße\nHannah Richter",
      "is_existing_customer": false,
      "matched_customer_id": null,
      "customer_country": "Prospect / Unregistered",
      "loyalty_tier": "PROSPECT",
      "related_order_id": null,
      "detected_language": "de",
      "category": "PRODUCT_INQUIRY",
      "is_urgent": false,
      "sentiment": "NEUTRAL",
      "sentiment_score": 0.15,
      "confidence_score": 88.0,
      "routing_decision": "AUTO_WITH_AUDIT",
      "guardrail_override": false,
      "guardrail_reason": null,
      "recommended_action": "ANSWER_PRODUCT_FAQ",
      "recommended_reply": "Hallo Frau Richter,\n\nvielen Dank für Ihr Interesse an unserer Leinenbettwäsche. Für Deckenbezüge in der Größe 200x200 cm kommen insbesondere der Solvik Stonewashed Linen Duvet Cover (NNH-001) aus 100 % europäischem Flachsleinen sowie der Nordkapp Linen Duvet Cover (NNH-005) aus 100 % stonewashed belgischem Leinen infrage.\n\nDie genauen Maße, die Waschbarkeit bei 60 °C und eine mögliche OEKO-TEX-Zertifizierung prüfen wir gerne verbindlich für Sie. Bitte geben Sie uns kurz Bescheid, welches Modell Sie bevorzugen, damit wir Ihnen die passenden Produktdetails zusenden können.\n\nViele Grüße\nIhr Nordic Nest Home Team",
      "llm_latency_ms": 6850,
      "assigned_team": "AI_QA_AUDIT",
      "label": "German · Unregistered Prospect",
      "language_name": "German"
    }
  ]
};
