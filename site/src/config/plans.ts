/**
 * CENTRAL PRICING & ENTITLEMENTS CONFIG.
 * Every price, allowance, and feature shown on the site comes from here.
 *
 * PRICING_STATUS controls publication:
 *   'proposed' — renders a "proposed pricing" notice; numbers are not a commitment. (current)
 *   'approved' — founder-approved; notice removed. Requires explicit founder sign-off.
 * The cost model behind these numbers is kept in the private pricing strategy (not in this repo).
 */
export const PRICING_STATUS: 'proposed' | 'approved' = 'proposed';

export type PlanId = 'professional' | 'scale' | 'enterprise';

export interface Plan {
  id: PlanId;
  name: string;
  tagline: string;
  monthly: number | null;      // USD per month, billed monthly; null = custom
  annualMonthly: number | null; // USD per month, billed annually
  founding: number | null;     // founding-customer monthly price (12-month lock)
  fromPrefix?: boolean;
  cta: { label: string; href: string };
  highlight?: boolean;
  limits: {
    seats: number | 'custom';
    markets: number | 'custom';
    senderNumbers: number | 'custom';
    segmentsIncluded: number | 'custom';
    records: number | 'custom';
  };
  features: string[]; // must correspond to 'production' or 'rollout' capabilities
}

export const PLANS: Plan[] = [
  {
    id: 'professional', name: 'Professional', tagline: 'For an operator or small team working one market.',
    monthly: 249, annualMonthly: 209, founding: 189,
    cta: { label: 'Request founding access', href: '/access?plan=professional' },
    limits: { seats: 2, markets: 1, senderNumbers: 3, segmentsIncluded: 5000, records: 50000 },
    features: [
      'Unified inbox with smart inboxes and reply intelligence',
      'Ten-stage acquisition pipeline',
      'Campaign builder with eligibility waterfall',
      'Property map and master filters',
      'Property dossier, acquisition score, and comps',
      'Opt-out enforcement and local quiet hours',
      'Operations analytics',
      'Mobile app',
    ],
  },
  {
    id: 'scale', name: 'Scale', tagline: 'For acquisition teams running multiple markets.', highlight: true,
    monthly: 499, annualMonthly: 419, founding: 379,
    cta: { label: 'Request founding access', href: '/access?plan=scale' },
    limits: { seats: 6, markets: 3, senderNumbers: 10, segmentsIncluded: 15000, records: 250000 },
    features: [
      'Everything in Professional',
      'Multi-market sender routing with health gating',
      'Multilingual template routing',
      'Template intelligence and sender fleet analytics',
      'Buyer matching',
      'Entity graph and contact resolution waterfall',
      'Priority onboarding',
    ],
  },
  {
    id: 'enterprise', name: 'Enterprise', tagline: 'For high-volume operators and investment companies.',
    monthly: 1200, annualMonthly: null, founding: null, fromPrefix: true,
    cta: { label: 'Talk to us', href: '/walkthrough?plan=enterprise' },
    limits: { seats: 'custom', markets: 'custom', senderNumbers: 'custom', segmentsIncluded: 'custom', records: 'custom' },
    features: [
      'Everything in Scale',
      'Custom seats, markets, and volume',
      'Data migration from your current CRM',
      'Dedicated onboarding and operating review',
      'Volume messaging rates',
    ],
  },
];

/** Usage-based add-ons. Communications are metered — never "unlimited". */
export const USAGE = [
  { id: 'segments', label: 'Additional SMS segments', price: '$0.018 per segment', note: 'Carrier and registration fees passed through at cost.' },
  { id: 'numbers', label: 'Additional sender numbers', price: '$6 per number / month' },
  { id: 'seats', label: 'Additional seats', price: '$49 per seat / month' },
  { id: 'markets', label: 'Additional markets', price: '$99 per market / month' },
  { id: 'migration', label: 'Database migration', price: 'From $750, one time', note: 'Included for Enterprise and founding customers.' },
];

export const FOUNDING = {
  seats: 25,
  lockMonths: 12,
  includes: ['Founding price locked for 12 months', 'Guided onboarding and data migration', 'Direct line to the product team', 'Input on the roadmap'],
};

export const fmtLimit = (v: number | 'custom', unit = '') =>
  v === 'custom' ? 'Custom' : `${v.toLocaleString('en-US')}${unit}`;
