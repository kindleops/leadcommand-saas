import { OPT_OUT_AUTOMATION, QUIET_HOURS_AUTOMATION, CORE_MODULES, type VerticalConfig } from '../schema';

export const solar: VerticalConfig = {
  id: 'solar',
  name: 'Solar',
  status: 'preview',
  summary: 'Residential solar and storage: qualification on roof and usage, proposals, financing, permitting, and interconnection.',
  forWhom: ['Residential solar installers', 'Solar sales organisations and dealers', 'Battery storage installers'],
  terminology: {
    contact: 'Homeowner', contacts: 'Homeowners', record: 'Site', records: 'Sites',
    deal: 'Project', deals: 'Projects', pipeline: 'Project pipeline', map: 'Site map',
  },
  modules: { core: CORE_MODULES, industry: ['solar-proposals', 'property-intelligence'] },
  recordTypes: [
    {
      id: 'project', label: 'Project', plural: 'Projects', primary: true,
      fields: [
        { key: 'system_kw', label: 'System size (kW)', type: 'number', module: 'solar-proposals' },
        { key: 'battery', label: 'Battery', type: 'boolean' },
        { key: 'financing', label: 'Financing', type: 'select', options: ['Cash', 'Loan', 'Lease', 'PPA'] },
        { key: 'contract_value', label: 'Contract value', type: 'currency' },
        { key: 'permit_status', label: 'Permit status', type: 'select', options: ['Not submitted', 'Submitted', 'Approved'] },
        { key: 'interconnection', label: 'Interconnection', type: 'select', options: ['Not submitted', 'Pending', 'Approved', 'Permission to operate'] },
      ],
    },
    {
      id: 'site', label: 'Site', plural: 'Sites',
      fields: [
        { key: 'address', label: 'Address', type: 'address' },
        { key: 'monthly_bill', label: 'Average electric bill', type: 'currency' },
        { key: 'utility', label: 'Utility', type: 'text' },
        { key: 'roof_age', label: 'Roof age (years)', type: 'number', module: 'property-intelligence' },
        { key: 'shading', label: 'Shading', type: 'select', options: ['Low', 'Medium', 'High'], module: 'solar-proposals' },
        { key: 'owner_occupied', label: 'Owner occupied', type: 'boolean' },
      ],
    },
  ],
  stages: [
    { code: 'lead', label: 'Lead', short: 'P1', group: 0 },
    { code: 'qualified', label: 'Qualified', short: 'P2', group: 1 },
    { code: 'site_survey', label: 'Site survey', short: 'P3', group: 1 },
    { code: 'proposal', label: 'Proposal', short: 'P4', group: 2 },
    { code: 'signed', label: 'Signed', short: 'P5', group: 2 },
    { code: 'permitting', label: 'Permitting', short: 'P6', group: 3 },
    { code: 'installed', label: 'Installed', short: 'P7', group: 3 },
    { code: 'pto', label: 'Permission to operate', short: 'P8', group: 3, terminal: true },
  ],
  widgets: [
    { id: 'qualified', label: 'Qualified leads', kind: 'kpi', description: 'Owner-occupied, suitable roof, bill above threshold' },
    { id: 'proposals', label: 'Proposals out', kind: 'kpi', description: 'Proposals awaiting a decision' },
    { id: 'kw', label: 'kW signed', kind: 'kpi', description: 'Signed capacity, last 30 days' },
    { id: 'pto', label: 'Days to PTO', kind: 'kpi', description: 'Median days from signature to permission to operate' },
  ],
  automations: [
    { id: 'qualify', name: 'Qualification', trigger: 'Homeowner replies with an electric bill amount', conditions: ['Owner occupied', 'Bill above the configured threshold'], actions: ['Mark qualified', 'Offer a site survey'], advancesTo: 'qualified' },
    { id: 'milestones', name: 'Milestone updates', trigger: 'Permit or interconnection status changes', conditions: ['Signed project'], actions: ['Text the homeowner a status update', 'Notify the project coordinator'] },
    { id: 'cancel-risk', name: 'Cancellation risk', trigger: 'No homeowner contact for 14 days after signing', conditions: ['Before installation'], actions: ['Create a check-in task for the sales rep'] },
    OPT_OUT_AUTOMATION,
    QUIET_HOURS_AUTOMATION,
  ],
  templates: [
    { id: 'bill', name: 'Bill question', stage: 'lead', channel: 'sms', body: 'Hi {first_name}, {company} here. Roughly what is your average monthly electric bill? That tells us if solar makes sense for your home.' },
    { id: 'survey', name: 'Site survey', stage: 'site_survey', channel: 'sms', body: 'Great news, {first_name}. Your home looks like a fit. Can our surveyor visit {survey_slot}?' },
    { id: 'permit', name: 'Permit approved', stage: 'permitting', channel: 'sms', body: 'Hi {first_name}, your permit is approved. Next we’ll schedule installation.' },
  ],
  reports: [
    { id: 'funnel', name: 'Lead to signature', measures: ['Leads', 'Qualified', 'Proposals', 'Signed'], dimensions: ['Source', 'Rep'] },
    { id: 'cycle', name: 'Install cycle time', measures: ['Days to permit', 'Days to install', 'Days to PTO'], dimensions: ['Utility', 'Jurisdiction'] },
    { id: 'cancellations', name: 'Cancellations', measures: ['Cancel rate', 'Stage at cancellation'], dimensions: ['Financing type', 'Rep'] },
  ],
  integrations: [
    { name: 'TextGrid', category: 'Messaging', purpose: 'Two-way SMS with homeowners', status: 'available' },
    { name: 'Solar design and proposal tools', category: 'Design', purpose: 'Attach system designs and proposals', status: 'needed' },
    { name: 'Financing portals', category: 'Financing', purpose: 'Track loan and lease approvals', status: 'needed' },
    { name: 'DocuSign', category: 'Contracts', purpose: 'Installation agreements', status: 'rollout' },
  ],
  onboarding: [
    { step: 'Qualification rules', detail: 'Set the bill threshold, roof-age limit, and service territory.' },
    { step: 'Milestones', detail: 'Map your permitting and interconnection steps to project stages.' },
    { step: 'Templates', detail: 'Load qualification, survey, and milestone-update templates.' },
  ],
  differences: [
    'Qualification depends on the site (roof, shading, usage, ownership), not only on interest.',
    'After signature the lifecycle is long and external: permits, utilities, and inspections drive it.',
    'Proactive milestone updates reduce cancellations between signing and installation.',
  ],
  compliance: [
    'Automated marketing texts require prior express written consent; opt-outs and quiet hours apply.',
    'Savings and financing claims in templates need review against state consumer-protection rules.',
  ],
};
