import type { ModuleId } from '../config/capabilities';
import type { ModuleKey } from '../demos/ProductDemo';

export interface ProductPage {
  slug: string;
  module: ModuleId;
  demo: ModuleKey;
  name: string;
  seoTitle: string;
  description: string;
  h1: string;
  lead: string;
  points: { t: string; d: string }[];
  faq: { q: string; a: string }[];
}

export const PRODUCT_PAGES: ProductPage[] = [
  {
    slug: 'command-center', module: 'command-center', demo: 'command', name: 'Command center',
    seoTitle: 'Command center for real estate acquisitions',
    description: 'The LeadCommand command center puts replies, priorities, tasks, campaigns, and pipeline activity for your acquisition business in one operating view.',
    h1: 'The operating view of your acquisition business.',
    lead: 'Start every day knowing exactly what matters: who replied, which deals are hot, what’s due, and whether campaigns and sender numbers are healthy.',
    points: [
      { t: 'Desks, not tabs', d: 'Compose the inbox, conversation, deal intelligence, map, pipeline, and queue into side-by-side desks for the work in front of you.' },
      { t: 'Keyboard-first', d: '⌘K finds any seller, property, buyer, market, or saved filter. Single keys jump between apps.' },
      { t: 'Honest numbers', d: 'When a data source is unavailable, LeadCommand says so instead of showing a misleading zero.' },
    ],
    faq: [
      { q: 'Does the command center work on mobile?', a: 'Yes. LeadCommand includes an installable mobile app with a home briefing, a customizable app dock, and dedicated mobile views for the inbox, pipeline, campaigns, deal intelligence, and calendar.' },
      { q: 'Can I customize what I see?', a: 'You can compose workspace desks from the inbox, conversation, deal intelligence, map, pipeline, and queue panes, and set notification preferences by domain, including quiet hours.' },
    ],
  },
  {
    slug: 'inbox', module: 'inbox', demo: 'inbox', name: 'Unified inbox',
    seoTitle: 'Unified seller inbox for real estate investors',
    description: 'Every seller conversation in one inbox — classified on arrival, sorted into smart inboxes, and shown beside the property, owner, and deal.',
    h1: 'Every seller conversation, triaged before you open it.',
    lead: 'Replies are classified the moment they arrive — interest, asking price, condition, wrong number, opt-out — and routed into smart inboxes, with the property and deal right beside the thread.',
    points: [
      { t: 'Reply intelligence', d: 'More than 70 seller intents, in English and Spanish, turn free-text replies into structured next steps.' },
      { t: 'Context in place', d: 'Owner, phones, valuation, distress signals, and the full timeline sit beside every conversation.' },
      { t: 'Send inside the window', d: 'Send now, queue, or schedule — every message still has to pass quiet-hour and suppression checks at send time.' },
    ],
    faq: [
      { q: 'Which channels does the inbox cover?', a: 'The inbox is built around SMS conversations with sellers. Email threads, templates, and sending are rolling out.' },
      { q: 'Does LeadCommand reply to sellers automatically?', a: 'Recommended replies are prepared for operators. Automatic replies are limited to tightly scoped, low-risk situations, and offers are never sent automatically.' },
    ],
  },
  {
    slug: 'pipeline', module: 'pipeline', demo: 'pipeline', name: 'Acquisition pipeline',
    seoTitle: 'Real estate acquisition pipeline and deal management',
    description: 'A ten-stage acquisition lifecycle from ownership check to closed, with an opportunity board, saved views, and an entity graph connecting every property and owner.',
    h1: 'One lifecycle from first reply to closed deal.',
    lead: 'Ten stages — ownership check through escrow and closed — shared by the inbox, map, and analytics, so a deal is never in two places at once.',
    points: [
      { t: 'More than a stage', d: 'Every lead also carries a status, a temperature, a disposition, and a contactability state that can block sending.' },
      { t: 'Board your way', d: 'Scopes for active, needs attention, dead, suppressed, and closed, with filter and sort builders, saved views, and a card designer.' },
      { t: 'The whole graph', d: 'Move between properties, owners, people, phones, organizations, markets, and ZIP codes from any card.' },
    ],
    faq: [
      { q: 'Can I change the stages?', a: 'LeadCommand uses a standard ten-stage acquisition lifecycle so automation, analytics, and the map stay consistent. Statuses, temperatures, and saved views let you organize work within it.' },
      { q: 'Does it handle contracts and closings?', a: 'Deals track through formal contract, buyer contract, escrow, and closed. Contract e-signature integration is rolling out.' },
    ],
  },
  {
    slug: 'campaigns', module: 'campaigns', demo: 'campaigns', name: 'Campaigns',
    seoTitle: 'Real estate SMS campaign management and sender routing',
    description: 'Build seller outreach campaigns with precise targeting, see an eligibility waterfall before launch, and send through health-gated sender routing inside local quiet hours.',
    h1: 'Know exactly who you’ll reach — before you launch.',
    lead: 'Target by property, owner, phone quality, and market. Before anything sends, LeadCommand shows who is eligible and precisely why everyone else is excluded.',
    points: [
      { t: 'Eligibility waterfall', d: 'Suppressed, opted out, wrong number, no clean phone, cooldown, duplicate owner, no sender coverage — counted before launch.' },
      { t: 'Health-gated routing', d: 'Sticky number rotation with area-code matching and per-number limits. Only healthy numbers send.' },
      { t: 'Language-aware', d: 'Templates route by the seller’s language from a governed catalog — never a silent fallback to English.' },
    ],
    faq: [
      { q: 'Do I need my own SMS provider?', a: 'LeadCommand delivers SMS through an integrated carrier-grade provider. Sender numbers and registration are set up with you during onboarding.' },
      { q: 'Are messages unlimited?', a: 'No. Every plan includes a monthly allowance of message segments, and additional usage is metered transparently.' },
    ],
  },
  {
    slug: 'property-intelligence', module: 'property-intelligence', demo: 'map', name: 'Property intelligence',
    seoTitle: 'Property intelligence, maps, and comps for acquisitions',
    description: 'An operational property map with master filters, a full property dossier, acquisition scoring, offer stack, comp intelligence, and buyer matching.',
    h1: 'See the market. Understand the property. Know the number.',
    lead: 'A live map of your properties with master filters, a dossier on every address, scored comps, and an acquisition score with an offer stack — all tied to the conversation.',
    points: [
      { t: 'Master filters', d: 'High equity, 2–4 units, 5+ units, absentee, SMS-eligible, portfolio owners — combined with rule groups and saved for campaigns.' },
      { t: 'Offer stack', d: 'A deterministic acquisition score with cash offer, minimum, assignment fee, investor ceiling, and strategy fit.' },
      { t: 'Buyers, not guesses', d: 'Buyers ranked by proximity-weighted purchase history around each property.' },
    ],
    faq: [
      { q: 'Where does property data come from?', a: 'LeadCommand works with the property and owner records you import. Valuation, sale history, and comparable sales appear wherever that data is available, and data sourcing options are reviewed with you during onboarding.' },
      { q: 'Does LeadCommand include skip tracing?', a: 'Not today. LeadCommand works with the contact data you import and resolves the best eligible contact for each property.' },
    ],
  },
  {
    slug: 'automation', module: 'automation', demo: 'automation', name: 'Automation',
    seoTitle: 'Real estate acquisition automation with compliance guardrails',
    description: 'Reply-driven stage progression, follow-up timing, and guardrails that run on every send — opt-out enforcement, fail-closed quiet hours, and human review for offers.',
    h1: 'Automation that knows when to stop.',
    lead: 'Each reply is classified, checked against your guardrails, and turned into the right next step. Deterministic, explainable, and conservative where it counts.',
    points: [
      { t: 'Reply-driven stages', d: 'Stage engines read classified replies and recommend the next stage, follow-up timing, and template.' },
      { t: 'Guardrails in the send path', d: 'Opt-out, suppression, wrong number, duplicate, quiet hours, and kill switches — checked immediately before sending.' },
      { t: 'Humans approve offers', d: 'Offers and negotiation are prepared for review, never sent automatically.' },
    ],
    faq: [
      { q: 'Is the automation AI?', a: 'Reply classification is primarily deterministic and explainable, with machine-learning assistance for replies the rules can’t classify confidently. Stage decisions are rule-based, so you can always see why something happened.' },
      { q: 'Can I build my own workflows?', a: 'A visual workflow studio with triggers, waits, conditions, guards, and actions — including dry-run previews — is rolling out to customers.' },
    ],
  },
  {
    slug: 'analytics', module: 'analytics', demo: 'analytics', name: 'Analytics',
    seoTitle: 'Acquisition analytics: reply rates, templates, and sender health',
    description: 'Operations analytics for acquisition teams — sends, replies, positive replies, opt-outs, cost per reply, offer funnel, template intelligence, and sender fleet health.',
    h1: 'Know what’s working — down to the template and the number.',
    lead: 'From messages sent to deals closed: reply, positive, and opt-out rates by market, sender, and template, with every metric traceable to its source.',
    points: [
      { t: 'War room', d: 'Sent, delivered, replies, positive, opt-out rate, cost per reply, and cost per positive — by state, market, sender, and template.' },
      { t: 'Template intelligence', d: 'See which templates to scale and which to retire, with opt-out rates beside every reply rate.' },
      { t: 'Sender fleet health', d: 'Delivery and reply performance for every number, with failure taxonomy and automatic pausing.' },
    ],
    faq: [
      { q: 'Can I see cost per lead?', a: 'Analytics report cost per reply and cost per positive reply, alongside the offer funnel from offers sent to closings.' },
    ],
  },
];
