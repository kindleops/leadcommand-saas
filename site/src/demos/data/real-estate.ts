/**
 * SYNTHETIC DEMONSTRATION DATA: real estate acquisitions.
 * Every person, phone number, address, and figure is fictional. Phone numbers use the
 * 555-01xx range reserved for fiction.
 */
import { realEstate } from '../../verticals/configs/real-estate';
import { fmtUSD, type DemoDataset, type DemoRecord, type Message, type Status, type Temperature, type Contactability } from './types';

type Raw = {
  id: string; seller: string; address: string; city: string;
  type: string; beds: number; baths: number; sqft: number;
  value: number; arv: number; repairs: number; equity: number; owned: number;
  signals: string[]; stage: string; status: Status; temp: Temperature; contact: Contactability;
  score: number; asking?: number; lastTouch: string; x: number; y: number; thread: Message[]; next: string;
};

const DISTRESS = /tax|probate|foreclosure|vacant|code|divorce/i;
const ABSENTEE = /absentee|out of state/i;

function rec(r: Raw): DemoRecord {
  const mao = Math.max(0, Math.round((r.arv * 0.7 - r.repairs) / 500) * 500);
  const gap = r.asking ? mao - r.asking : undefined;
  return {
    id: r.id, name: r.seller, phone: `(555) 010-${r.id.slice(2)}`, title: r.address, place: `${r.city}, TX`, kind: r.type,
    facts: [
      { label: 'Est. value', value: fmtUSD(r.value) },
      { label: 'Equity', value: `${r.equity}%` },
      { label: 'Owned', value: `${r.owned} yrs` },
      ...(r.asking ? [{ label: 'Asking', value: fmtUSD(r.asking) }] : []),
      ...(r.sqft > 0 ? [{ label: 'Beds / baths', value: `${r.beds} / ${r.baths} · ${r.sqft.toLocaleString('en-US')} sf` }] : []),
    ],
    worksheet: [
      { label: 'After-repair value', value: fmtUSD(r.arv) },
      { label: 'Repair estimate', value: fmtUSD(r.repairs) },
      { label: 'Max allowable offer', value: fmtUSD(mao), strong: true },
      { label: 'Seller asking', value: r.asking ? fmtUSD(r.asking) : '—' },
      { label: 'Gap to ask', value: gap === undefined ? '—' : fmtUSD(gap), tone: gap === undefined ? undefined : gap < 0 ? 'bad' : 'good' },
    ],
    signals: r.signals, stage: r.stage, status: r.status, temp: r.temp, contact: r.contact, score: r.score, amount: r.asking,
    attrs: { range: r.equity, a: r.signals.some((s) => ABSENTEE.test(s)), b: r.signals.some((s) => DISTRESS.test(s)) },
    lastTouch: r.lastTouch, x: r.x, y: r.y, thread: r.thread, next: r.next,
  };
}

const RAW: Raw[] = [
  {
    id: 'L-2041', seller: 'Marcus Webb', address: '1418 Larkspur Ln', city: 'Eastbrook',
    type: 'Single family', beds: 3, baths: 2, sqft: 1540, value: 214000, arv: 268000, repairs: 38000, equity: 72, owned: 19,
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
    id: 'L-2038', seller: 'Denise Carter', address: '702 Wren Hollow Dr', city: 'Millbrook',
    type: 'Duplex', beds: 4, baths: 2, sqft: 1880, value: 241000, arv: 305000, repairs: 52000, equity: 88, owned: 27,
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
    id: 'L-2033', seller: 'Alan Pruitt', address: '55 Cobble Creek Ct', city: 'Eastbrook',
    type: 'Single family', beds: 3, baths: 1, sqft: 1210, value: 168000, arv: 219000, repairs: 41000, equity: 100, owned: 33,
    signals: ['Tax delinquent', 'Free & clear'], stage: 'offer', status: 'waiting', temp: 'warm', contact: 'contactable',
    score: 78, asking: 140000, lastTouch: '3h', x: 28, y: 64,
    thread: [
      { dir: 'out', body: 'Alan, based on the condition you described, we can offer $121,000 cash and cover closing costs.', at: 'Today 6:30' },
      { dir: 'in', body: 'Let me talk to my wife and get back to you', at: 'Today 7:12', intent: 'Awaiting spouse' },
    ],
    next: 'Follow up tomorrow 10:00 local',
  },
  {
    id: 'L-2029', seller: 'Priya Nandakumar', address: '3307 Juniper Ridge Rd', city: 'Calder',
    type: 'Fourplex', beds: 8, baths: 4, sqft: 3620, value: 412000, arv: 498000, repairs: 61000, equity: 54, owned: 14,
    signals: ['Absentee owner', 'Out of state'], stage: 'offer_interest', status: 'new_reply', temp: 'warm', contact: 'contactable',
    score: 72, lastTouch: '41m', x: 74, y: 58,
    thread: [
      { dir: 'out', body: 'Hi Priya, would you consider selling 3307 Juniper Ridge Rd?', at: 'Today 9:30', auto: true },
      { dir: 'in', body: 'Maybe. Depends on the number. Are you an agent?', at: 'Today 10:02', intent: 'Conditionally interested' },
    ],
    next: 'Answer agent question, probe timeline',
  },
  {
    id: 'L-2024', seller: 'Gordon Hale', address: '918 Pecan Bend', city: 'Millbrook',
    type: 'Single family', beds: 4, baths: 2, sqft: 2050, value: 286000, arv: 322000, repairs: 22000, equity: 61, owned: 11,
    signals: ['Pre-foreclosure'], stage: 'formal_contract', status: 'needs_review', temp: 'hot', contact: 'contactable',
    score: 84, asking: 238000, lastTouch: '1h', x: 52, y: 46,
    thread: [{ dir: 'in', body: 'OK 232 works. Send the paperwork.', at: 'Today 7:58', intent: 'Contract request' }],
    next: 'Generate purchase agreement for review',
  },
  {
    id: 'L-2019', seller: 'Rosa Delgado', address: '41 Sagebrush Way', city: 'Calder',
    type: 'Townhome', beds: 2, baths: 2, sqft: 1120, value: 176000, arv: 189000, repairs: 9000, equity: 39, owned: 8,
    signals: ['Code violation'], stage: 'ownership_confirmation', status: 'follow_up_due', temp: 'cold', contact: 'contactable',
    score: 41, lastTouch: '2d', x: 81, y: 34,
    thread: [
      { dir: 'out', body: 'Hi Rosa, do you still own 41 Sagebrush Way?', at: 'Sun 11:00', auto: true },
      { dir: 'in', body: 'Not right now, maybe in the spring', at: 'Sun 4:31', intent: 'Follow up later' },
    ],
    next: 'Nurture: re-engage in March',
  },
  {
    id: 'L-2012', seller: 'Terrence Boyd', address: '1290 Old Mill Rd', city: 'Eastbrook',
    type: 'Vacant land', beds: 0, baths: 0, sqft: 0, value: 64000, arv: 64000, repairs: 0, equity: 100, owned: 22,
    signals: ['Tax delinquent', 'Out of state'], stage: 'disposition', status: 'active_communication', temp: 'warm', contact: 'contactable',
    score: 66, asking: 38000, lastTouch: '5h', x: 18, y: 22,
    thread: [{ dir: 'in', body: 'Signed and sent back. When do we close?', at: 'Yesterday', intent: 'Contract question' }],
    next: 'Match buyers; 4 candidates in radius',
  },
  {
    id: 'L-2007', seller: 'Linda Faulk', address: '88 Briar Glen', city: 'Millbrook',
    type: 'Single family', beds: 3, baths: 2, sqft: 1690, value: 229000, arv: 262000, repairs: 18000, equity: 67, owned: 16,
    signals: ['Divorce', 'High equity'], stage: 'prepared_to_close', status: 'scheduled', temp: 'hot', contact: 'contactable',
    score: 89, asking: 186000, lastTouch: '1d', x: 44, y: 76,
    thread: [{ dir: 'out', body: 'Title confirmed closing for Thursday at 2pm. You’re all set, Linda.', at: 'Yesterday' }],
    next: 'Closing Thursday 2:00 PM',
  },
  {
    id: 'L-1998', seller: 'Victor Osei', address: '604 Harbor Pine St', city: 'Calder',
    type: 'Single family', beds: 3, baths: 2, sqft: 1460, value: 198000, arv: 241000, repairs: 31000, equity: 70, owned: 24,
    signals: ['Absentee owner'], stage: 'ownership_confirmation', status: 'needs_review', temp: 'unscored', contact: 'opted_out',
    score: 0, lastTouch: '4h', x: 66, y: 72,
    thread: [
      { dir: 'out', body: 'Hi Victor, do you still own 604 Harbor Pine St?', at: 'Today 6:05', auto: true },
      { dir: 'in', body: 'STOP', at: 'Today 6:20', intent: 'Opt-out' },
    ],
    next: 'Suppressed. No further outreach.',
  },
];

export const REAL_ESTATE: DemoDataset = {
  vertical: realEstate,
  workspace: 'Eastbrook Acquisitions',
  tagline: 'Available',
  labels: {
    context: 'Property context', amount: 'ask', worksheet: 'Deal math', search: 'Search sellers, properties, apps…',
    windowNote: 'Sends inside the seller’s 8 AM–9 PM local window',
  },
  records: RAW.map(rec),
  tasks: [
    { id: 't1', title: 'Call Denise Carter — walkthrough', due: '11:30', lead: 'L-2038', done: false },
    { id: 't2', title: 'Review contract — 918 Pecan Bend', due: '12:00', lead: 'L-2024', done: false },
    { id: 't3', title: 'Send buyer blast — 1290 Old Mill Rd', due: '2:00', lead: 'L-2012', done: false },
    { id: 't4', title: 'Confirm title — 88 Briar Glen', due: 'Done', lead: 'L-2007', done: true },
  ],
  notifications: [
    { id: 'n1', text: 'Marcus Webb gave an asking price of $175k', at: '2m' },
    { id: 'n2', text: '918 Pecan Bend moved to Formal contract', at: '1h' },
    { id: 'n3', text: 'Opt-out recorded for (555) 010-1998. Suppressed.', at: '4h' },
    { id: 'n4', text: 'Eastbrook Absentee — batch 3 completed', at: '5h' },
  ],
  kpis: [
    { key: 'replies', label: 'Seller replies', value: '184', delta: '+12%', series: [22, 25, 19, 28, 31, 26, 33] },
    { key: 'hot', label: 'Hot leads', value: '23', delta: '+5', series: [14, 16, 15, 18, 19, 21, 23] },
    { key: 'offers', label: 'Offers out', value: '11', delta: '+3', series: [5, 6, 8, 7, 9, 10, 11] },
    { key: 'contracts', label: 'Under contract', value: '4', delta: '+1', series: [2, 2, 3, 3, 3, 4, 4] },
  ],
  suggestions: {
    asking_price: ['Thanks {first}. Is the house in move-in condition, or does it need work?', 'That’s helpful. When would you ideally like to close?'],
    property_condition: ['Could I walk through the property this week? Thursday or Friday work?', 'Do you know roughly how old the roof and HVAC are?'],
    offer_interest: ['Not an agent — I buy directly, as-is, no fees or commissions. What would you need to make it worthwhile?'],
    offer: ['No rush at all. I’ll check back tomorrow morning — any questions in the meantime, just text me.'],
    formal_contract: ['Great — I’ll send the agreement over for review today.'],
  },
  campaign: {
    channel: 'SMS',
    audiences: [
      { id: 'a1', name: 'Absentee owners · high equity', count: 4820, filters: ['Absentee', 'Equity ≥ 50%', 'Owned ≥ 10 yrs'] },
      { id: 'a2', name: 'Tax delinquent · free & clear', count: 1260, filters: ['Tax delinquent', 'No mortgage'] },
      { id: 'a3', name: 'Probate & estate', count: 640, filters: ['Probate filing', 'Last 18 months'] },
      { id: 'a4', name: 'Tired landlords · 2–4 units', count: 2150, filters: ['2–4 units', 'Absentee', 'Owned ≥ 7 yrs'] },
    ],
    sample: { first_name: 'Marcus', agent: 'Jordan', property_address: '1418 Larkspur Ln' },
    exclusions: [
      { reason: 'Suppressed or opted out', pct: 0.031 },
      { reason: 'No clean mobile number', pct: 0.112 },
      { reason: 'Known wrong number', pct: 0.018 },
      { reason: 'Contacted in cooldown window', pct: 0.046 },
      { reason: 'Duplicate owner across properties', pct: 0.027 },
      { reason: 'No sender coverage in market', pct: 0.009 },
    ],
    capacityLabel: 'Daily cap per number',
    sendersLabel: 'Healthy sender numbers',
    windowNote: 'Windows are evaluated in each property’s local time zone and can’t extend past 8 AM–9 PM.',
  },
  map: {
    towns: [{ label: 'EASTBROOK', x: 20, y: 16 }, { label: 'MILLBROOK', x: 49, y: 12 }, { label: 'CALDER', x: 76, y: 22 }],
    range: { label: 'Equity', unit: '%', max: 90, step: 10 },
    flagA: 'Absentee owner',
    flagB: 'Distress signal',
    background: 'Show unworked properties',
    heat: 'Heat reflects equity and distress density.',
    seed: 42,
    note: 'Synthetic market · fictional parcels',
  },
  scenarios: [
    { id: 'price', label: 'Seller names a price', inbound: 'I was thinking around 175 but open to talk', at: '9:03 AM local',
      nodes: [
        { k: 'event', title: 'Inbound SMS', lines: ['From (555) 010-2041 · thread L-2041', 'Delivered via sender (555) 010-0101'] },
        { k: 'classify', title: 'Intent: Gives asking price', lines: ['Extracted asking price: $175,000', 'Sentiment: open · Language: English'] },
        { k: 'guards', title: 'Guards passed', lines: ['Not suppressed · Not opted out', 'Inside 8 AM–9 PM local window'], tone: 'ok' },
        { k: 'decision', title: 'Advance S2 → S3 Asking price', lines: ['Temperature → Hot', 'Recommend condition question template'] },
        { k: 'outcome', title: 'Operator notified, follow-up staged', lines: ['Thread moved to Priority', 'Reply drafted for review'] },
      ] },
    { id: 'stop', label: 'Seller opts out', inbound: 'STOP', at: '6:20 AM local', guard: true,
      nodes: [
        { k: 'event', title: 'Inbound SMS', lines: ['From (555) 010-1998 · thread L-1998'] },
        { k: 'classify', title: 'Intent: Opt-out', lines: ['Binding opt-out detected', 'Covers STOP and plain-language requests'] },
        { k: 'guards', title: 'Suppression enforced', lines: ['Number added to suppression list', '2 pending messages cancelled'], tone: 'stop' },
        { k: 'decision', title: 'No reply — ever', lines: ['Contactability → Opted out', 'All future sends blocked at queue'] },
        { k: 'outcome', title: 'Thread moved to Suppressed', lines: ['Audit trail recorded', 'Excluded from every campaign'] },
      ] },
    { id: 'wrong', label: 'Wrong number', inbound: 'Wrong number, I don’t own any house', at: '11:15 AM local',
      nodes: [
        { k: 'event', title: 'Inbound SMS', lines: ['From (555) 010-2033 · property 55 Cobble Creek Ct'] },
        { k: 'classify', title: 'Intent: Wrong number', lines: ['Phone marked wrong for this owner'] },
        { k: 'guards', title: 'Phone retired', lines: ['Number excluded from future targeting'], tone: 'warn' },
        { k: 'decision', title: 'Contact resolution waterfall', lines: ['Property stays active', 'Next eligible contact selected'] },
        { k: 'outcome', title: 'Ownership check queued to next contact', lines: ['Scheduled inside local window', 'Same sender for continuity'] },
      ] },
    { id: 'late', label: 'Reply after hours', inbound: 'Yes I’d sell if the price is right', at: '10:47 PM local',
      nodes: [
        { k: 'event', title: 'Inbound SMS', lines: ['From (555) 010-2029 · thread L-2029'] },
        { k: 'classify', title: 'Intent: Interested', lines: ['Conditional interest · Language: English'] },
        { k: 'guards', title: 'Quiet hours — deferred', lines: ['10:47 PM is outside 8 AM–9 PM local', 'Reply held until 8:00 AM'], tone: 'warn' },
        { k: 'decision', title: 'Advance S1 → S2 Interest probe', lines: ['Temperature → Warm'] },
        { k: 'outcome', title: 'Reply queued for 8:00 AM', lines: ['Operator sees it first in New replies'] },
      ] },
    { id: 'offer', label: 'Seller asks for an offer', inbound: 'What would you pay for it?', at: '2:30 PM local',
      nodes: [
        { k: 'event', title: 'Inbound SMS', lines: ['From (555) 010-2038 · thread L-2038'] },
        { k: 'classify', title: 'Intent: Requests offer', lines: ['Condition and asking price already captured'] },
        { k: 'guards', title: 'Guards passed', lines: ['Contactable · Inside local window'], tone: 'ok' },
        { k: 'decision', title: 'Offer prepared — human review required', lines: ['Offers are never sent automatically', 'Deal math attached for the operator'] },
        { k: 'outcome', title: 'Review task created', lines: ['Appears in Needs review', 'Operator approves, edits, or declines'] },
      ] },
  ],
  analytics: {
    metrics: [
      { key: 'sent', label: 'Messages sent' }, { key: 'replies', label: 'Replies' },
      { key: 'qualified', label: 'Qualified leads' }, { key: 'offers', label: 'Offers made' },
    ],
    series: {
      sent: [6200, 7100, 6800, 7600, 8100, 7900, 8400, 8800],
      replies: [410, 468, 452, 515, 560, 538, 590, 622],
      qualified: [52, 61, 58, 66, 74, 70, 79, 84],
      offers: [9, 11, 10, 13, 14, 13, 16, 17],
    },
    templates: [
      { name: 'Ownership check', sent: 12400, reply: 7.8, positive: 2.1, optout: 1.2 },
      { name: 'Direct interest', sent: 9800, reply: 6.1, positive: 2.4, optout: 1.9 },
      { name: 'Spanish · ownership', sent: 2100, reply: 8.9, positive: 2.6, optout: 1.0 },
      { name: 'Follow-up · day 7', sent: 6300, reply: 4.2, positive: 1.3, optout: 0.8 },
    ],
    senderTab: 'Sender numbers',
    senders: [
      { number: '(555) 010-0101', market: 'Eastbrook', sent: 3120, delivered: 97.8, reply: 7.4, health: 'healthy' },
      { number: '(555) 010-0102', market: 'Eastbrook', sent: 2980, delivered: 97.1, reply: 6.9, health: 'healthy' },
      { number: '(555) 010-0103', market: 'Millbrook', sent: 2610, delivered: 93.4, reply: 5.2, health: 'watch' },
      { number: '(555) 010-0104', market: 'Calder', sent: 1880, delivered: 98.2, reply: 8.1, health: 'healthy' },
      { number: '(555) 010-0105', market: 'Calder', sent: 940, delivered: 88.6, reply: 3.1, health: 'paused' },
    ],
    senderNote: 'Paused numbers stop sending automatically; a market never borrows another market’s numbers.',
  },
};
