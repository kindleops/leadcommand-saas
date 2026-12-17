import { OPT_OUT_AUTOMATION, QUIET_HOURS_AUTOMATION, CORE_MODULES, type VerticalConfig } from '../schema';

export const b2bSales: VerticalConfig = {
  id: 'b2b-sales',
  name: 'B2B sales',
  status: 'preview',
  summary: 'Account-based sales for small and mid-sized B2B teams: multi-contact accounts, sequences, meetings, and opportunities.',
  forWhom: ['B2B sales teams of 2 to 30 reps', 'Founder-led sales', 'Distributors and wholesale suppliers'],
  terminology: {
    contact: 'Prospect', contacts: 'Prospects', record: 'Account', records: 'Accounts',
    deal: 'Opportunity', deals: 'Opportunities', pipeline: 'Sales pipeline', map: 'Territory map',
  },
  modules: { core: CORE_MODULES, industry: ['account-intelligence'] },
  recordTypes: [
    {
      id: 'opportunity', label: 'Opportunity', plural: 'Opportunities', primary: true,
      fields: [
        { key: 'amount', label: 'Annual value', type: 'currency' },
        { key: 'close_date', label: 'Expected close', type: 'date' },
        { key: 'champion', label: 'Champion', type: 'text' },
        { key: 'decision_maker', label: 'Economic buyer identified', type: 'boolean' },
        { key: 'competitor', label: 'Competitor', type: 'text' },
      ],
    },
    {
      id: 'account', label: 'Account', plural: 'Accounts',
      fields: [
        { key: 'company', label: 'Company', type: 'text' },
        { key: 'industry', label: 'Industry', type: 'text' },
        { key: 'employees', label: 'Employees', type: 'number', module: 'account-intelligence' },
        { key: 'fit_score', label: 'Fit score', type: 'number', module: 'account-intelligence' },
        { key: 'region', label: 'Territory', type: 'text' },
      ],
    },
    {
      id: 'prospect', label: 'Prospect', plural: 'Prospects',
      fields: [
        { key: 'name', label: 'Name', type: 'text' },
        { key: 'title', label: 'Title', type: 'text' },
        { key: 'email', label: 'Email', type: 'email' },
        { key: 'phone', label: 'Mobile', type: 'phone' },
      ],
    },
  ],
  stages: [
    { code: 'prospecting', label: 'Prospecting', short: 'O1', group: 0 },
    { code: 'engaged', label: 'Engaged', short: 'O2', group: 0 },
    { code: 'discovery', label: 'Discovery', short: 'O3', group: 1 },
    { code: 'demo', label: 'Demo', short: 'O4', group: 1 },
    { code: 'proposal', label: 'Proposal', short: 'O5', group: 2 },
    { code: 'negotiation', label: 'Negotiation', short: 'O6', group: 2 },
    { code: 'won', label: 'Closed won', short: 'O7', group: 3, terminal: true },
  ],
  widgets: [
    { id: 'meetings', label: 'Meetings booked', kind: 'kpi', description: 'First meetings, last 7 days' },
    { id: 'pipeline', label: 'Pipeline value', kind: 'kpi', description: 'Open opportunity value' },
    { id: 'coverage', label: 'Pipeline coverage', kind: 'kpi', description: 'Open pipeline against quota' },
    { id: 'won', label: 'Won this quarter', kind: 'kpi', description: 'Closed-won value' },
  ],
  automations: [
    { id: 'meeting-booked', name: 'Meeting booked', trigger: 'Prospect accepts a meeting', conditions: ['Account not already in an open opportunity'], actions: ['Create an opportunity', 'Stop the outreach sequence for every contact at the account'], advancesTo: 'discovery' },
    { id: 'multi-thread', name: 'Multi-thread the account', trigger: 'Opportunity reaches demo with a single contact', conditions: ['No economic buyer identified'], actions: ['Suggest two more contacts at the account', 'Create a task for the rep'] },
    { id: 'stalled', name: 'Stalled opportunity', trigger: 'No activity for 14 days', conditions: ['Stage proposal or later'], actions: ['Alert the rep and their manager'] },
    OPT_OUT_AUTOMATION,
    QUIET_HOURS_AUTOMATION,
  ],
  templates: [
    { id: 'intro', name: 'Intro email', stage: 'prospecting', channel: 'email', body: 'Hi {first_name}, I noticed {company} is {trigger_event}. Teams like {peer_company} use us to {outcome}. Worth 20 minutes next week?' },
    { id: 'follow', name: 'Follow-up', stage: 'engaged', channel: 'email', body: 'Hi {first_name}, following up on my note. Would {meeting_slot} work for a short call?' },
    { id: 'recap', name: 'Demo recap', stage: 'demo', channel: 'email', body: 'Thanks for the time today, {first_name}. Recap and next steps are below.' },
  ],
  reports: [
    { id: 'forecast', name: 'Forecast', measures: ['Commit', 'Best case', 'Pipeline'], dimensions: ['Rep', 'Quarter'] },
    { id: 'sequence', name: 'Sequence performance', measures: ['Reply rate', 'Meeting rate'], dimensions: ['Sequence', 'Step'] },
    { id: 'velocity', name: 'Deal velocity', measures: ['Days in stage', 'Win rate'], dimensions: ['Segment', 'Source'] },
  ],
  integrations: [
    { name: 'Brevo', category: 'Email', purpose: 'Sending and tracking email', status: 'rollout' },
    { name: 'TextGrid', category: 'Messaging', purpose: 'SMS to prospects who have opted in', status: 'available' },
    { name: 'Calendar', category: 'Scheduling', purpose: 'Booking links and meeting sync', status: 'needed' },
    { name: 'Company data enrichment', category: 'Data', purpose: 'Firmographics and contact discovery', status: 'needed' },
  ],
  onboarding: [
    { step: 'Ideal customer profile', detail: 'Define the account fit criteria the fit score uses.' },
    { step: 'Import', detail: 'Import accounts and contacts from your current CRM.' },
    { step: 'Sequences', detail: 'Build the first email sequence and its stop rules.' },
    { step: 'Forecast', detail: 'Set quotas and forecast categories.' },
  ],
  differences: [
    'The account, with several contacts, is the unit of work, not a single person or address.',
    'Outreach is email-first with sequences; one reply should pause outreach to the whole account.',
    'Forecasting by stage and close date matters more than daily send capacity.',
  ],
  compliance: [
    'Commercial email needs a working unsubscribe and accurate sender identification (CAN-SPAM; GDPR and PECR for EU and UK prospects).',
    'SMS to business contacts still needs consent and honours opt-outs and quiet hours.',
  ],
};
