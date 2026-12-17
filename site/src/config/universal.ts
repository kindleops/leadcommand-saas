/**
 * UNIVERSAL PLATFORM CAPABILITIES — public registry.
 * Each row says what exists today (verified against the implementation) and how it
 * generalizes beyond real estate. 'available' and 'rollout' mirror capabilities.ts;
 * 'planned' items are roadmap only and must never be described as supported.
 */
export type UniversalStatus = 'available' | 'rollout' | 'planned';

export interface UniversalCapability {
  id: string;
  name: string;
  status: UniversalStatus;
  today: string;
  acrossIndustries: string;
}

export const UNIVERSAL: UniversalCapability[] = [
  { id: 'contacts', name: 'Contact and lead management', status: 'available',
    today: 'Contacts, phones, organisations, and their conversations, connected in one record graph. Today it is modelled around properties and owners.',
    acrossIndustries: 'Generic record types (jobs, accounts, loans, roles) on the same graph, with property as one record type among several.' },
  { id: 'comms', name: 'Unified communications', status: 'available',
    today: 'Two-way SMS with delivery receipts, threads, and send-now, queued, or scheduled replies. Email is rolling out. Voice is not offered.',
    acrossIndustries: 'Already industry-neutral in the send path; inbox context panels change per configuration.' },
  { id: 'campaigns', name: 'Campaign management', status: 'available',
    today: 'Audience targeting, eligibility waterfall, scheduling, pacing, and sender routing. Audiences are built from property and owner filters today.',
    acrossIndustries: 'Audience filters defined per record type, so a storm swath, a service area, or an account list can be an audience.' },
  { id: 'pipelines', name: 'Custom pipelines', status: 'planned',
    today: 'One fixed ten-stage acquisition lifecycle, used consistently across every view.',
    acrossIndustries: 'Pipeline stages defined per workspace, with the real estate lifecycle kept as a preset.' },
  { id: 'automation', name: 'Workflow automation', status: 'rollout',
    today: 'Deterministic reply-driven automation is in production for real estate. A visual workflow builder with guards and dry runs is rolling out.',
    acrossIndustries: 'The workflow engine is industry-neutral; industry-specific triggers and actions are added per configuration.' },
  { id: 'ai', name: 'AI assistance', status: 'available',
    today: 'Replies are classified on arrival into more than 70 seller intents in English and Spanish.',
    acrossIndustries: 'A shared core of universal intents (opt-out, wrong number, requests a call, not interested) plus an intent set per industry.' },
  { id: 'teams', name: 'Team management', status: 'planned',
    today: 'Not available. Workspaces, invitations, and role-based permissions are on the roadmap.',
    acrossIndustries: 'Required for every industry before self-serve launch.' },
  { id: 'analytics', name: 'Analytics', status: 'available',
    today: 'Reply, positive-reply, and opt-out rates; cost per reply; template and sender-number performance.',
    acrossIndustries: 'Messaging metrics are already universal; funnel reports follow each workspace’s pipeline.' },
  { id: 'tasks', name: 'Tasks and calendar', status: 'available',
    today: 'An operations calendar with follow-ups, appointments, and manual tasks.',
    acrossIndustries: 'Event types defined per configuration (inspections, site surveys, meetings).' },
  { id: 'notifications', name: 'Notifications', status: 'available',
    today: 'A notification centre with severities, snooze, mute, preferences, and quiet hours.',
    acrossIndustries: 'Industry configurations register their own events.' },
  { id: 'fields', name: 'Custom fields', status: 'planned',
    today: 'Not available. Fields are fixed today; the pipeline card designer chooses among them.',
    acrossIndustries: 'Field definitions per record type, used by filters, cards, templates, and reports.' },
  { id: 'integrations', name: 'Integrations', status: 'available',
    today: 'A small set: SMS (TextGrid) and Street View in production; email, e-signature, and Podio migration rolling out.',
    acrossIndustries: 'A connector registry, with industry-specific connectors grouped by configuration.' },
  { id: 'api', name: 'API access', status: 'planned',
    today: 'Not available. There is no public API or webhook subscription today.',
    acrossIndustries: 'A versioned public API with scoped keys and outbound webhooks.' },
  { id: 'compliance', name: 'Communications safeguards', status: 'available',
    today: 'Opt-out enforcement, suppression, wrong-number handling, and quiet hours checked again at the moment of sending.',
    acrossIndustries: 'Already industry-neutral; consent records will be kept per workspace.' },
];
