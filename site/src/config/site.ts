/** Central site configuration: navigation, metadata defaults, conversion routes. */
export const SITE = {
  name: 'LeadCommand',
  url: 'https://leadcommand.ai',
  description:
    'LeadCommand is the operating system for real estate acquisitions — seller conversations, property intelligence, campaigns, and the acquisition pipeline in one command center.',
  locale: 'en_US',
  twitter: undefined as string | undefined,
} as const;

export type NavLink = { label: string; href: string; note?: string };
export type NavGroup = { label: string; links: NavLink[] };

export const PRODUCT_NAV: NavLink[] = [
  { label: 'Command center', href: '/product/command-center', note: 'The operating view of your acquisition business' },
  { label: 'Unified inbox', href: '/product/inbox', note: 'Every seller conversation, triaged' },
  { label: 'Acquisition pipeline', href: '/product/pipeline', note: 'Stages, offers, contracts, closings' },
  { label: 'Campaigns', href: '/product/campaigns', note: 'Compose, schedule, and route outreach' },
  { label: 'Property intelligence', href: '/product/property-intelligence', note: 'Maps, comps, ownership, valuation' },
  { label: 'Automation', href: '/product/automation', note: 'Events, decisions, and guarded actions' },
  { label: 'Analytics', href: '/product/analytics', note: 'Performance down to the template and number' },
];

export const SOLUTIONS_NAV: NavLink[] = [
  { label: 'Wholesalers', href: '/solutions/wholesalers' },
  { label: 'Acquisition teams', href: '/solutions/acquisition-teams' },
  { label: 'High-volume operators', href: '/solutions/high-volume-operators' },
];

export const PRIMARY_NAV: NavLink[] = [
  { label: 'Platform', href: '/platform' },
  { label: 'Tour', href: '/tour' },
  { label: 'Pricing', href: '/pricing' },
];

export const FOOTER_NAV: NavGroup[] = [
  { label: 'Product', links: [{ label: 'Platform overview', href: '/platform' }, ...PRODUCT_NAV.map(({ label, href }) => ({ label, href })), { label: 'Product tour', href: '/tour' }] },
  { label: 'Solutions', links: SOLUTIONS_NAV },
  { label: 'Company', links: [{ label: 'About', href: '/about' }, { label: 'Pricing', href: '/pricing' }, { label: 'Founding access', href: '/access' }, { label: 'Book a walkthrough', href: '/demo' }, { label: 'Contact', href: '/contact' }, { label: 'FAQ', href: '/faq' }] },
  { label: 'Trust', links: [{ label: 'Security', href: '/security' }, { label: 'Communications compliance', href: '/compliance' }, { label: 'Privacy', href: '/legal/privacy' }, { label: 'Terms', href: '/legal/terms' }, { label: 'Acceptable use', href: '/legal/acceptable-use' }] },
];

export const CTA = {
  primary: { label: 'Request founding access', href: '/access' },
  secondary: { label: 'Take the product tour', href: '/tour' },
  demo: { label: 'Book a walkthrough', href: '/demo' },
} as const;
