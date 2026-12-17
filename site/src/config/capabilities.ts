/**
 * VERIFIED CAPABILITY REGISTRY — the single source of truth for public product claims.
 *
 * Every capability was verified against the LeadCommand implementation
 * (kindleops/rei-automation @ fa12ff7). See docs/product-capability-inventory.md for evidence.
 *
 * status:
 *   'production' — implemented, wired to real data, in use. May be claimed publicly.
 *   'rollout'    — implemented but gated/partial. May be mentioned only as "rolling out".
 *   'internal'   — internal tooling or shadow mode. NEVER rendered publicly.
 *   'planned'    — not built. NEVER rendered publicly.
 *
 * Pages and the product specialist must read from here via publicCapabilities().
 */
export type CapStatus = 'production' | 'rollout' | 'internal' | 'planned';
export type ModuleId = 'command-center' | 'inbox' | 'pipeline' | 'campaigns' | 'property-intelligence' | 'automation' | 'analytics' | 'platform';

export interface Capability {
  id: string;
  module: ModuleId;
  title: string;
  detail: string;
  status: CapStatus;
  evidence: string; // file path(s) in rei-automation — internal reference, never rendered
}

export const CAPABILITIES: Capability[] = [
  /* ---------------- Command center ---------------- */
  { id: 'cc-workspace', module: 'command-center', status: 'production', title: 'Composable multi-pane workspace',
    detail: 'Run the inbox, live conversation, deal intelligence, map, pipeline, and queue side by side in preset desks — Deal Desk, Comping, Buyer Match, Pipeline Flow, Market Command, and Closing Desk.',
    evidence: 'apps/dashboard/src/modules/inbox/InboxPage.tsx (workspace presets)' },
  { id: 'cc-palette', module: 'command-center', status: 'production', title: 'Command palette and keyboard grammar',
    detail: 'Press ⌘K to search sellers, properties, buyers, markets, and saved filters, or jump to any app with a single key.',
    evidence: 'src/modules/command-center/GlobalCommandOverlay.tsx, src/shared/command-grammar.ts' },
  { id: 'cc-home', module: 'command-center', status: 'production', title: 'Operational home briefing',
    detail: 'Focus list, new replies, campaign health, pipeline counts, market signals, calendar, live activity, and queue health in one view. A failed source shows as unavailable — never as a misleading zero.',
    evidence: 'src/views/home/HomeView.tsx, HomeModules.tsx' },
  { id: 'cc-notifications', module: 'command-center', status: 'production', title: 'Notification center',
    detail: 'Notifications across ten operational domains with severities, snooze, mute, bulk actions, quiet hours, and per-domain preferences. Watch any property, owner, or campaign.',
    evidence: 'src/modules/notifications/LeadCommandNotificationCenter.tsx; api lib/domain/notifications/*' },
  { id: 'cc-calendar', module: 'command-center', status: 'production', title: 'Operations calendar',
    detail: 'Month, week, day, and timeline views layering seller replies, follow-ups, campaigns, offers, contracts, closings, and manual tasks.',
    evidence: 'src/views/calendar, /api/cockpit/calendar/*' },
  { id: 'cc-mobile', module: 'command-center', status: 'production', title: 'Purpose-built mobile app',
    detail: 'An installable mobile app with a pinned app dock, swipeable conversation cards, and dedicated mobile views for deal intelligence, pipeline, campaigns, the calendar, and the queue.',
    evidence: 'manifest.webmanifest, sw.js, src/modules/mobile/*' },

  /* ---------------- Inbox ---------------- */
  { id: 'ib-smart', module: 'inbox', status: 'production', title: 'Smart inboxes',
    detail: 'Conversations sorted automatically into Priority, New Replies, Needs Review, Waiting, Follow Up, Cold, Snoozed, Scheduled, Dead, and Suppressed — with server-side counts.',
    evidence: 'src/modules/inbox/components/InboxSidebar.tsx; /api/cockpit/inbox/counts' },
  { id: 'ib-classify', module: 'inbox', status: 'production', title: 'Seller reply intelligence',
    detail: 'Every inbound reply is classified into one of more than 70 seller intents — from owner confirmation and asking price to probate, tenant-occupied, and opt-out — in English and Spanish.',
    evidence: 'apps/api/src/lib/domain/classification/classify.js, inbound-intent-ontology.js (77 intents)' },
  { id: 'ib-context', module: 'inbox', status: 'production', title: 'Property context beside every thread',
    detail: 'Each conversation sits next to its property, owner, phone, valuation, distress signals, and activity timeline — no tab switching.',
    evidence: 'src/modules/deal-intelligence/DealIntelligence25Panel.tsx' },
  { id: 'ib-compose', module: 'inbox', status: 'production', title: 'Template-aware composer',
    detail: 'Recommended replies rendered with the thread’s variables, a template library by language and use case, plus send now, queue, or schedule for the seller’s local window.',
    evidence: 'Inbox composer; /api/cockpit/inbox/send-now, queue-reply, schedule-reply' },
  { id: 'ib-actions', module: 'inbox', status: 'production', title: 'Thread operations',
    detail: 'Star, pin, snooze, archive, suppress, change stage, and run bulk follow-ups — with a confirmation step on stage changes.',
    evidence: 'InboxPage.tsx thread actions; lead-state patch endpoint' },
  { id: 'ib-ai-draft', module: 'inbox', status: 'internal', title: 'AI drafted replies',
    detail: 'LLM rewording of approved replies runs in shadow mode only.',
    evidence: 'natural-response-engine.js (shadow)' },

  /* ---------------- Pipeline ---------------- */
  { id: 'pl-lifecycle', module: 'pipeline', status: 'production', title: 'Ten-stage acquisition lifecycle',
    detail: 'Ownership check, interest, asking price, condition, offer, formal contract, disposition, under contract with buyer, escrow, closed — the same model drives the inbox, pipeline, map, and analytics.',
    evidence: 'src/domain/lead-state/universal-lead-state-registry.ts' },
  { id: 'pl-state', module: 'pipeline', status: 'production', title: 'Status, temperature, disposition, contactability',
    detail: 'Every lead carries an operational status, a temperature, a disposition, and a contactability state. Opted-out, DNC-flagged, and invalid numbers block sending automatically.',
    evidence: 'universal-lead-state-registry.ts CONTACTABILITY_META.blocksSend' },
  { id: 'pl-board', module: 'pipeline', status: 'production', title: 'Opportunity board',
    detail: 'A stage board with scopes for active, needs attention, dead, suppressed, and closed, plus filter and sort builders, saved views, and a card designer.',
    evidence: 'src/views/pipeline/*; /api/cockpit/pipeline' },
  { id: 'pl-entity', module: 'pipeline', status: 'production', title: 'Entity graph',
    detail: 'Search and traverse properties, owners, people, phones, organizations, markets, and ZIP codes as one connected graph, and contact the best eligible person for a property.',
    evidence: 'src/modules/entity-graph/*; /api/cockpit/entity-graph/*' },
  { id: 'pl-closing', module: 'pipeline', status: 'internal', title: 'Contract-to-close automation',
    detail: 'Closing desk runs as a read-only shadow build.',
    evidence: 'views/closing-desk/AUDIT.md' },

  /* ---------------- Campaigns ---------------- */
  { id: 'cp-targeting', module: 'campaigns', status: 'production', title: 'Precision targeting',
    detail: 'Build audiences across property, owner, prospect, phone quality, outreach rules, and sender coverage, with ranges, dates, and any-of operators.',
    evidence: 'src/views/campaign-command/*; campaign-field-catalog.js' },
  { id: 'cp-waterfall', module: 'campaigns', status: 'production', title: 'Eligibility waterfall',
    detail: 'Before launch, see exactly who will be reached and why everyone else won’t: suppressed, opted out, wrong number, no clean phone, no sender coverage, cooldown, duplicate, and more.',
    evidence: '/api/cockpit/campaigns/preview-targets' },
  { id: 'cp-lifecycle', module: 'campaigns', status: 'production', title: 'Campaign lifecycle control',
    detail: 'Activate, schedule, pause, resume, complete, clone, and archive campaigns, with health, pacing, cost, and funnel tracking.',
    evidence: 'lib/domain/campaigns/* state machine' },
  { id: 'cp-routing', module: 'campaigns', status: 'production', title: 'Health-gated sender routing',
    detail: 'Sticky number rotation per recipient with area-code matching, per-number daily limits and send windows. Only healthy numbers send, and a market never silently borrows another market’s numbers.',
    evidence: 'lib/domain/routing/choose-textgrid-number.js; lib/domain/delivery/sender-health.js' },
  { id: 'cp-multilingual', module: 'campaigns', status: 'production', title: 'Multilingual template routing',
    detail: 'Templates are routed by the seller’s language from a governed catalog, with no silent fallback to English.',
    evidence: 'templates/canonical-language-adapter.js' },
  { id: 'cp-delivery', module: 'campaigns', status: 'production', title: 'Delivery tracking and reconciliation',
    detail: 'Carrier delivery receipts are reconciled against every send, with failure taxonomy and automatic suppression of unsubscribed numbers.',
    evidence: 'lib/flows/handle-textgrid-delivery.js; delivery-receipt-reconcile.js' },
  { id: 'cp-email', module: 'campaigns', status: 'rollout', title: 'Email outreach',
    detail: 'Email templates, threads, drafts, and sending with suppression.',
    evidence: 'lib/email/*, /email-command (send gated)' },
  { id: 'cp-voice', module: 'campaigns', status: 'planned', title: 'Voice, ringless voicemail, direct mail', detail: 'Not built.', evidence: 'enum only' },

  /* ---------------- Property intelligence ---------------- */
  { id: 'pi-map', module: 'property-intelligence', status: 'production', title: 'Operational map',
    detail: 'A vector map of your properties with intelligence modes for acquisition radar, opportunity heat, buyer demand, comps, live execution, and territory scans.',
    evidence: 'src/views/map/InboxCommandMap.tsx (MapLibre GL)' },
  { id: 'pi-filters', module: 'property-intelligence', status: 'production', title: 'Master filters',
    detail: 'Quick filters and a rule-group expression builder — high equity, 2–4 units, 5+ units, SMS-eligible, portfolio owners — saved and reused across the map and campaigns.',
    evidence: 'views/map/master-filters/*; lib/domain/map-filters/*' },
  { id: 'pi-dossier', module: 'property-intelligence', status: 'production', title: 'Property dossier',
    detail: 'Owner, phone, valuation and debt, sale and recording history, physical profile, distress flags, Street View, and the full activity timeline for every property.',
    evidence: 'DealIntelligence25Panel.tsx; src/modules/properties/*' },
  { id: 'pi-score', module: 'property-intelligence', status: 'production', title: 'Acquisition scoring and offer stack',
    detail: 'A deterministic acquisition score with a cash offer, minimum, assignment fee, investor ceiling, and strategy fit for cash, subject-to, seller finance, and novation.',
    evidence: 'apps/api/src/lib/acquisition/*; property_acquisition_scores' },
  { id: 'pi-comps', module: 'property-intelligence', status: 'production', title: 'Comp intelligence',
    detail: 'Scored sold comps with accepted and rejected evidence, a valuation range, a strategy matrix, and a scenario lab.',
    evidence: 'lib/domain/comp-intelligence/*; src/views/comp-intelligence/*' },
  { id: 'pi-buyers', module: 'property-intelligence', status: 'production', title: 'Buyer matching',
    detail: 'Buyers ranked by proximity-weighted purchase history around each property, with a buyer directory, purchase feed, and shortlist.',
    evidence: 'lib/intel/buyer-match-engine.js; get_buyer_match_candidates RPC' },
  { id: 'pi-skip', module: 'property-intelligence', status: 'planned', title: 'Skip tracing', detail: 'No provider integrated.', evidence: 'none' },
  { id: 'pi-census', module: 'property-intelligence', status: 'internal', title: 'Per-property census', detail: 'Mock data.', evidence: 'censusData.ts TODO' },

  /* ---------------- Automation ---------------- */
  { id: 'au-engine', module: 'automation', status: 'production', title: 'Reply-driven stage progression',
    detail: 'Deterministic stage engines read each classified reply and recommend the next stage, follow-up timing, and template — across ownership, interest, and asking price.',
    evidence: 'lib/domain/seller-flow/stage*-engine.js; resolve-seller-stage-transition.js' },
  { id: 'au-human', module: 'automation', status: 'production', title: 'Human review where it matters',
    detail: 'Offers and negotiation are never sent automatically. They are prepared and queued for an operator to approve.',
    evidence: 'stage5 engine: offers queued for review' },
  { id: 'au-guards', module: 'automation', status: 'production', title: 'Guardrails on every send',
    detail: 'Opt-out, suppression, wrong-number, duplicate, quiet-hours, and kill-switch checks run immediately before every message leaves the queue.',
    evidence: 'lib/domain/queue/block-send-at-compliance.js; system_control brakes' },
  { id: 'au-quiet', module: 'automation', status: 'production', title: 'Local quiet hours, fail-closed',
    detail: 'Messages only send between 8 AM and 9 PM in the property’s local time zone. If the time zone can’t be resolved, the message waits.',
    evidence: 'lib/domain/campaigns/contact-window-timezone.js; contact-window-deferral.js' },
  { id: 'au-optout', module: 'automation', status: 'production', title: 'Opt-out enforcement',
    detail: 'STOP and “any reasonable means” opt-outs are detected, pending messages are cancelled, the number is suppressed, and no reply is ever generated afterwards.',
    evidence: 'classify.js; compliance-handler.js; sms_suppression_list' },
  { id: 'au-waterfall', module: 'automation', status: 'production', title: 'Contact resolution waterfall',
    detail: 'A wrong number doesn’t end the opportunity — LeadCommand moves to the next eligible contact for the property.',
    evidence: 'contact-resolution-waterfall.js' },
  { id: 'au-studio', module: 'automation', status: 'rollout', title: 'Visual workflow studio',
    detail: 'A visual canvas of triggers, waits, conditions, guards, and actions with dry-run preview and analytics.',
    evidence: 'src/views/workflow-studio/v2/*; live sends disabled by default' },
  { id: 'au-ai-negotiate', module: 'automation', status: 'internal', title: 'AI negotiation', detail: 'Shadow / dry-run only.', evidence: 'acquisition-brain/* shadow' },

  /* ---------------- Analytics ---------------- */
  { id: 'an-warroom', module: 'analytics', status: 'production', title: 'Operations war room',
    detail: 'Sent, delivered, replies, positive replies, opt-out rate, cost per reply, and cost per positive — by state, market, sender, and template, with every metric traced to its source.',
    evidence: 'MetricsWarRoom.tsx; /api/cockpit/metrics/war-room (source_audit)' },
  { id: 'an-funnel', module: 'analytics', status: 'production', title: 'Offer funnel',
    detail: 'Offers created and sent, contracts sent and executed, closings, and projected revenue over time.',
    evidence: 'war-room-service.js' },
  { id: 'an-templates', module: 'analytics', status: 'production', title: 'Template intelligence',
    detail: 'Reply, positive, and opt-out rates per template, with recommendations on which to scale and which to retire.',
    evidence: 'template-intelligence-service.js' },
  { id: 'an-senders', module: 'analytics', status: 'production', title: 'Sender fleet health',
    detail: 'Delivery and reply performance per number and market, with failure taxonomy.',
    evidence: 'Queue → Sender Fleet; textgrid-sender-health.js' },

  /* ---------------- Platform ---------------- */
  { id: 'pf-realtime', module: 'platform', status: 'production', title: 'Realtime', detail: 'Live updates for the inbox, queue, and workflows.', evidence: 'Supabase realtime channels' },
  { id: 'pf-teams', module: 'platform', status: 'planned', title: 'Team roles and permissions', detail: 'Not built.', evidence: 'no RBAC' },
  { id: 'pf-billing', module: 'platform', status: 'planned', title: 'Self-serve billing', detail: 'Not built.', evidence: 'no Stripe code' },
  { id: 'pf-dnc', module: 'platform', status: 'planned', title: 'Federal DNC scrubbing', detail: 'Not built.', evidence: 'data field only' },
];

export const publicCapabilities = (module?: ModuleId) =>
  CAPABILITIES.filter((c) => (c.status === 'production' || c.status === 'rollout') && (!module || c.module === module));

/** Integrations verified in the implementation. Only 'production' may be shown as available. */
export const INTEGRATIONS = [
  { name: 'TextGrid', role: 'SMS delivery', status: 'production' as CapStatus },
  { name: 'Brevo', role: 'Email delivery', status: 'rollout' as CapStatus },
  { name: 'DocuSign', role: 'Contract e-signature', status: 'rollout' as CapStatus },
  { name: 'Google Street View', role: 'Property imagery', status: 'production' as CapStatus },
  { name: 'Podio', role: 'Legacy CRM sync', status: 'rollout' as CapStatus },
  { name: 'Discord', role: 'Operator alerts', status: 'internal' as CapStatus },
];
