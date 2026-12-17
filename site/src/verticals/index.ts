import type { IndustryModuleId, VerticalConfig, VerticalStatus } from './schema';
import { realEstate } from './configs/real-estate';
import { homeServices } from './configs/home-services';
import { roofing } from './configs/roofing';
import { solar } from './configs/solar';
import { b2bSales } from './configs/b2b-sales';
import { marketingAgencies, automotive, mortgage, insurance, recruiting, professionalServices } from './configs/planned';

export * from './schema';

/** Display order: available first, then early access (status 'preview'), then roadmap (status 'planned'). */
export const VERTICALS: VerticalConfig[] = [
  realEstate,
  homeServices, roofing, solar, b2bSales,
  marketingAgencies, automotive, mortgage, insurance, recruiting, professionalServices,
];

export const getVertical = (id: string) => VERTICALS.find((v) => v.id === id);
export const byStatus = (s: VerticalStatus) => VERTICALS.filter((v) => v.status === s);


/** Page copy for each industry page. Claims here must match the vertical's status. */
export const INDUSTRY_COPY: Record<string, { seoTitle: string; h1: string; lead: string }> = {
  'real-estate': {
    seoTitle: 'Real estate acquisition CRM and operating system',
    h1: 'Real estate acquisitions, run from one command center.',
    lead: 'Seller conversations, property intelligence, campaigns, offers, and closings in one system. This is LeadCommand’s most developed configuration, and it is in production use today.',
  },
  'home-services': {
    seoTitle: 'CRM and SMS follow-up for home service companies',
    h1: 'Answer first, book the job, keep the customer.',
    lead: 'LeadCommand configured for HVAC, plumbing, electrical, and other trades: speed to lead, estimates, booked jobs, and maintenance memberships.',
  },
  roofing: {
    seoTitle: 'Roofing CRM for storm response and insurance claims',
    h1: 'From the storm to the final payment.',
    lead: 'LeadCommand configured for roofing: storm-driven outreach, inspections, insurance claims, and production, on the same property intelligence that powers our real estate configuration.',
  },
  solar: {
    seoTitle: 'Solar sales and project CRM',
    h1: 'Qualify the site, sign the project, keep the homeowner informed.',
    lead: 'LeadCommand configured for residential solar: site qualification, proposals, financing, and the long road through permitting to permission to operate.',
  },
  'b2b-sales': {
    seoTitle: 'B2B sales CRM with sequences and account pipelines',
    h1: 'Accounts, sequences, and a pipeline you can forecast.',
    lead: 'LeadCommand configured for B2B sales teams: multi-contact accounts, email-first sequences, meetings, and opportunities.',
  },
  'marketing-agencies': {
    seoTitle: 'Lead follow-up platform for marketing agencies',
    h1: 'Every client’s leads, followed up in minutes.',
    lead: 'On the roadmap: LeadCommand for agencies running lead generation and appointment setting for many clients, each in an isolated workspace.',
  },
  automotive: {
    seoTitle: 'Dealership lead follow-up and CRM',
    h1: 'Internet leads to delivered vehicles.',
    lead: 'On the roadmap: LeadCommand for dealerships, with replies that reference live inventory and follow-up from inquiry to delivery.',
  },
  mortgage: {
    seoTitle: 'Mortgage CRM and borrower communications',
    h1: 'Keep every borrower and partner informed.',
    lead: 'On the roadmap: LeadCommand for loan officers and brokerages. Mortgage follows our compliance roadmap because lending communications are heavily regulated.',
  },
  insurance: {
    seoTitle: 'Insurance agency CRM for quotes and renewals',
    h1: 'Quotes, renewals, and cross-sell in one place.',
    lead: 'On the roadmap: LeadCommand for insurance agencies, from first quote through renewals.',
  },
  recruiting: {
    seoTitle: 'Candidate texting and recruiting pipeline',
    h1: 'Reach candidates where they answer.',
    lead: 'On the roadmap: LeadCommand for recruiters, with candidate outreach, screening, interviews, and placements.',
  },
  'professional-services': {
    seoTitle: 'Client intake CRM for professional firms',
    h1: 'Intake that respects confidentiality.',
    lead: 'On the roadmap: LeadCommand for law, accounting, and consulting firms, built around intake, conflict checks, and engagements.',
  },
};

/** Optional industry modules. Only 'available' modules may be described as supported. */
export const INDUSTRY_MODULES: Record<IndustryModuleId, { name: string; description: string; status: VerticalStatus }> = {
  'property-intelligence': { name: 'Property intelligence', description: 'Property map, master filters, valuation, equity, distress signals, comps, and acquisition scoring.', status: 'available' },
  'service-dispatch': { name: 'Service scheduling', description: 'Arrival windows, technician assignment, and memberships.', status: 'planned' },
  'storm-targeting': { name: 'Storm targeting', description: 'Hail swaths and storm events as audiences, with roof age and exposure on the map.', status: 'planned' },
  'solar-proposals': { name: 'Solar proposals', description: 'Site suitability, system size, and proposal tracking.', status: 'planned' },
  'account-intelligence': { name: 'Account intelligence', description: 'Multi-contact accounts, fit scoring, and account-level outreach rules.', status: 'planned' },
  'client-workspaces': { name: 'Client workspaces', description: 'Isolated client workspaces with agency-level reporting.', status: 'planned' },
  'vehicle-inventory': { name: 'Vehicle inventory', description: 'Live inventory referenced in conversations.', status: 'planned' },
  'loan-pipeline': { name: 'Loan pipeline', description: 'Loan milestones, rate locks, and partner updates.', status: 'planned' },
  'policy-renewals': { name: 'Policy renewals', description: 'Renewal calendars and coverage reviews.', status: 'planned' },
  'candidate-placement': { name: 'Candidate placement', description: 'Roles, submittals, and placements.', status: 'planned' },
  'engagement-intake': { name: 'Engagement intake', description: 'Intake questionnaires and conflict checks.', status: 'planned' },
};

/** Enterprise is a deployment model across industries, not a vertical. */
export const ENTERPRISE = {
  seoTitle: 'LeadCommand Enterprise',
  h1: 'One platform, configured for how your organisation works.',
  lead: 'For high-volume operators, investment companies, and multi-brand organisations that need custom volume, markets, migration, and a configuration built with us.',
  available: [
    'Custom seats, markets, sender numbers, and messaging volume for real estate acquisition operations',
    'Data migration from your current CRM',
    'Dedicated onboarding and a regular operating review',
    'Volume messaging rates',
  ],
  planned: [
    'Single sign-on and role-based permissions',
    'Multiple business units in one organisation, each with its own industry configuration',
    'A public API and outbound webhooks',
    'Custom fields, pipelines, and automations defined per business unit',
  ],
};

/** Further verticals researched for commercial fit. Not yet configured. */
export const RESEARCHED_VERTICALS: { name: string; why: string; overlap: 'high' | 'medium' | 'low' }[] = [
  { name: 'Land and note investing', why: 'Same owner-outreach, parcel, and offer workflow as real estate acquisitions; mostly terminology and data sources.', overlap: 'high' },
  { name: 'Property management and leasing', why: 'Address-centred records, high-volume texting with renters and owners, showings, and renewals.', overlap: 'high' },
  { name: 'Pest control, lawn, and pool', why: 'Route-based recurring service; fits the home services configuration with recurring plans.', overlap: 'high' },
  { name: 'Legal intake', why: 'High value per lead, fast response wins, but strict advertising and solicitation rules.', overlap: 'medium' },
  { name: 'Medical spas and wellness', why: 'Appointment-driven with memberships; health-privacy rules limit what messages may contain.', overlap: 'medium' },
  { name: 'Franchise and multi-location brands', why: 'One brand, many locations: needs the workspace hierarchy planned for Enterprise.', overlap: 'medium' },
];
