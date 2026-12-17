import { OPT_OUT_AUTOMATION, QUIET_HOURS_AUTOMATION, CORE_MODULES, type VerticalConfig } from '../schema';

/**
 * Planned verticals. These configurations are researched drafts: they describe how the
 * universal platform would be configured, and are published so prospective customers can
 * see the intended shape and tell us what is missing. None of them is available today.
 */

export const marketingAgencies: VerticalConfig = {
  id: 'marketing-agencies',
  name: 'Marketing agencies',
  status: 'planned',
  summary: 'Agencies running lead generation and follow-up for many clients, each in its own isolated workspace.',
  forWhom: ['Lead-generation and performance agencies', 'Agencies offering appointment setting to local businesses'],
  terminology: { contact: 'Lead', contacts: 'Leads', record: 'Client', records: 'Clients', deal: 'Appointment', deals: 'Appointments', pipeline: 'Lead pipeline', map: null },
  modules: { core: CORE_MODULES, industry: ['client-workspaces'] },
  recordTypes: [
    { id: 'lead', label: 'Lead', plural: 'Leads', primary: true, fields: [
      { key: 'campaign', label: 'Ad campaign', type: 'text' },
      { key: 'source', label: 'Source', type: 'select', options: ['Paid social', 'Paid search', 'Landing page', 'Referral'] },
      { key: 'appointment', label: 'Appointment time', type: 'date' },
    ] },
    { id: 'client', label: 'Client', plural: 'Clients', fields: [
      { key: 'business', label: 'Business', type: 'text' },
      { key: 'retainer', label: 'Monthly retainer', type: 'currency' },
      { key: 'industry_config', label: 'Client industry configuration', type: 'text', module: 'client-workspaces' },
    ] },
  ],
  stages: [
    { code: 'new', label: 'New lead', short: 'A1', group: 0 },
    { code: 'contacted', label: 'Contacted', short: 'A2', group: 0 },
    { code: 'qualified', label: 'Qualified', short: 'A3', group: 1 },
    { code: 'booked', label: 'Appointment booked', short: 'A4', group: 2 },
    { code: 'showed', label: 'Showed', short: 'A5', group: 3 },
    { code: 'sold', label: 'Sold', short: 'A6', group: 3, terminal: true },
  ],
  widgets: [
    { id: 'cpl', label: 'Cost per lead', kind: 'kpi', description: 'By client and campaign' },
    { id: 'show', label: 'Show rate', kind: 'kpi', description: 'Booked appointments that showed' },
  ],
  automations: [
    { id: 'instant', name: 'Instant follow-up', trigger: 'Lead form submitted', conditions: ['Consent captured on the form'], actions: ['Text within a minute', 'Offer booking times'], advancesTo: 'contacted' },
    { id: 'no-show', name: 'No-show recovery', trigger: 'Appointment missed', conditions: ['Contactable'], actions: ['Offer to reschedule'] },
    OPT_OUT_AUTOMATION, QUIET_HOURS_AUTOMATION,
  ],
  templates: [{ id: 'instant', name: 'Instant reply', stage: 'new', channel: 'sms', body: 'Hi {first_name}, thanks for your interest in {client_business}. Can we book a quick call? {booking_link}' }],
  reports: [{ id: 'client', name: 'Client results', measures: ['Leads', 'Booked', 'Showed', 'Cost per appointment'], dimensions: ['Client', 'Campaign'] }],
  integrations: [
    { name: 'Ad platform lead forms', category: 'Lead capture', purpose: 'Create leads from ad forms in real time', status: 'needed' },
    { name: 'Calendar', category: 'Scheduling', purpose: 'Booking and reminders', status: 'needed' },
  ],
  onboarding: [{ step: 'Client workspaces', detail: 'Create an isolated workspace per client, each with its own numbers, consent records, and industry configuration.' }],
  differences: [
    'One operator manages many clients, so workspace isolation and white-label reporting come first.',
    'Each client may itself use a different industry configuration.',
  ],
  compliance: ['Each client needs its own sender registration and consent records; opt-outs must never leak across clients.'],
};

export const automotive: VerticalConfig = {
  id: 'automotive',
  name: 'Automotive',
  status: 'planned',
  summary: 'Dealership sales and service: internet leads, trade-ins, test drives, and service-to-sales follow-up.',
  forWhom: ['Independent and franchise dealerships', 'Dealer groups'],
  terminology: { contact: 'Shopper', contacts: 'Shoppers', record: 'Vehicle', records: 'Vehicles', deal: 'Deal', deals: 'Deals', pipeline: 'Sales pipeline', map: null },
  modules: { core: CORE_MODULES, industry: ['vehicle-inventory'] },
  recordTypes: [
    { id: 'deal', label: 'Deal', plural: 'Deals', primary: true, fields: [
      { key: 'vehicle_interest', label: 'Vehicle of interest', type: 'text', module: 'vehicle-inventory' },
      { key: 'trade_in', label: 'Trade-in', type: 'boolean' },
      { key: 'payment_type', label: 'Payment', type: 'select', options: ['Cash', 'Finance', 'Lease'] },
    ] },
    { id: 'vehicle', label: 'Vehicle', plural: 'Vehicles', fields: [
      { key: 'vin', label: 'VIN', type: 'text', module: 'vehicle-inventory' },
      { key: 'price', label: 'Price', type: 'currency' },
    ] },
  ],
  stages: [
    { code: 'inquiry', label: 'Inquiry', short: 'V1', group: 0 },
    { code: 'appointment', label: 'Appointment', short: 'V2', group: 1 },
    { code: 'test_drive', label: 'Test drive', short: 'V3', group: 1 },
    { code: 'desking', label: 'Desking', short: 'V4', group: 2 },
    { code: 'sold', label: 'Sold', short: 'V5', group: 3 },
    { code: 'delivered', label: 'Delivered', short: 'V6', group: 3, terminal: true },
  ],
  widgets: [{ id: 'appts', label: 'Appointments set', kind: 'kpi', description: 'Showroom appointments, last 7 days' }],
  automations: [
    { id: 'price-drop', name: 'Price-drop alert', trigger: 'Price reduced on a vehicle a shopper viewed', conditions: ['Shopper consented to alerts'], actions: ['Notify the shopper', 'Alert the salesperson'] },
    OPT_OUT_AUTOMATION, QUIET_HOURS_AUTOMATION,
  ],
  templates: [{ id: 'inquiry', name: 'Inquiry reply', stage: 'inquiry', channel: 'sms', body: 'Hi {first_name}, the {vehicle} is still available. Would you like to see it {slot_1} or {slot_2}?' }],
  reports: [{ id: 'source', name: 'Lead source ROI', measures: ['Leads', 'Appointments', 'Sold'], dimensions: ['Source', 'Salesperson'] }],
  integrations: [
    { name: 'Dealer management system', category: 'Inventory and deals', purpose: 'Inventory and sold-deal sync', status: 'needed' },
    { name: 'Listing marketplaces', category: 'Lead capture', purpose: 'Internet lead ingestion', status: 'needed' },
  ],
  onboarding: [{ step: 'Inventory', detail: 'Connect inventory so replies reference real vehicles and availability.' }],
  differences: ['Replies must reference live inventory, and trade-in and financing shape the deal.'],
  compliance: ['Dealers are subject to the FTC Safeguards Rule for customer financial data; marketing texts need consent.'],
};

export const mortgage: VerticalConfig = {
  id: 'mortgage',
  name: 'Mortgage',
  status: 'planned',
  summary: 'Loan officers and brokerages: pre-qualification, application, processing milestones, and past-client follow-up.',
  forWhom: ['Loan officers and teams', 'Mortgage brokerages'],
  terminology: { contact: 'Borrower', contacts: 'Borrowers', record: 'Loan', records: 'Loans', deal: 'Loan', deals: 'Loans', pipeline: 'Loan pipeline', map: null },
  modules: { core: CORE_MODULES, industry: ['loan-pipeline'] },
  recordTypes: [
    { id: 'loan', label: 'Loan', plural: 'Loans', primary: true, fields: [
      { key: 'loan_type', label: 'Loan type', type: 'select', options: ['Purchase', 'Refinance', 'HELOC'] },
      { key: 'amount', label: 'Loan amount', type: 'currency' },
      { key: 'rate_lock_expires', label: 'Rate lock expires', type: 'date', module: 'loan-pipeline' },
      { key: 'referral_partner', label: 'Referral partner', type: 'text' },
    ] },
  ],
  stages: [
    { code: 'lead', label: 'Lead', short: 'M1', group: 0 },
    { code: 'prequalified', label: 'Pre-qualified', short: 'M2', group: 1 },
    { code: 'application', label: 'Application', short: 'M3', group: 1 },
    { code: 'processing', label: 'Processing', short: 'M4', group: 2 },
    { code: 'underwriting', label: 'Underwriting', short: 'M5', group: 2 },
    { code: 'clear_to_close', label: 'Clear to close', short: 'M6', group: 3 },
    { code: 'funded', label: 'Funded', short: 'M7', group: 3, terminal: true },
  ],
  widgets: [{ id: 'locks', label: 'Locks expiring', kind: 'list', description: 'Rate locks expiring in 7 days' }],
  automations: [
    { id: 'milestone', name: 'Milestone updates', trigger: 'Loan stage changes', conditions: ['Borrower and referral partner opted in'], actions: ['Update borrower and partner'] },
    OPT_OUT_AUTOMATION, QUIET_HOURS_AUTOMATION,
  ],
  templates: [{ id: 'docs', name: 'Documents needed', stage: 'processing', channel: 'sms', body: 'Hi {first_name}, we just need {document} to keep your loan moving. You can upload it here: {portal_link}' }],
  reports: [{ id: 'pull-through', name: 'Pull-through', measures: ['Applications', 'Funded', 'Pull-through rate'], dimensions: ['Loan officer', 'Referral partner'] }],
  integrations: [{ name: 'Loan origination system', category: 'Loans', purpose: 'Milestone and status sync', status: 'needed' }],
  onboarding: [{ step: 'Compliance review', detail: 'Templates and consent capture reviewed against lending rules before launch.' }],
  differences: ['The lifecycle is regulated and document-driven, with referral partners kept informed.'],
  compliance: [
    'Heavier regulation: TILA, RESPA, fair-lending, GLBA privacy, and state licensing rules all touch communications.',
    'Planned for after the communications compliance layer supports per-tenant consent ledgers and template approvals.',
  ],
};

export const insurance: VerticalConfig = {
  id: 'insurance',
  name: 'Insurance',
  status: 'planned',
  summary: 'Agencies selling personal and commercial lines: quoting, binding, renewals, and cross-sell.',
  forWhom: ['Independent and captive insurance agencies'],
  terminology: { contact: 'Client', contacts: 'Clients', record: 'Policy', records: 'Policies', deal: 'Quote', deals: 'Quotes', pipeline: 'Quote pipeline', map: null },
  modules: { core: CORE_MODULES, industry: ['policy-renewals'] },
  recordTypes: [
    { id: 'quote', label: 'Quote', plural: 'Quotes', primary: true, fields: [
      { key: 'line', label: 'Line', type: 'select', options: ['Auto', 'Home', 'Life', 'Commercial'] },
      { key: 'premium', label: 'Premium', type: 'currency' },
      { key: 'renewal_date', label: 'Renewal date', type: 'date', module: 'policy-renewals' },
    ] },
  ],
  stages: [
    { code: 'lead', label: 'Lead', short: 'I1', group: 0 },
    { code: 'quoting', label: 'Quoting', short: 'I2', group: 1 },
    { code: 'quoted', label: 'Quoted', short: 'I3', group: 2 },
    { code: 'bound', label: 'Bound', short: 'I4', group: 3, terminal: true },
  ],
  widgets: [{ id: 'renewals', label: 'Renewals due', kind: 'list', description: 'Policies renewing in 45 days' }],
  automations: [
    { id: 'renewal', name: 'Renewal review', trigger: 'Policy renews in 45 days', conditions: ['Client opted in'], actions: ['Offer a coverage review'] },
    OPT_OUT_AUTOMATION, QUIET_HOURS_AUTOMATION,
  ],
  templates: [{ id: 'quote', name: 'Quote ready', stage: 'quoted', channel: 'sms', body: 'Hi {first_name}, your {line} quote is ready. Want me to walk you through it?' }],
  reports: [{ id: 'retention', name: 'Retention', measures: ['Renewal rate', 'Policies per client'], dimensions: ['Line', 'Producer'] }],
  integrations: [{ name: 'Agency management system', category: 'Policies', purpose: 'Policy and renewal sync', status: 'needed' }],
  onboarding: [{ step: 'Compliance review', detail: 'Templates reviewed against state insurance marketing rules before launch.' }],
  differences: ['Revenue is recurring: renewals and cross-sell matter as much as new business.'],
  compliance: ['State insurance marketing and licensing rules apply; consent capture for lead-generation sources needs per-tenant records.'],
};

export const recruiting: VerticalConfig = {
  id: 'recruiting',
  name: 'Recruiting',
  status: 'planned',
  summary: 'Agency and in-house recruiters: candidate outreach, screening, interviews, and placements.',
  forWhom: ['Staffing and recruiting agencies', 'High-volume hourly hiring teams'],
  terminology: { contact: 'Candidate', contacts: 'Candidates', record: 'Role', records: 'Roles', deal: 'Placement', deals: 'Placements', pipeline: 'Candidate pipeline', map: null },
  modules: { core: CORE_MODULES, industry: ['candidate-placement'] },
  recordTypes: [
    { id: 'application', label: 'Application', plural: 'Applications', primary: true, fields: [
      { key: 'role', label: 'Role', type: 'text' },
      { key: 'availability', label: 'Availability', type: 'select', options: ['Immediate', '2 weeks', '1 month+'] },
      { key: 'pay_expectation', label: 'Pay expectation', type: 'currency' },
      { key: 'fee', label: 'Placement fee', type: 'currency', module: 'candidate-placement' },
    ] },
  ],
  stages: [
    { code: 'sourced', label: 'Sourced', short: 'C1', group: 0 },
    { code: 'screened', label: 'Screened', short: 'C2', group: 1 },
    { code: 'interview', label: 'Interview', short: 'C3', group: 1 },
    { code: 'offer', label: 'Offer', short: 'C4', group: 2 },
    { code: 'placed', label: 'Placed', short: 'C5', group: 3, terminal: true },
  ],
  widgets: [{ id: 'interviews', label: 'Interviews this week', kind: 'kpi', description: 'Scheduled client interviews' }],
  automations: [
    { id: 'screen', name: 'Screening questions', trigger: 'Candidate replies to an opening', conditions: ['Consented to texts'], actions: ['Ask availability and pay questions', 'Score fit for the role'], advancesTo: 'screened' },
    OPT_OUT_AUTOMATION, QUIET_HOURS_AUTOMATION,
  ],
  templates: [{ id: 'opening', name: 'Opening', stage: 'sourced', channel: 'sms', body: 'Hi {first_name}, I’m recruiting for a {role} role near {city} paying {pay_range}. Interested?' }],
  reports: [{ id: 'fill', name: 'Time to fill', measures: ['Days to fill', 'Submittals per placement'], dimensions: ['Client', 'Recruiter'] }],
  integrations: [{ name: 'Applicant tracking system', category: 'Hiring', purpose: 'Candidate and requisition sync', status: 'needed' }],
  onboarding: [{ step: 'Open roles', detail: 'Import open roles so outreach and screening reference real requisitions.' }],
  differences: ['One candidate can be matched to several roles; the role is the record and the placement is the deal.'],
  compliance: ['Employment and anti-discrimination rules apply to screening questions; texting still requires consent.'],
};

export const professionalServices: VerticalConfig = {
  id: 'professional-services',
  name: 'Professional services',
  status: 'planned',
  summary: 'Law, accounting, consulting, and other firms: intake, conflict checks, consultations, and engagements.',
  forWhom: ['Law firms (intake-heavy practices)', 'Accounting and advisory firms', 'Consultancies'],
  terminology: { contact: 'Client', contacts: 'Clients', record: 'Matter', records: 'Matters', deal: 'Engagement', deals: 'Engagements', pipeline: 'Intake pipeline', map: null },
  modules: { core: CORE_MODULES, industry: ['engagement-intake'] },
  recordTypes: [
    { id: 'matter', label: 'Matter', plural: 'Matters', primary: true, fields: [
      { key: 'practice_area', label: 'Practice area', type: 'text' },
      { key: 'conflict_checked', label: 'Conflict check complete', type: 'boolean', module: 'engagement-intake' },
      { key: 'fee_type', label: 'Fee type', type: 'select', options: ['Hourly', 'Fixed', 'Contingency', 'Retainer'] },
    ] },
  ],
  stages: [
    { code: 'inquiry', label: 'Inquiry', short: 'E1', group: 0 },
    { code: 'intake', label: 'Intake', short: 'E2', group: 1 },
    { code: 'consultation', label: 'Consultation', short: 'E3', group: 1 },
    { code: 'engagement_letter', label: 'Engagement letter', short: 'E4', group: 2 },
    { code: 'engaged', label: 'Engaged', short: 'E5', group: 3, terminal: true },
  ],
  widgets: [{ id: 'consults', label: 'Consultations booked', kind: 'kpi', description: 'Consultations, last 7 days' }],
  automations: [
    { id: 'intake', name: 'Intake questions', trigger: 'New inquiry', conditions: ['Inside business hours or after-hours rule'], actions: ['Collect intake details', 'Hold for conflict check before any advice'], humanReview: true },
    OPT_OUT_AUTOMATION, QUIET_HOURS_AUTOMATION,
  ],
  templates: [{ id: 'consult', name: 'Consultation', stage: 'consultation', channel: 'email', body: 'Hi {first_name}, your consultation with {professional} is confirmed for {time}.' }],
  reports: [{ id: 'intake', name: 'Intake conversion', measures: ['Inquiries', 'Consultations', 'Engagements'], dimensions: ['Practice area', 'Source'] }],
  integrations: [{ name: 'Practice management', category: 'Matters', purpose: 'Matter and client sync', status: 'needed' }],
  onboarding: [{ step: 'Intake form', detail: 'Configure intake questions and conflict-check fields per practice area.' }],
  differences: ['Nothing substantive is said before a conflict check, and confidentiality shapes every message.'],
  compliance: ['Professional-conduct rules on advertising, solicitation, and confidentiality apply, and vary by profession and state.'],
};
