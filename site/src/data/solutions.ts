import type { ModuleKey } from '../demos/ProductDemo';

export interface Solution {
  slug: string; name: string; seoTitle: string; description: string; h1: string; lead: string; demo: ModuleKey;
  pains: string[];
  workflow: { step: string; d: string; href: string }[];
  fit: string[];
}

export const SOLUTIONS: Solution[] = [
  {
    slug: 'wholesalers', name: 'Wholesalers', demo: 'pipeline',
    seoTitle: 'Wholesaling CRM and acquisition platform',
    description: 'LeadCommand runs the full wholesaling cycle — seller outreach, reply triage, offer math, contracts, and buyer matching — in one acquisition operating system.',
    h1: 'The whole assignment cycle, in one system.',
    lead: 'From the first text to an owner through the assignment to your buyer, LeadCommand keeps the conversation, the numbers, and the deal in one place.',
    pains: [
      'Seller replies scattered across texting tools, with no view of the property beside them.',
      'Offers worked out in a spreadsheet that doesn’t know what the seller said yesterday.',
      'Buyers found by memory and group texts instead of purchase history.',
    ],
    workflow: [
      { step: 'Reach owners', d: 'Target high-equity, absentee, and distressed owners and see eligibility before you launch.', href: '/product/campaigns' },
      { step: 'Triage replies', d: 'Replies are classified on arrival and sorted into smart inboxes, with the property beside them.', href: '/product/inbox' },
      { step: 'Run the numbers', d: 'Acquisition score, comps, and an offer stack, prepared for your review.', href: '/product/property-intelligence' },
      { step: 'Assign the contract', d: 'Match buyers by nearby purchase history and track the deal through escrow to closed.', href: '/product/pipeline' },
    ],
    fit: ['Direct-to-seller SMS outreach', 'One to a few markets', 'Assignment and double-close exits'],
  },
  {
    slug: 'acquisition-teams', name: 'Acquisition teams', demo: 'command',
    seoTitle: 'Acquisition team CRM for real estate investment companies',
    description: 'Shared inboxes, a single acquisition pipeline, focus lists, and analytics for real estate acquisition teams and investment companies.',
    h1: 'One operating picture for the whole acquisition team.',
    lead: 'Everyone works from the same inbox, the same pipeline, and the same numbers — so handoffs are clean and nothing waits on whoever happens to be online.',
    pains: [
      'Leads owned by whoever saw the text first, with no shared priority.',
      'Managers rebuilding reports by hand to see which markets and messages are working.',
      'Deals stalled between stages because nobody owned the next step.',
    ],
    workflow: [
      { step: 'Shared priority', d: 'Smart inboxes and a focus list show the team where to work first.', href: '/product/command-center' },
      { step: 'Clean handoffs', d: 'A single ten-stage lifecycle with statuses, temperatures, and next actions on every lead.', href: '/product/pipeline' },
      { step: 'Calendar and tasks', d: 'Follow-ups, offers, contracts, closings, and manual tasks on one operations calendar.', href: '/product/command-center' },
      { step: 'Measure what works', d: 'Reply, positive, and opt-out rates by market, sender, and template.', href: '/product/analytics' },
    ],
    fit: ['Two to fifteen acquisition operators', 'Multiple markets', 'Managers who need real reporting'],
  },
  {
    slug: 'high-volume-operators', name: 'High-volume operators', demo: 'campaigns',
    seoTitle: 'High-volume real estate SMS outreach with compliance guardrails',
    description: 'Multi-market sender routing with health gating, eligibility waterfalls before every launch, and compliance enforced at send time for high-volume acquisition operators.',
    h1: 'Volume without losing control.',
    lead: 'When you’re reaching owners across many markets, the system — not a checklist — has to enforce quiet hours, opt-outs, and sender health on every message.',
    pains: [
      'Sender numbers burning out because traffic isn’t routed by health.',
      'Opt-outs and wrong numbers leaking back into new campaigns.',
      'No way to know, before launch, how many records will actually be reached.',
    ],
    workflow: [
      { step: 'Plan the launch', d: 'An eligibility waterfall shows exactly who will be reached and why everyone else won’t.', href: '/product/campaigns' },
      { step: 'Route by health', d: 'Sticky rotation, area-code matching, per-number limits — only healthy numbers send.', href: '/product/campaigns' },
      { step: 'Enforce at send time', d: 'Suppression, quiet-hour, and duplicate checks run immediately before every message.', href: '/product/automation' },
      { step: 'Tune the fleet', d: 'Template intelligence and sender fleet health show what to scale, pause, and retire.', href: '/product/analytics' },
    ],
    fit: ['Many markets and sender numbers', 'Tens of thousands of records', 'Compliance owned by operations'],
  },
];
