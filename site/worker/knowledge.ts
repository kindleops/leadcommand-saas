/**
 * Product specialist knowledge base + deterministic retrieval.
 *
 * Grounding rule: every answer is assembled from verified, public sources only —
 *   - publicCapabilities()   (production + rollout; never internal/planned, never `evidence`)
 *   - PLANS / USAGE / FOUNDING (labelled as proposed while PRICING_STATUS = 'proposed')
 *   - GENERAL_FAQ and product-page FAQs (reviewed copy)
 * If nothing matches with enough confidence, the specialist says so and hands off to a person.
 */
import { publicCapabilities, INTEGRATIONS } from '../src/config/capabilities';
import { PLANS, USAGE, FOUNDING, PRICING_STATUS, fmtLimit } from '../src/config/plans';
import { GENERAL_FAQ } from '../src/data/faq';
import { PRODUCT_PAGES } from '../src/data/product-pages';
import { VERTICALS, STATUS_META, inlineName } from '../src/verticals';

/** Words people use for each industry, so "roofer" or "HVAC" finds the right entry. */
const INDUSTRY_ALIASES: Record<string, string[]> = {
  'real-estate': ['real estate', 'wholesaler', 'wholesaling', 'investor', 'acquisition', 'flipper', 'property'],
  'home-services': ['home services', 'hvac', 'plumber', 'plumbing', 'electrician', 'electrical', 'contractor', 'trades', 'heating'],
  roofing: ['roofing', 'roofer', 'roof', 'storm', 'hail', 'exterior'],
  solar: ['solar', 'installer', 'panels', 'pv'],
  'b2b-sales': ['b2b', 'saas', 'sales team', 'outbound', 'sdr', 'software'],
  'marketing-agencies': ['agency', 'agencies', 'marketing', 'lead generation', 'appointment setting'],
  automotive: ['automotive', 'dealership', 'dealer', 'car', 'cars', 'vehicle'],
  mortgage: ['mortgage', 'loan', 'lender', 'broker', 'loan officer'],
  insurance: ['insurance', 'agent', 'policy', 'policies'],
  recruiting: ['recruiting', 'recruiter', 'staffing', 'candidate', 'hiring'],
  'professional-services': ['professional services', 'law', 'lawyer', 'attorney', 'accounting', 'accountant', 'consulting', 'firm'],
};

export interface KbEntry { id: string; title: string; text: string; url: string; keywords: string[] }

const STOP = new Set('a an and are as at be by can do does for from has have how i if in is it its me my of on or our so that the their them there this to us we what when where which why will with you your about any get just also into than then'.split(' '));
const SYN: Record<string, string> = {
  texting: 'sms', texts: 'sms', text: 'sms', message: 'sms', messages: 'sms', messaging: 'sms',
  cost: 'price', costs: 'price', pricing: 'price', prices: 'price', much: 'price', fee: 'price', fees: 'price', plan: 'price', plans: 'price', tier: 'price', tiers: 'price', subscription: 'price',
  stop: 'opt', optout: 'opt', unsubscribe: 'opt',
  crm: 'crm', crms: 'crm', hubspot: 'crm', salesforce: 'crm',
  phone: 'mobile', iphone: 'mobile', android: 'mobile',
  calls: 'call', calling: 'call', dialer: 'call', voip: 'call',
  ai: 'ai', gpt: 'ai', llm: 'ai', chatgpt: 'ai', automated: 'automation', automatic: 'automation', automatically: 'automation', automate: 'automation',
  deals: 'deal', leads: 'lead', sellers: 'seller', owners: 'owner', properties: 'property', comps: 'comp',
  users: 'seat', user: 'seat', seats: 'seat', members: 'seat',
};

export function tokens(s: string): string[] {
  return s.toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9$.]+/).map((w) => w.replace(/\.$/, ''))
    .filter((w) => w && !STOP.has(w)).map((w) => SYN[w] ?? (w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w));
}

const money = (n: number) => `$${n.toLocaleString('en-US')}`;
const pricingNote = PRICING_STATUS === 'proposed' ? ' These prices are proposed and confirmed with each founding customer; they are not yet a binding offer.' : '';

export function buildKb(): KbEntry[] {
  const kb: KbEntry[] = [];
  for (const f of GENERAL_FAQ) kb.push({ id: `faq:${f.q}`, title: f.q, text: f.a, url: '/faq', keywords: f.tags });
  for (const p of PRODUCT_PAGES) {
    kb.push({ id: `page:${p.slug}`, title: p.name, text: `${p.lead}`, url: `/product/${p.slug}`, keywords: [p.name, p.slug] });
    for (const f of p.faq) kb.push({ id: `pfaq:${p.slug}:${f.q}`, title: f.q, text: f.a, url: `/product/${p.slug}`, keywords: [p.name] });
  }
  for (const c of publicCapabilities()) {
    const page = PRODUCT_PAGES.find((p) => p.module === c.module);
    kb.push({ id: `cap:${c.id}`, title: c.title, text: c.detail + (c.status === 'rollout' ? ' (Rolling out.)' : ''), url: page ? `/product/${page.slug}` : '/platform', keywords: [c.module] });
  }
  const integ = INTEGRATIONS;
  kb.push({ id: 'integrations', title: 'Integrations', url: '/platform',
    text: 'LeadCommand works with ' + integ.map((i) => `${i.name} for ${i.role.toLowerCase()}${i.status === 'rollout' ? ' (rolling out)' : ''}`).join('; ') + '. There is no public API yet.',
    keywords: ['integration', 'integrate', 'connect', 'api', ...integ.map((i) => i.name)] });
  for (const p of PLANS) {
    const price = p.monthly == null ? 'custom pricing' : `${p.fromPrefix ? 'from ' : ''}${money(p.monthly)} per month`;
    const annual = p.annualMonthly ? `, or ${money(p.annualMonthly)} per month billed annually` : '';
    const founding = p.founding ? `. Founding customers: ${money(p.founding)} per month, locked for ${FOUNDING.lockMonths} months` : '';
    const l = p.limits;
    const limits = l.seats === 'custom'
      ? 'Seats, markets, sender numbers, message volume, and records are set per agreement.'
      : `Includes ${fmtLimit(l.seats)} seats, ${fmtLimit(l.markets)} market${l.markets === 1 ? '' : 's'}, ${fmtLimit(l.senderNumbers)} sender numbers, ${fmtLimit(l.segmentsIncluded)} SMS segments per month, and ${fmtLimit(l.records)} property records.`;
    kb.push({ id: `plan:${p.id}`, title: `${p.name} plan`, url: '/pricing', keywords: [p.id, p.name],
      text: `${p.name} — ${p.tagline} ${price}${annual}${founding}. ${limits}${pricingNote}` });
  }
  kb.push({ id: 'pricing', title: 'Pricing overview', url: '/pricing', keywords: ['price', 'cost', 'how much', 'monthly', 'annual'],
    text: PLANS.map((p) => `${p.name}: ${p.monthly == null ? 'custom' : `${p.fromPrefix ? 'from ' : ''}${money(p.monthly)}/month`}${p.founding ? ` (founding ${money(p.founding)}/month)` : ''}`).join('; ')
      + `. Messaging beyond each plan's allowance is metered.${pricingNote} Full details at /pricing.` });
  kb.push({ id: 'usage', title: 'Usage and add-ons', url: '/pricing', keywords: ['price', 'usage', 'add-on', 'segment', 'unlimited', 'overage', 'extra'],
    text: `Communications are metered, never unlimited. ${USAGE.map((u) => `${u.label}: ${u.price}${u.note ? ` (${u.note})` : ''}`).join('; ')}.${pricingNote}` });
  for (const v of VERTICALS) {
    const name = inlineName(v.name);
    const text = v.status === 'available'
      ? `LeadCommand for ${name} is available and in production use today. ${v.summary} See /industries/${v.id}.`
      : v.status === 'preview'
        ? `LeadCommand for ${name} is a preview configuration: its pipeline, records, automations, and templates are published for feedback and can be explored in the demo, but it is not yet available for production use. Teams can join early access at /access?industry=${v.id}. See /industries/${v.id}.`
        : `LeadCommand for ${name} is planned and not available today. Teams can register interest through early access at /access?industry=${v.id}. See /industries/${v.id}.`;
    kb.push({ id: `industry:${v.id}`, title: `LeadCommand for ${name} (${STATUS_META[v.status].short.toLowerCase()})`, url: `/industries/${v.id}`, text,
      keywords: [v.id, v.name, ...(INDUSTRY_ALIASES[v.id] ?? [])] });
  }
  kb.push({ id: 'founding', title: 'Founding access', url: '/access', keywords: ['founding', 'access', 'early', 'beta', 'waitlist', 'start', 'join'],
    text: `LeadCommand is onboarding up to ${FOUNDING.seats} founding teams. Founding customers get: ${FOUNDING.includes.join('; ').toLowerCase()}. Apply at /access.` });
  return kb;
}

export interface Retrieved { entry: KbEntry; score: number }

export function retrieve(kb: KbEntry[], question: string, k = 4): Retrieved[] {
  const q = tokens(question);
  if (!q.length) return [];
  const qs = new Set(q);
  const scored = kb.map((entry) => {
    const kw = new Set(entry.keywords.flatMap(tokens));
    const ti = new Set(tokens(entry.title));
    const tx = new Set(tokens(entry.text));
    let score = 0;
    for (const t of qs) { if (kw.has(t)) score += 3; if (ti.has(t)) score += 2.5; if (tx.has(t)) score += 1; }
    return { entry, score: score / Math.sqrt(Math.max(qs.size, 2)) };
  }).filter((r) => r.score > 0);
  scored.sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
  return scored.slice(0, k);
}

function overlap(a: string, b: string): number {
  const A = new Set(tokens(a)), B = new Set(tokens(b));
  let n = 0; for (const t of A) if (B.has(t)) n++;
  return n / Math.max(1, Math.min(A.size, B.size));
}

export const MIN_CONFIDENCE = 2.5;

export interface SpecialistAnswer {
  answer: string;
  sources: { title: string; url: string }[];
  grounded: boolean;
  mode: 'retrieval' | 'llm';
}

export const HANDOFF = 'I don’t have a verified answer to that, and I won’t guess. A member of the LeadCommand team can answer it directly — book a walkthrough at /demo or write to us at /contact.';

/** Deterministic answer: returns the best-matching verified passage(s) verbatim. */
export function answerDeterministic(kb: KbEntry[], question: string): SpecialistAnswer {
  const hits = retrieve(kb, question, 3);
  if (!hits.length || hits[0].score < MIN_CONFIDENCE) return { answer: HANDOFF, sources: [], grounded: false, mode: 'retrieval' };
  const top = hits[0];
  const second = hits[1] && hits[1].score >= top.score * 0.85 && hits[1].entry.url !== top.entry.url
    && overlap(top.entry.text, hits[1].entry.text) < 0.5 ? hits[1] : null;
  const answer = second ? `${top.entry.text}\n\n${second.entry.text}` : top.entry.text;
  const sources = [top, second].filter(Boolean).map((h) => ({ title: h!.entry.title, url: h!.entry.url }));
  return { answer, sources, grounded: true, mode: 'retrieval' };
}
