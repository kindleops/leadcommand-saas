import { VERTICALS, type VerticalConfig } from '../verticals';

/** Central site configuration: navigation, metadata defaults, conversion routes. */
export const SITE = {
  name: 'LeadCommand',
  url: 'https://leadcommand.ai',
  description:
    'LeadCommand is the command center for every lead: contacts, conversations, campaigns, pipelines, automation, and analytics in one intelligent operating system. In production for real estate acquisitions, with more industries opening in stages.',
  locale: 'en_US',
  twitter: undefined as string | undefined,
} as const;

export type NavLink = { label: string; href: string; note?: string };
export type NavGroup = { label: string; links: NavLink[] };

export const PRODUCT_NAV: NavLink[] = [
  { label: 'Command center', href: '/product/command-center', note: 'The operating view of your business' },
  { label: 'Unified inbox', href: '/product/inbox', note: 'Every conversation, triaged' },
  { label: 'Pipeline', href: '/product/pipeline', note: 'Stages, next actions, and outcomes' },
  { label: 'Campaigns', href: '/product/campaigns', note: 'Compose, schedule, and route outreach' },
  { label: 'Property intelligence', href: '/product/property-intelligence', note: 'Maps, comps, ownership, valuation' },
  { label: 'Automation', href: '/product/automation', note: 'Events, decisions, and guarded actions' },
  { label: 'Analytics', href: '/product/analytics', note: 'Performance down to the template and number' },
];

/** Real estate sub-solutions (the available vertical). */
export const SOLUTIONS_NAV: NavLink[] = [
  { label: 'Wholesalers', href: '/solutions/wholesalers' },
  { label: 'Acquisition teams', href: '/solutions/acquisition-teams' },
  { label: 'High-volume operators', href: '/solutions/high-volume-operators' },
];

/** Industries navigation, grouped by availability. Built from the vertical registry. */
export const INDUSTRY_NAV = (() => {
  const link = (v: VerticalConfig): NavLink => ({ label: v.name, href: `/industries/${v.id}` });
  return {
    available: VERTICALS.filter((v) => v.status === 'available').map(link),
    preview: VERTICALS.filter((v) => v.status === 'preview').map(link),
    planned: VERTICALS.filter((v) => v.status === 'planned').map(link),
  };
})();

export const PRIMARY_NAV: NavLink[] = [
  { label: 'Platform', href: '/platform' },
  { label: 'Tour', href: '/tour' },
  { label: 'Pricing', href: '/pricing' },
];

export const FOOTER_NAV: NavGroup[] = [
  { label: 'Product', links: [{ label: 'Platform overview', href: '/platform' }, ...PRODUCT_NAV.map(({ label, href }) => ({ label, href })), { label: 'Product tour', href: '/tour' }] },
  { label: 'Industries', links: [{ label: 'All industries', href: '/industries' }, ...INDUSTRY_NAV.available, ...INDUSTRY_NAV.preview, { label: 'Enterprise', href: '/industries/enterprise' }] },
  { label: 'Real estate', links: SOLUTIONS_NAV },
  { label: 'Company', links: [{ label: 'About', href: '/about' }, { label: 'Pricing', href: '/pricing' }, { label: 'Founding access', href: '/access' }, { label: 'Book a walkthrough', href: '/walkthrough' }, { label: 'Contact', href: '/contact' }, { label: 'FAQ', href: '/faq' }] },
  { label: 'Trust', links: [{ label: 'Security', href: '/security' }, { label: 'Communications compliance', href: '/compliance' }, { label: 'Privacy', href: '/legal/privacy' }, { label: 'Terms', href: '/legal/terms' }, { label: 'Acceptable use', href: '/legal/acceptable-use' }] },
];

export const CTA = {
  primary: { label: 'Request founding access', href: '/access' },
  secondary: { label: 'Take the product tour', href: '/tour' },
  demo: { label: 'Book a walkthrough', href: '/walkthrough' },
} as const;
