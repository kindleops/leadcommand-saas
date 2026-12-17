import { OPT_OUT_AUTOMATION, QUIET_HOURS_AUTOMATION, CORE_MODULES, type VerticalConfig } from '../schema';

export const homeServices: VerticalConfig = {
  id: 'home-services',
  name: 'Home services',
  status: 'preview',
  summary: 'HVAC, plumbing, electrical, and other trades: inbound requests, estimates, booked jobs, and maintenance memberships.',
  forWhom: ['HVAC, plumbing, and electrical contractors', 'Pest control, lawn, and pool service companies', 'Multi-truck residential service businesses'],
  terminology: {
    contact: 'Homeowner', contacts: 'Homeowners', record: 'Job', records: 'Jobs',
    deal: 'Job', deals: 'Jobs', pipeline: 'Job pipeline', map: 'Service map',
  },
  modules: { core: CORE_MODULES, industry: ['service-dispatch'] },
  recordTypes: [
    {
      id: 'job', label: 'Job', plural: 'Jobs', primary: true,
      fields: [
        { key: 'service_type', label: 'Service type', type: 'select', options: ['Repair', 'Install', 'Maintenance', 'Inspection', 'Emergency'] },
        { key: 'trade', label: 'Trade', type: 'select', options: ['HVAC', 'Plumbing', 'Electrical', 'Pest', 'Lawn'] },
        { key: 'urgency', label: 'Urgency', type: 'select', options: ['Emergency', 'This week', 'Flexible'] },
        { key: 'estimate', label: 'Estimate', type: 'currency' },
        { key: 'window', label: 'Arrival window', type: 'text', module: 'service-dispatch' },
        { key: 'technician', label: 'Technician', type: 'text', module: 'service-dispatch' },
      ],
    },
    {
      id: 'home', label: 'Home', plural: 'Homes',
      fields: [
        { key: 'address', label: 'Address', type: 'address' },
        { key: 'system_age', label: 'Equipment age (years)', type: 'number' },
        { key: 'membership', label: 'Maintenance plan', type: 'select', options: ['None', 'Basic', 'Premium'] },
      ],
    },
    {
      id: 'homeowner', label: 'Homeowner', plural: 'Homeowners',
      fields: [
        { key: 'name', label: 'Name', type: 'text' },
        { key: 'phone', label: 'Mobile', type: 'phone' },
        { key: 'source', label: 'Lead source', type: 'select', options: ['Web form', 'Phone', 'Referral', 'Local listing', 'Reminder campaign'] },
      ],
    },
  ],
  stages: [
    { code: 'new_request', label: 'New request', short: 'J1', group: 0 },
    { code: 'contacted', label: 'Contacted', short: 'J2', group: 0 },
    { code: 'estimate_scheduled', label: 'Estimate scheduled', short: 'J3', group: 1 },
    { code: 'estimate_sent', label: 'Estimate sent', short: 'J4', group: 1 },
    { code: 'booked', label: 'Booked', short: 'J5', group: 2 },
    { code: 'completed', label: 'Completed', short: 'J6', group: 3 },
    { code: 'reviewed', label: 'Paid and reviewed', short: 'J7', group: 3, terminal: true },
  ],
  widgets: [
    { id: 'requests', label: 'New requests', kind: 'kpi', description: 'Inbound requests today' },
    { id: 'speed', label: 'Median first response', kind: 'kpi', description: 'Minutes from request to first reply' },
    { id: 'booked', label: 'Jobs booked', kind: 'kpi', description: 'Booked jobs, last 7 days' },
    { id: 'estimates', label: 'Open estimates', kind: 'kpi', description: 'Estimates awaiting a decision' },
    { id: 'board', label: 'Today’s board', kind: 'list', description: 'Jobs by technician and arrival window' },
  ],
  automations: [
    { id: 'speed-to-lead', name: 'Speed to lead', trigger: 'New web or phone request', conditions: ['Inside local send window'], actions: ['Text the homeowner within a minute', 'Offer the next two arrival windows'], advancesTo: 'contacted' },
    { id: 'estimate-follow-up', name: 'Estimate follow-up', trigger: 'Estimate sent and no reply in 48 hours', conditions: ['Contactable'], actions: ['Send a follow-up', 'Create a call task for the comfort advisor'] },
    { id: 'review-request', name: 'Review request', trigger: 'Job marked completed', conditions: ['No open complaint'], actions: ['Request a review the next morning'], advancesTo: 'reviewed' },
    { id: 'maintenance-reminder', name: 'Seasonal maintenance reminder', trigger: 'Membership visit due within 30 days', conditions: ['Active maintenance plan'], actions: ['Offer tune-up appointments'] },
    OPT_OUT_AUTOMATION,
    QUIET_HOURS_AUTOMATION,
  ],
  templates: [
    { id: 'first-touch', name: 'Request received', stage: 'new_request', channel: 'sms', body: 'Hi {first_name}, it’s {company}. We got your request about your {service_type}. Can a tech come by {window_1} or {window_2}?' },
    { id: 'estimate', name: 'Estimate follow-up', stage: 'estimate_sent', channel: 'sms', body: 'Hi {first_name}, any questions on the estimate for {service_type}? Happy to walk you through the options.' },
    { id: 'review', name: 'Review request', stage: 'reviewed', channel: 'sms', body: 'Thanks for choosing {company}, {first_name}. Would you mind leaving a quick review? {review_link}' },
  ],
  reports: [
    { id: 'speed', name: 'Speed to lead', measures: ['Median first response', 'Booked rate by response time'], dimensions: ['Source', 'Hour of day'] },
    { id: 'close', name: 'Estimate close rate', measures: ['Estimates sent', 'Booked', 'Average ticket'], dimensions: ['Comfort advisor', 'Trade'] },
    { id: 'memberships', name: 'Membership retention', measures: ['Active plans', 'Renewals', 'Lapsed'], dimensions: ['Plan', 'Month'] },
  ],
  integrations: [
    { name: 'TextGrid', category: 'Messaging', purpose: 'Two-way SMS with homeowners', status: 'available' },
    { name: 'Field service management', category: 'Scheduling', purpose: 'Sync booked jobs and technician schedules', status: 'needed' },
    { name: 'Online booking and web forms', category: 'Lead capture', purpose: 'Create requests from the website', status: 'needed' },
    { name: 'Review platforms', category: 'Reputation', purpose: 'Send and track review requests', status: 'needed' },
  ],
  onboarding: [
    { step: 'Service area', detail: 'Draw the service area and set local hours and emergency rules.' },
    { step: 'Lead sources', detail: 'Connect web forms and the main business line so every request lands in the inbox.' },
    { step: 'Price book and templates', detail: 'Load services and the request, estimate, and review templates.' },
    { step: 'Memberships', detail: 'Import maintenance plans so reminders run on schedule.' },
  ],
  differences: [
    'Leads are mostly inbound, so speed to first response matters more than list eligibility.',
    'The job, not the property, moves through the pipeline, and a home can have many jobs a year.',
    'Scheduling windows and technician capacity decide what can be offered in the first reply.',
    'Revenue repeats: maintenance memberships and review requests drive the back half of the lifecycle.',
  ],
  compliance: [
    'Homeowners who request service give a basis for transactional replies; marketing reminders still need consent and honour opt-outs.',
    'Quiet hours apply to every outbound text, including reminders.',
  ],
};
