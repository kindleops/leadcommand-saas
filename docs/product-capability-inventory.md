# LeadCommand — Verified Product Capability Inventory

**Source audited:** `kindleops/rei-automation` @ `fa12ff7` (default branch, shallow clone, 2026-12-17). Implementation was read directly (routes, domain modules, migrations), not just docs.
**Machine-readable registry:** `site/src/config/capabilities.ts`. The website and the product specialist render claims **only** from that registry. If a claim isn't there with status `production` (or `rollout`, labelled as such), it can't appear publicly.

Status key: **PRODUCTION** (wired and in use) · **ROLLOUT** (built but gated or partial) · **INTERNAL** (shadow mode, diagnostics, ops tooling) · **PLANNED** (absent or enum only).

## Platform shape
- `apps/dashboard`: React 18 + Vite + MapLibre operator cockpit. Branded "NEXUS" in the UI, "LeadCommand Ops" on the login screen. 19 registered apps.
- `apps/api`: Next.js 14 API, 296 routes, about 827 library files.
- Production: Cloudflare Worker `lead-command-production` plus a Container at `ops.leadcommand.ai`, backed by Supabase Postgres.
- 3 production crons run on Cloudflare: queue send lane every minute, seller-state reconcile every 5 minutes, delivery recovery every 5 minutes.

## Capability matrix

| Area | Capability | Status | Evidence |
|---|---|---|---|
| Command center | Multi-pane workspace presets (Deal Desk, Comping, Buyer Match, Pipeline Flow, Market Command, Closing Desk) | PRODUCTION | `modules/inbox/InboxPage.tsx` |
| | "Command Center" and "Ops Monitor" presets | PLANNED (`backend_not_ready`) | same |
| | ⌘K global command overlay, single-key app shortcuts | PRODUCTION | `GlobalCommandOverlay.tsx`, `command-grammar.ts` |
| | Mobile home briefing (focus, inbox, campaigns, deals, pipeline, market signals, calendar, activity, automation) | PRODUCTION | `views/home/*` |
| | Desktop briefing panel (⌘.) | INTERNAL (stub, hard-coded zeros) | `CommandCenterApp.tsx` |
| | Notification center (10 domains, severities, snooze/mute, preferences, quiet hours, watchlists) | PRODUCTION | `LeadCommandNotificationCenter.tsx`, `lib/domain/notifications/*` |
| | Calendar (month, week, day, timeline; 13 layers; manual tasks) | PRODUCTION | `/api/cockpit/calendar/*` |
| | Installable mobile PWA with dedicated mobile views | PRODUCTION | `manifest.webmanifest`, `sw.js`, `modules/mobile/*` |
| Inbox | 12 smart inbox buckets with server-side counts, saved views | PRODUCTION | `InboxSidebar.tsx`, `/inbox/counts` |
| | Reply classification: 77-intent ontology, deterministic EN/ES rules, gpt-4o-mini assist below 0.82 confidence | PRODUCTION | `classification/classify.js`, `inbound-intent-ontology.js` |
| | Deal intelligence beside thread (owner, phone, valuation and debt, distress, timeline, Street View) | PRODUCTION | `DealIntelligence25Panel.tsx` |
| | Composer: recommended templates, library, send now / queue / schedule | PRODUCTION | `/cockpit/inbox/send-now`, `queue-reply`, `schedule-reply` |
| | "AI Polish" draft | BROKEN / INTERNAL (endpoint missing) | `/cockpit/inbox/polish-draft` |
| | Copilot chat, global copilot shell, agent personas | INTERNAL (mostly canned or mock) | `modules/copilot/*` |
| | Auto-reply (deterministic, approval for high-risk intents) | ROLLOUT (canary-scoped `live_limited`) | `auto-reply-mode.js` |
| Pipeline | 10-stage lifecycle, 9 statuses, 4 temperatures, 9 dispositions, contactability that blocks sends | PRODUCTION | `universal-lead-state-registry.ts` |
| | Stage board, scopes, filter and sort builders, saved views, card designer | PRODUCTION | `views/pipeline/*` |
| | Entity graph (properties, owners, prospects, contacts, orgs, markets, ZIPs) | PRODUCTION | `modules/entity-graph/*` |
| | Closing desk, contract/title/escrow automation | INTERNAL (shadow; data in Podio/DocuSign) | `views/closing-desk/AUDIT.md` |
| Campaigns | Targeting wizard (property, prospect, owner, phone quality, outreach rules, sender coverage) | PRODUCTION | `views/campaign-command/*` |
| | Reach funnel plus eligibility and blocked-reason waterfall | PRODUCTION | `campaigns/preview-targets` |
| | Lifecycle (activate, schedule, pause, resume, clone, archive), health, pacing, cost | PRODUCTION | `lib/domain/campaigns/*` |
| | Scheduled activation and feeder automation | ROLLOUT (not on production cron) | `campaign-activation-orchestrator.js` |
| | Sender routing: sticky rotation, area-code match, daily limits, per-number windows, health gating | PRODUCTION | `choose-textgrid-number.js`, `sender-health.js` |
| | Multilingual template routing (16 verified languages, no silent English fallback) | PRODUCTION | `canonical-language-adapter.js` |
| | Machine translation | PLANNED (501) | `api/translate/route.js` |
| | Delivery receipts and reconciliation | PRODUCTION | `handle-textgrid-delivery.js` |
| | A/B template experiments | INTERNAL (dormant) | `template-experiment-assignment.js` |
| | Email (Brevo): templates, threads, drafts, suppression | ROLLOUT (send gated) | `lib/email/*` |
| | Voice, RVM, direct mail, MMS | PLANNED | enum only |
| Property intelligence | MapLibre map, 8 intelligence modes, 10 themes, vector tiles | PRODUCTION | `views/map/InboxCommandMap.tsx` |
| | Master filters (quick filters, rule-group builder, saved) | PRODUCTION | `views/map/master-filters/*` |
| | Properties workspace (assessment, distress, MLS, valuation, sale history, offer pathway) | PRODUCTION (desktop) | `modules/properties/*` |
| | Acquisition score, offer stack, strategy fit, pressure and probability | PRODUCTION (deterministic) | `apps/api/src/lib/acquisition/*` |
| | Comp intelligence | PRODUCTION | `comp-intelligence/*` |
| | Buyer match (proximity-weighted purchase history) | PRODUCTION; "Send package" is INTERNAL | `buyer-match-engine.js` |
| | Census map overlay | PRODUCTION | `census_geo_metrics` |
| | Per-property census panel | INTERNAL (mock) | `censusData.ts` |
| | Skip tracing, live ATTOM/Regrid-type data feeds | PLANNED | none |
| Automation | Deterministic S1–S3 reply-driven stage engines | PRODUCTION | `seller-flow/stage*-engine.js` |
| | S4–S5 recommendations; offers always queued for human review | ROLLOUT | stage5 engine |
| | Final send-time compliance block (opt-out, suppression, wrong number, duplicate, quiet hours, kill switch) | PRODUCTION | `block-send-at-compliance.js` |
| | Quiet hours 08:00–21:00 property-local, fail-closed | PRODUCTION | `contact-window-timezone.js` |
| | Opt-out detection and suppression; no reply after STOP | PRODUCTION | `compliance-handler.js` |
| | Contact resolution waterfall | PRODUCTION | `contact-resolution-waterfall.js` |
| | Workflow Studio v2 (visual graph, guards, dry run) | ROLLOUT (`live_send_enabled=false`) | `workflow-v2/*` |
| | Acquisition brain, LLM natural responses, negotiation AI, deals autopilot | INTERNAL (shadow / dry run) | `acquisition-brain/*` |
| Analytics | War Room KPIs, cost per reply and per positive, leaderboards, source audit | PRODUCTION | `MetricsWarRoom.tsx` |
| | Template intelligence, sender fleet | PRODUCTION | `template-intelligence-service.js` |
| | Standalone attribution product | PLANNED | — |
| Platform | Team roles/RBAC, signup, billing, metering, consent ledger, 10DLC, DNC registry scrub | PLANNED | see commercial-readiness.md |

## Claims the website must not make
- Autonomous AI negotiation, AI-written offers, "AI agents"/"AI workforce", or an LLM copilot.
- Contract-to-close, title, or escrow automation.
- Team roles and permissions, SSO, self-serve signup, billing.
- DNC registry scrubbing, litigator scrubbing, skip tracing, voice, RVM, direct mail, automatic translation.
- Per-property census data.
- Any internal volume figure (property counts, queue rows, template counts, number counts), customer counts, revenue, or performance outcomes. The site uses synthetic data and makes no performance promises.
