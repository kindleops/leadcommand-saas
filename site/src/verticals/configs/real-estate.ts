import { OPT_OUT_AUTOMATION, QUIET_HOURS_AUTOMATION, CORE_MODULES, type VerticalConfig } from '../schema';

/** Real estate acquisitions: the foundational, production-verified vertical. */
export const realEstate: VerticalConfig = {
  id: 'real-estate',
  name: 'Real estate',
  status: 'available',
  summary: 'Direct-to-owner acquisition for investors, wholesalers, and acquisition teams: seller conversations, property intelligence, offers, and closings.',
  forWhom: ['Wholesalers', 'Real estate investment companies and acquisition teams', 'Land investors', 'High-volume, multi-market operators'],
  terminology: {
    contact: 'Seller', contacts: 'Sellers', record: 'Property', records: 'Properties',
    deal: 'Deal', deals: 'Deals', pipeline: 'Acquisition pipeline', map: 'Property map',
  },
  modules: { core: CORE_MODULES, industry: ['property-intelligence'] },
  recordTypes: [
    {
      id: 'property', label: 'Property', plural: 'Properties', primary: true,
      fields: [
        { key: 'address', label: 'Address', type: 'address' },
        { key: 'property_type', label: 'Property type', type: 'select', options: ['Single family', 'Duplex', 'Triplex', 'Fourplex', 'Townhome', 'Condo', 'Vacant land', 'Mobile home'] },
        { key: 'beds', label: 'Beds', type: 'number' },
        { key: 'baths', label: 'Baths', type: 'number' },
        { key: 'sqft', label: 'Square feet', type: 'number' },
        { key: 'est_value', label: 'Estimated value', type: 'currency', module: 'property-intelligence' },
        { key: 'arv', label: 'After-repair value', type: 'currency', module: 'property-intelligence' },
        { key: 'repair_estimate', label: 'Repair estimate', type: 'currency', module: 'property-intelligence' },
        { key: 'equity_pct', label: 'Equity', type: 'percent', module: 'property-intelligence' },
        { key: 'distress', label: 'Distress signals', type: 'select', options: ['Tax delinquent', 'Probate', 'Pre-foreclosure', 'Vacant', 'Code violation', 'Divorce'], module: 'property-intelligence' },
      ],
    },
    {
      id: 'owner', label: 'Owner', plural: 'Owners',
      fields: [
        { key: 'name', label: 'Name', type: 'text' },
        { key: 'absentee', label: 'Absentee owner', type: 'boolean' },
        { key: 'years_owned', label: 'Years owned', type: 'number' },
        { key: 'mailing_address', label: 'Mailing address', type: 'address' },
      ],
    },
    {
      id: 'phone', label: 'Phone', plural: 'Phones',
      fields: [
        { key: 'number', label: 'Number', type: 'phone' },
        { key: 'contactability', label: 'Contactability', type: 'select', options: ['Contactable', 'Opted out', 'Wrong number'] },
      ],
    },
    {
      id: 'buyer', label: 'Buyer', plural: 'Buyers',
      fields: [
        { key: 'name', label: 'Name', type: 'text' },
        { key: 'purchase_radius', label: 'Purchase area', type: 'text' },
        { key: 'recent_purchases', label: 'Recent purchases', type: 'number' },
      ],
    },
  ],
  stages: [
    { code: 'ownership_confirmation', label: 'Ownership check', short: 'S1', group: 0 },
    { code: 'offer_interest', label: 'Interest probe', short: 'S2', group: 0 },
    { code: 'asking_price', label: 'Asking price', short: 'S3', group: 1 },
    { code: 'property_condition', label: 'Property condition', short: 'S4', group: 1 },
    { code: 'offer', label: 'Offer', short: 'S5', group: 2 },
    { code: 'formal_contract', label: 'Formal contract', short: 'S6', group: 2 },
    { code: 'disposition', label: 'Disposition', short: 'S7', group: 3 },
    { code: 'under_contract', label: 'Under contract with buyer', short: 'S8', group: 3 },
    { code: 'prepared_to_close', label: 'Escrow', short: 'S9', group: 3 },
    { code: 'closed', label: 'Closed', short: 'S10', group: 3, terminal: true },
  ],
  widgets: [
    { id: 'replies', label: 'Seller replies', kind: 'kpi', description: 'Inbound replies, last 7 days' },
    { id: 'hot', label: 'Hot leads', kind: 'kpi', description: 'Contactable leads scored hot' },
    { id: 'offers', label: 'Offers out', kind: 'kpi', description: 'Offers awaiting a seller decision' },
    { id: 'contracts', label: 'Under contract', kind: 'kpi', description: 'Deals between contract and close' },
    { id: 'focus', label: 'Focus list', kind: 'list', description: 'Highest-priority contactable sellers' },
    { id: 'calendar', label: 'Operations calendar', kind: 'calendar', description: 'Follow-ups, walkthroughs, closings' },
  ],
  automations: [
    { id: 'asking-price', name: 'Seller names a price', trigger: 'Reply classified as an asking price', conditions: ['Contactable', 'Inside local send window'], actions: ['Capture the asking price', 'Advance the stage', 'Recommend a condition question'], advancesTo: 'asking_price' },
    { id: 'offer-request', name: 'Seller requests an offer', trigger: 'Reply classified as an offer request', conditions: ['Condition and asking price captured'], actions: ['Prepare deal math', 'Create a review task'], humanReview: true, advancesTo: 'offer' },
    { id: 'wrong-number', name: 'Wrong number', trigger: 'Reply classified as wrong number', conditions: ['Property has another eligible contact'], actions: ['Retire the phone for this owner', 'Queue an ownership check to the next contact'] },
    OPT_OUT_AUTOMATION,
    QUIET_HOURS_AUTOMATION,
  ],
  templates: [
    { id: 'ownership', name: 'Ownership check', stage: 'ownership_confirmation', channel: 'sms', body: 'Hi {first_name}, this is {agent}. Do you still own {property_address}?' },
    { id: 'ownership-es', name: 'Spanish · ownership', stage: 'ownership_confirmation', channel: 'sms', body: 'Hola {first_name}, soy {agent}. ¿Todavía es dueño de {property_address}?' },
    { id: 'interest', name: 'Direct interest', stage: 'offer_interest', channel: 'sms', body: 'Hi {first_name}, would you consider an offer on {property_address}? I buy locally, as-is.' },
    { id: 'condition', name: 'Condition question', stage: 'property_condition', channel: 'sms', body: 'Thanks {first_name}. Is {property_address} move-in ready, or does it need some work?' },
  ],
  reports: [
    { id: 'funnel', name: 'Outreach funnel', measures: ['Sent', 'Replies', 'Qualified', 'Offers'], dimensions: ['Market', 'Week'] },
    { id: 'templates', name: 'Template intelligence', measures: ['Reply rate', 'Positive rate', 'Opt-out rate'], dimensions: ['Template', 'Language'] },
    { id: 'senders', name: 'Sender fleet health', measures: ['Delivered rate', 'Reply rate'], dimensions: ['Number', 'Market'] },
    { id: 'cost', name: 'Cost per outcome', measures: ['Cost per reply', 'Cost per positive reply'], dimensions: ['Campaign', 'Market'] },
  ],
  integrations: [
    { name: 'TextGrid', category: 'Messaging', purpose: 'SMS sending, delivery receipts, and inbound replies', status: 'available' },
    { name: 'Google Street View', category: 'Property imagery', purpose: 'Street-level imagery beside the property record', status: 'available' },
    { name: 'DocuSign', category: 'Contracts', purpose: 'Purchase agreements and signatures', status: 'rollout' },
    { name: 'Brevo', category: 'Email', purpose: 'Email templates, threads, and suppression', status: 'rollout' },
    { name: 'Podio', category: 'Migration', purpose: 'Importing existing deal records', status: 'rollout' },
  ],
  onboarding: [
    { step: 'Markets and numbers', detail: 'Define markets, register sender numbers, and set per-number daily limits.' },
    { step: 'Import', detail: 'Import properties, owners, and phones; contactability and suppression are applied on the way in.' },
    { step: 'Templates', detail: 'Load ownership-check and follow-up templates in each language you work in.' },
    { step: 'First campaign', detail: 'Review the eligibility waterfall together, then launch a small first batch.' },
  ],
  differences: [
    'The property, not the person, is the centre of the record; owners, phones, and conversations hang off it.',
    'Outreach is outbound and list-driven, so eligibility, sender routing, and suppression decide who is reached.',
    'Deal math (after-repair value, repairs, maximum allowable offer) sits beside every negotiation.',
    'Disposition is a second sale: buyers are matched by nearby purchase history.',
  ],
  compliance: [
    'Opt-outs are final and suppressed across every campaign.',
    'Messages send only between 8 AM and 9 PM in the property’s local time, failing closed.',
    'Offers always wait for a person to approve them.',
  ],
};
