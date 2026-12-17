import { OPT_OUT_AUTOMATION, QUIET_HOURS_AUTOMATION, CORE_MODULES, type VerticalConfig } from '../schema';

export const roofing: VerticalConfig = {
  id: 'roofing',
  name: 'Roofing',
  status: 'preview',
  summary: 'Residential roofing and exteriors: storm-driven outreach, inspections, insurance claims, and production.',
  forWhom: ['Residential roofing contractors', 'Storm restoration companies', 'Exterior remodelers (roofing, siding, gutters)'],
  terminology: {
    contact: 'Homeowner', contacts: 'Homeowners', record: 'Property', records: 'Properties',
    deal: 'Project', deals: 'Projects', pipeline: 'Project pipeline', map: 'Storm map',
  },
  modules: { core: CORE_MODULES, industry: ['storm-targeting', 'property-intelligence'] },
  recordTypes: [
    {
      id: 'project', label: 'Project', plural: 'Projects', primary: true,
      fields: [
        { key: 'scope', label: 'Scope', type: 'select', options: ['Full replacement', 'Repair', 'Gutters', 'Siding'] },
        { key: 'claim', label: 'Insurance claim', type: 'boolean' },
        { key: 'carrier', label: 'Carrier', type: 'text' },
        { key: 'claim_status', label: 'Claim status', type: 'select', options: ['Not filed', 'Filed', 'Adjuster scheduled', 'Approved', 'Denied', 'Supplement'] },
        { key: 'contract_value', label: 'Contract value', type: 'currency' },
        { key: 'squares', label: 'Roof size (squares)', type: 'number' },
      ],
    },
    {
      id: 'property', label: 'Property', plural: 'Properties',
      fields: [
        { key: 'address', label: 'Address', type: 'address' },
        { key: 'roof_age', label: 'Roof age (years)', type: 'number', module: 'property-intelligence' },
        { key: 'material', label: 'Roof material', type: 'select', options: ['Asphalt shingle', 'Metal', 'Tile', 'Flat'] },
        { key: 'hail_size', label: 'Hail size at address (in)', type: 'number', module: 'storm-targeting' },
        { key: 'storm_date', label: 'Storm date', type: 'date', module: 'storm-targeting' },
      ],
    },
    {
      id: 'homeowner', label: 'Homeowner', plural: 'Homeowners',
      fields: [
        { key: 'name', label: 'Name', type: 'text' },
        { key: 'phone', label: 'Mobile', type: 'phone' },
      ],
    },
  ],
  stages: [
    { code: 'storm_lead', label: 'Storm lead', short: 'R1', group: 0 },
    { code: 'inspection_set', label: 'Inspection set', short: 'R2', group: 0 },
    { code: 'inspected', label: 'Inspected', short: 'R3', group: 1 },
    { code: 'claim_filed', label: 'Claim filed', short: 'R4', group: 1 },
    { code: 'adjuster_meeting', label: 'Adjuster meeting', short: 'R5', group: 1 },
    { code: 'contract_signed', label: 'Contract signed', short: 'R6', group: 2 },
    { code: 'materials_ordered', label: 'Materials ordered', short: 'R7', group: 3 },
    { code: 'installed', label: 'Installed', short: 'R8', group: 3 },
    { code: 'paid', label: 'Final payment', short: 'R9', group: 3, terminal: true },
  ],
  widgets: [
    { id: 'storm', label: 'Homes in latest swath', kind: 'kpi', description: 'Properties inside the most recent hail event' },
    { id: 'inspections', label: 'Inspections this week', kind: 'kpi', description: 'Scheduled roof inspections' },
    { id: 'claims', label: 'Claims in progress', kind: 'kpi', description: 'Filed and awaiting adjuster or approval' },
    { id: 'signed', label: 'Contracts signed', kind: 'kpi', description: 'Signed projects, last 30 days' },
    { id: 'map', label: 'Storm map', kind: 'map', description: 'Hail swaths, roof age, and project status' },
  ],
  automations: [
    { id: 'storm-campaign', name: 'Storm response', trigger: 'Hail event of 1 inch or more over a saved territory', conditions: ['Roof older than 8 years', 'Not contacted in the last 30 days', 'Inside local send window'], actions: ['Build an audience from the swath', 'Draft an inspection-offer campaign for approval'], humanReview: true },
    { id: 'adjuster-reminder', name: 'Adjuster meeting reminder', trigger: 'Adjuster meeting within 24 hours', conditions: ['Claim filed'], actions: ['Remind the homeowner', 'Assign the project manager to attend'] },
    { id: 'supplement', name: 'Supplement watch', trigger: 'Claim approved below the measured scope', conditions: ['Measurement report attached'], actions: ['Create a supplement task for the claims specialist'] },
    OPT_OUT_AUTOMATION,
    QUIET_HOURS_AUTOMATION,
  ],
  templates: [
    { id: 'storm', name: 'Post-storm inspection', stage: 'storm_lead', channel: 'sms', body: 'Hi {first_name}, {company} here. Hail moved through {neighborhood} on {storm_date}. Want a free roof inspection this week?' },
    { id: 'adjuster', name: 'Adjuster prep', stage: 'adjuster_meeting', channel: 'sms', body: 'Hi {first_name}, your adjuster visit is {meeting_time}. {rep} will be there to walk the roof with them.' },
    { id: 'install', name: 'Install day', stage: 'materials_ordered', channel: 'sms', body: 'Hi {first_name}, materials are confirmed. Your crew arrives {install_date} around 7 AM.' },
  ],
  reports: [
    { id: 'storm-roi', name: 'Storm response', measures: ['Homes reached', 'Inspections set', 'Contracts signed'], dimensions: ['Storm event', 'Territory'] },
    { id: 'claims', name: 'Claim outcomes', measures: ['Approval rate', 'Supplement rate', 'Days to approval'], dimensions: ['Carrier', 'Adjuster'] },
    { id: 'reps', name: 'Rep performance', measures: ['Inspections', 'Close rate', 'Average contract value'], dimensions: ['Sales rep'] },
  ],
  integrations: [
    { name: 'TextGrid', category: 'Messaging', purpose: 'Two-way SMS with homeowners', status: 'available' },
    { name: 'Google Street View', category: 'Property imagery', purpose: 'Street-level view of the roof line', status: 'available' },
    { name: 'Hail and storm data', category: 'Storm intelligence', purpose: 'Swath polygons and hail size by address', status: 'needed' },
    { name: 'Roof measurement reports', category: 'Estimating', purpose: 'Attach measured squares to the project', status: 'needed' },
    { name: 'DocuSign', category: 'Contracts', purpose: 'Contingency agreements and contracts', status: 'rollout' },
  ],
  onboarding: [
    { step: 'Territories', detail: 'Save the neighbourhoods and counties you work so storm alerts can trigger.' },
    { step: 'Import', detail: 'Import past customers and canvassing lists with property addresses.' },
    { step: 'Claims workflow', detail: 'Configure carrier and claim-status fields to match how your office runs claims.' },
    { step: 'Storm playbook', detail: 'Approve the storm-response templates before the next event, not during it.' },
  ],
  differences: [
    'Demand arrives in bursts after weather events, so audiences are built from storm swaths, not static lists.',
    'A third party, the insurance carrier, sits in the middle of the deal, with its own meetings and approvals.',
    'Projects move into production with materials, crews, and install dates after the contract is signed.',
  ],
  compliance: [
    'Storm outreach is marketing: it needs prior consent for automated texts and honours opt-outs and quiet hours.',
    'Several states restrict contractors from negotiating claims on a homeowner’s behalf; templates avoid claim-negotiation language.',
  ],
};
