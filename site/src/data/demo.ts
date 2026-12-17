/**
 * SYNTHETIC DEMONSTRATION DATA.
 * Every person, phone number, address, and figure below is fictional.
 * Phone numbers use the 555-01xx range reserved for fiction.
 * Structures mirror the real LeadCommand domain model (lifecycle stages,
 * operational statuses, temperatures, contactability) so demos behave like the product.
 */

export type StageCode =
  | 'ownership_confirmation' | 'offer_interest' | 'asking_price' | 'property_condition' | 'offer'
  | 'formal_contract' | 'disposition' | 'under_contract' | 'prepared_to_close' | 'closed';

export const STAGES: { code: StageCode; n: number; label: string; short: string }[] = [
  { code: 'ownership_confirmation', n: 1, label: 'Ownership check', short: 'S1' },
  { code: 'offer_interest', n: 2, label: 'Interest probe', short: 'S2' },
  { code: 'asking_price', n: 3, label: 'Asking price', short: 'S3' },
  { code: 'property_condition', n: 4, label: 'Property condition', short: 'S4' },
  { code: 'offer', n: 5, label: 'Offer', short: 'S5' },
  { code: 'formal_contract', n: 6, label: 'Formal contract', short: 'S6' },
  { code: 'disposition', n: 7, label: 'Disposition', short: 'S7' },
  { code: 'under_contract', n: 8, label: 'Under contract w/ buyer', short: 'S8' },
  { code: 'prepared_to_close', n: 9, label: 'Escrow', short: 'S9' },
  { code: 'closed', n: 10, label: 'Closed', short: 'S10' },
];

export type Status = 'new_reply' | 'active_communication' | 'waiting_on_seller' | 'follow_up_due' | 'needs_review' | 'scheduled' | 'not_contacted';
export const STATUS_LABEL: Record<Status, string> = {
  new_reply: 'New reply', active_communication: 'Active', waiting_on_seller: 'Waiting on seller',
  follow_up_due: 'Follow-up due', needs_review: 'Needs review', scheduled: 'Scheduled', not_contacted: 'Not contacted',
};
export type Temperature = 'hot' | 'warm' | 'cold' | 'unscored';
export type Contactability = 'contactable' | 'opted_out' | 'wrong_number';

export type Message = { dir: 'in' | 'out'; body: string; at: string; intent?: string; auto?: boolean };

export type Lead = {
  id: string;
  seller: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  type: 'Single family' | 'Duplex' | 'Fourplex' | 'Townhome' | 'Vacant land';
  beds: number; baths: number; sqft: number; built: number;
  value: number;          // estimated value
  arv: number;            // after-repair value
  repairs: number;        // repair estimate
  equity: number;         // equity %
  owned: number;          // years owned
  signals: string[];
  stage: StageCode;
  status: Status;
  temp: Temperature;
  contact: Contactability;
  score: number;          // motivation / priority score 0–100
  asking?: number;
  offer?: number;
  lastTouch: string;
  x: number; y: number;   // position in the synthetic market map (0–100)
  thread: Message[];
  next: string;
};

export const MARKET = { name: 'Demo market', note: 'Synthetic data' };

export const LEADS: Lead[] = [
  {
    id: 'L-2041', seller: 'Marcus Webb', phone: '(555) 010-2041', address: '1418 Larkspur Ln', city: 'Eastbrook', state: 'TX',
    type: 'Single family', beds: 3, baths: 2, sqft: 1540, built: 1978, value: 214000, arv: 268000, repairs: 38000, equity: 72, owned: 19,
    signals: ['Absentee owner', 'High equity', 'Tired landlord'], stage: 'asking_price', status: 'new_reply', temp: 'hot', contact: 'contactable',
    score: 91, asking: 175000, lastTouch: '2m', x: 34, y: 38,
    thread: [
      { dir: 'out', body: 'Hi Marcus, this is Jordan. Do you still own 1418 Larkspur Ln in Eastbrook?', at: 'Mon 10:12', auto: true },
      { dir: 'in', body: 'Yes I do. Who is this?', at: 'Mon 10:40', intent: 'Owner confirmation' },
      { dir: 'out', body: 'Thanks Marcus. I buy houses locally as-is. Would you consider a cash offer if the number made sense?', at: 'Mon 10:41', auto: true },
      { dir: 'in', body: 'Tenant moves out next month. Honestly tired of dealing with it. What would you pay?', at: 'Today 9:02', intent: 'Requests offer' },
      { dir: 'in', body: 'I was thinking around 175 but open to talk', at: 'Today 9:03', intent: 'Gives asking price' },
    ],
    next: 'Confirm condition, then prepare offer range',
  },
  {
    id: 'L-2038', seller: 'Denise Carter', phone: '(555) 010-2038', address: '702 Wren Hollow Dr', city: 'Millbrook', state: 'TX',
    type: 'Duplex', beds: 4, baths: 2, sqft: 1880, built: 1964, value: 241000, arv: 305000, repairs: 52000, equity: 88, owned: 27,
    signals: ['Probate', 'Vacant'], stage: 'property_condition', status: 'active_communication', temp: 'hot', contact: 'contactable',
    score: 87, asking: 190000, lastTouch: '18m', x: 61, y: 27,
    thread: [
      { dir: 'out', body: 'Hi Denise, reaching out about 702 Wren Hollow Dr. Are you the person handling the property?', at: 'Fri 2:15', auto: true },
      { dir: 'in', body: 'I am the executor for my mother’s estate. We need to sell it.', at: 'Fri 3:02', intent: 'Probate / estate' },
      { dir: 'out', body: 'I’m sorry for your loss. We can work around the probate timeline. Do you have a price in mind?', at: 'Fri 3:05' },
      { dir: 'in', body: 'Around 190. Roof is older and one unit needs a kitchen.', at: 'Today 8:41', intent: 'Condition disclosed' },
    ],
    next: 'Schedule walkthrough; request roof age',
  },
  {
    id: 'L-2033', seller: 'Alan Pruitt', phone: '(555) 010-2033', address: '55 Cobble Creek Ct', city: 'Eastbrook', state: 'TX',
    type: 'Single family', beds: 3, baths: 1, sqft: 1210, built: 1958, value: 168000, arv: 219000, repairs: 41000, equity: 100, owned: 33,
    signals: ['Tax delinquent', 'Free & clear'], stage: 'offer', status: 'waiting_on_seller', temp: 'warm', contact: 'contactable',
    score: 78, asking: 140000, offer: 121000, lastTouch: '3h', x: 28, y: 64,
    thread: [
      { dir: 'out', body: 'Alan, based on the condition you described, we can offer $121,000 cash and cover closing costs.', at: 'Today 6:30' },
      { dir: 'in', body: 'Let me talk to my wife and get back to you', at: 'Today 7:12', intent: 'Awaiting spouse' },
    ],
    next: 'Follow up tomorrow 10:00 local',
  },
  {
    id: 'L-2029', seller: 'Priya Nandakumar', phone: '(555) 010-2029', address: '3307 Juniper Ridge Rd', city: 'Calder', state: 'TX',
    type: 'Fourplex', beds: 8, baths: 4, sqft: 3620, built: 1983, value: 412000, arv: 498000, repairs: 61000, equity: 54, owned: 14,
    signals: ['Absentee owner', 'Out of state'], stage: 'offer_interest', status: 'new_reply', temp: 'warm', contact: 'contactable',
    score: 72, lastTouch: '41m', x: 74, y: 58,
    thread: [
      { dir: 'out', body: 'Hi Priya, would you consider selling 3307 Juniper Ridge Rd?', at: 'Today 9:30', auto: true },
      { dir: 'in', body: 'Maybe. Depends on the number. Are you an agent?', at: 'Today 10:02', intent: 'Conditionally interested' },
    ],
    next: 'Answer agent question, probe timeline',
  },
  {
    id: 'L-2024', seller: 'Gordon Hale', phone: '(555) 010-2024', address: '918 Pecan Bend', city: 'Millbrook', state: 'TX',
    type: 'Single family', beds: 4, baths: 2, sqft: 2050, built: 1991, value: 286000, arv: 322000, repairs: 22000, equity: 61, owned: 11,
    signals: ['Pre-foreclosure'], stage: 'formal_contract', status: 'needs_review', temp: 'hot', contact: 'contactable',
    score: 84, asking: 238000, offer: 232000, lastTouch: '1h', x: 52, y: 46,
    thread: [
      { dir: 'in', body: 'OK 232 works. Send the paperwork.', at: 'Today 7:58', intent: 'Contract request' },
    ],
    next: 'Generate purchase agreement for review',
  },
  {
    id: 'L-2019', seller: 'Rosa Delgado', phone: '(555) 010-2019', address: '41 Sagebrush Way', city: 'Calder', state: 'TX',
    type: 'Townhome', beds: 2, baths: 2, sqft: 1120, built: 2004, value: 176000, arv: 189000, repairs: 9000, equity: 39, owned: 8,
    signals: ['Code violation'], stage: 'ownership_confirmation', status: 'follow_up_due', temp: 'cold', contact: 'contactable',
    score: 41, lastTouch: '2d', x: 81, y: 34,
    thread: [
      { dir: 'out', body: 'Hi Rosa, do you still own 41 Sagebrush Way?', at: 'Sun 11:00', auto: true },
      { dir: 'in', body: 'Not right now, maybe in the spring', at: 'Sun 4:31', intent: 'Follow up later' },
    ],
    next: 'Nurture: re-engage in March',
  },
  {
    id: 'L-2012', seller: 'Terrence Boyd', phone: '(555) 010-2012', address: '1290 Old Mill Rd', city: 'Eastbrook', state: 'TX',
    type: 'Vacant land', beds: 0, baths: 0, sqft: 0, built: 0, value: 64000, arv: 64000, repairs: 0, equity: 100, owned: 22,
    signals: ['Tax delinquent', 'Out of state'], stage: 'disposition', status: 'active_communication', temp: 'warm', contact: 'contactable',
    score: 66, asking: 38000, offer: 36500, lastTouch: '5h', x: 18, y: 22,
    thread: [
      { dir: 'in', body: 'Signed and sent back. When do we close?', at: 'Yesterday', intent: 'Contract question' },
    ],
    next: 'Match buyers; 4 candidates in radius',
  },
  {
    id: 'L-2007', seller: 'Linda Faulk', phone: '(555) 010-2007', address: '88 Briar Glen', city: 'Millbrook', state: 'TX',
    type: 'Single family', beds: 3, baths: 2, sqft: 1690, built: 1986, value: 229000, arv: 262000, repairs: 18000, equity: 67, owned: 16,
    signals: ['Divorce', 'High equity'], stage: 'prepared_to_close', status: 'scheduled', temp: 'hot', contact: 'contactable',
    score: 89, asking: 186000, offer: 184000, lastTouch: '1d', x: 44, y: 76,
    thread: [{ dir: 'out', body: 'Title confirmed closing for Thursday at 2pm. You’re all set, Linda.', at: 'Yesterday' }],
    next: 'Closing Thursday 2:00 PM',
  },
  {
    id: 'L-1998', seller: 'Victor Osei', phone: '(555) 010-1998', address: '604 Harbor Pine St', city: 'Calder', state: 'TX',
    type: 'Single family', beds: 3, baths: 2, sqft: 1460, built: 1972, value: 198000, arv: 241000, repairs: 31000, equity: 70, owned: 24,
    signals: ['Absentee owner'], stage: 'ownership_confirmation', status: 'needs_review', temp: 'unscored', contact: 'opted_out',
    score: 0, lastTouch: '4h', x: 66, y: 72,
    thread: [
      { dir: 'out', body: 'Hi Victor, do you still own 604 Harbor Pine St?', at: 'Today 6:05', auto: true },
      { dir: 'in', body: 'STOP', at: 'Today 6:20', intent: 'Opt-out' },
    ],
    next: 'Suppressed. No further outreach.',
  },
];

export const fmtMoney = (n: number) => (n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`);
export const fmtUSD = (n: number) => `$${n.toLocaleString('en-US')}`;

/* ---------------- Command center ---------------- */
export const KPIS = [
  { key: 'replies', label: 'Seller replies', value: 184, delta: '+12%', series: [22, 25, 19, 28, 31, 26, 33] },
  { key: 'hot', label: 'Hot leads', value: 23, delta: '+5', series: [14, 16, 15, 18, 19, 21, 23] },
  { key: 'offers', label: 'Offers out', value: 11, delta: '+3', series: [5, 6, 8, 7, 9, 10, 11] },
  { key: 'contracts', label: 'Under contract', value: 4, delta: '+1', series: [2, 2, 3, 3, 3, 4, 4] },
];

export const TASKS = [
  { id: 't1', title: 'Call Denise Carter — walkthrough', due: '11:30', lead: 'L-2038', done: false },
  { id: 't2', title: 'Review contract — 918 Pecan Bend', due: '12:00', lead: 'L-2024', done: false },
  { id: 't3', title: 'Send buyer blast — 1290 Old Mill Rd', due: '2:00', lead: 'L-2012', done: false },
  { id: 't4', title: 'Confirm title — 88 Briar Glen', due: 'Done', lead: 'L-2007', done: true },
];

export const NOTIFICATIONS = [
  { id: 'n1', kind: 'reply', text: 'Marcus Webb gave an asking price of $175k', at: '2m' },
  { id: 'n2', kind: 'stage', text: '918 Pecan Bend moved to Formal contract', at: '1h' },
  { id: 'n3', kind: 'guard', text: 'Opt-out recorded for (555) 010-1998. Suppressed.', at: '4h' },
  { id: 'n4', kind: 'campaign', text: 'Eastbrook Absentee — batch 3 completed', at: '5h' },
];

/* ---------------- Campaigns ---------------- */
export const AUDIENCES = [
  { id: 'a1', name: 'Absentee owners · high equity', count: 4820, filters: ['Absentee', 'Equity ≥ 50%', 'Owned ≥ 10 yrs'] },
  { id: 'a2', name: 'Tax delinquent · free & clear', count: 1260, filters: ['Tax delinquent', 'No mortgage'] },
  { id: 'a3', name: 'Probate & estate', count: 640, filters: ['Probate filing', 'Last 18 months'] },
  { id: 'a4', name: 'Tired landlords · 2–4 units', count: 2150, filters: ['2–4 units', 'Absentee', 'Owned ≥ 7 yrs'] },
];

export const TEMPLATES = [
  { id: 'tp1', name: 'Ownership check', stage: 'S1', body: 'Hi {first_name}, this is {agent}. Do you still own {property_address}?' },
  { id: 'tp2', name: 'Direct interest', stage: 'S1', body: 'Hi {first_name}, would you consider an offer on {property_address}? I buy locally, as-is.' },
  { id: 'tp3', name: 'Spanish · ownership', stage: 'S1', body: 'Hola {first_name}, soy {agent}. ¿Todavía es dueño de {property_address}?' },
];

export const SAMPLE_CONTACT = { first_name: 'Marcus', agent: 'Jordan', property_address: '1418 Larkspur Ln' };

/* ---------------- Analytics ---------------- */
export const WEEKS = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'];
export const FUNNEL_SERIES = {
  sent: [6200, 7100, 6800, 7600, 8100, 7900, 8400, 8800],
  replies: [410, 468, 452, 515, 560, 538, 590, 622],
  qualified: [52, 61, 58, 66, 74, 70, 79, 84],
  offers: [9, 11, 10, 13, 14, 13, 16, 17],
};
export const TEMPLATE_PERF = [
  { name: 'Ownership check', sent: 12400, reply: 7.8, positive: 2.1, optout: 1.2 },
  { name: 'Direct interest', sent: 9800, reply: 6.1, positive: 2.4, optout: 1.9 },
  { name: 'Spanish · ownership', sent: 2100, reply: 8.9, positive: 2.6, optout: 1.0 },
  { name: 'Follow-up · day 7', sent: 6300, reply: 4.2, positive: 1.3, optout: 0.8 },
];
export const NUMBER_PERF = [
  { number: '(555) 010-0101', market: 'Eastbrook', sent: 3120, delivered: 97.8, reply: 7.4, health: 'healthy' as const },
  { number: '(555) 010-0102', market: 'Eastbrook', sent: 2980, delivered: 97.1, reply: 6.9, health: 'healthy' as const },
  { number: '(555) 010-0103', market: 'Millbrook', sent: 2610, delivered: 93.4, reply: 5.2, health: 'watch' as const },
  { number: '(555) 010-0104', market: 'Calder', sent: 1880, delivered: 98.2, reply: 8.1, health: 'healthy' as const },
  { number: '(555) 010-0105', market: 'Calder', sent: 940, delivered: 88.6, reply: 3.1, health: 'paused' as const },
];
