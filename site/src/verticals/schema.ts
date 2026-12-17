/**
 * VERTICAL CONFIGURATION SCHEMA
 *
 * LeadCommand is one platform. An industry ("vertical") is a configuration layered on
 * the universal core, never a fork of it. A vertical supplies terminology, record types,
 * custom fields, pipeline stages, dashboard widgets, automations, templates, reports,
 * integrations, and an onboarding path, and switches on optional industry modules.
 *
 * This file is the reference schema. The website's industry pages and the interactive
 * demo are both rendered from configs that satisfy it, and `validateVertical` enforces
 * the structural rules every config must meet before it can ship.
 */

/** Availability is a claim. Only 'available' may be described as supported. */
export type VerticalStatus = 'available' | 'preview' | 'planned';

export const STATUS_META: Record<VerticalStatus, { label: string; short: string; note: string }> = {
  available: {
    label: 'Available',
    short: 'Available',
    note: 'Verified in production use and open to founding customers.',
  },
  preview: {
    label: 'Early access',
    short: 'Early access',
    note: 'Configuration designed and opening to early-access teams. Not yet in general availability.',
  },
  planned: {
    label: 'Roadmap',
    short: 'Roadmap',
    note: 'Researched and on the roadmap. Not yet available.',
  },
};

/** Universal modules every workspace has, whatever its industry. */
export type CoreModuleId =
  | 'contacts' | 'inbox' | 'campaigns' | 'pipeline' | 'automation'
  | 'analytics' | 'tasks' | 'notifications';

/** Optional industry modules, switched on per workspace. */
export type IndustryModuleId =
  | 'property-intelligence' | 'service-dispatch' | 'storm-targeting' | 'solar-proposals'
  | 'account-intelligence' | 'client-workspaces' | 'vehicle-inventory' | 'loan-pipeline'
  | 'policy-renewals' | 'candidate-placement' | 'engagement-intake';

export interface Terminology {
  /** The person you talk to: Seller, Homeowner, Prospect, Borrower, Candidate. */
  contact: string;
  contacts: string;
  /** The thing being worked: Property, Job, Account, Loan, Role. */
  record: string;
  records: string;
  /** The opportunity: Deal, Job, Project, Opportunity, Loan, Placement. */
  deal: string;
  deals: string;
  /** Name of the main pipeline view. */
  pipeline: string;
  /** Label for the map module, or null when the vertical has no geographic view. */
  map: string | null;
}

/**
 * Stages are grouped into four universal phases so that cross-industry reporting,
 * map colouring, and automation guards work on every vertical without special cases.
 * 0 = engage, 1 = qualify, 2 = commit, 3 = deliver.
 */
export type StageGroup = 0 | 1 | 2 | 3;
export const STAGE_GROUPS: Record<StageGroup, string> = { 0: 'Engage', 1: 'Qualify', 2: 'Commit', 3: 'Deliver' };

export interface StageDef {
  code: string;
  label: string;
  /** Compact label for chips and board headers, e.g. S1. */
  short: string;
  group: StageGroup;
  /** Terminal stages end the lifecycle. */
  terminal?: boolean;
}

export type FieldType = 'text' | 'number' | 'currency' | 'percent' | 'date' | 'select' | 'boolean' | 'address' | 'phone' | 'email';

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  /** Field belongs to an optional industry module and is hidden when it is off. */
  module?: IndustryModuleId;
}

export interface RecordTypeDef {
  id: string;
  label: string;
  plural: string;
  /** The record the pipeline tracks. Exactly one per vertical. */
  primary?: boolean;
  fields: FieldDef[];
}

export interface WidgetDef {
  id: string;
  label: string;
  kind: 'kpi' | 'list' | 'chart' | 'calendar' | 'map';
  description: string;
}

export interface AutomationDef {
  id: string;
  name: string;
  trigger: string;
  conditions: string[];
  actions: string[];
  /** Actions that commit money, contracts, or prices always wait for a person. */
  humanReview?: boolean;
  /** Stage this automation advances to, if any. Must exist in `stages`. */
  advancesTo?: string;
}

export interface TemplateDef {
  id: string;
  name: string;
  /** Stage the template is written for. Must exist in `stages`. */
  stage: string;
  channel: 'sms' | 'email';
  body: string;
}

export interface ReportDef {
  id: string;
  name: string;
  measures: string[];
  dimensions: string[];
}

export interface IntegrationDef {
  name: string;
  category: string;
  purpose: string;
  /** 'available' and 'rollout' mirror the public capability registry; 'needed' means not built. */
  status: 'available' | 'rollout' | 'needed';
}

export interface OnboardingStep {
  step: string;
  detail: string;
}

export interface VerticalConfig {
  id: string;
  name: string;
  status: VerticalStatus;
  /** One sentence for cards and metadata. */
  summary: string;
  /** Who the configuration is for. */
  forWhom: string[];
  terminology: Terminology;
  modules: { core: CoreModuleId[]; industry: IndustryModuleId[] };
  recordTypes: RecordTypeDef[];
  stages: StageDef[];
  widgets: WidgetDef[];
  automations: AutomationDef[];
  templates: TemplateDef[];
  reports: ReportDef[];
  integrations: IntegrationDef[];
  onboarding: OnboardingStep[];
  /** Operational differences from other verticals: what actually changes, not the labels. */
  differences: string[];
  /** Regulatory and communications considerations specific to the industry. */
  compliance: string[];
}

export const CORE_MODULES: CoreModuleId[] = ['contacts', 'inbox', 'campaigns', 'pipeline', 'automation', 'analytics', 'tasks', 'notifications'];

/** Structural rules every vertical config must satisfy. Returns a list of problems; empty means valid. */
export function validateVertical(v: VerticalConfig): string[] {
  const errs: string[] = [];
  const codes = new Set<string>();
  for (const s of v.stages) {
    if (codes.has(s.code)) errs.push(`${v.id}: duplicate stage ${s.code}`);
    codes.add(s.code);
  }
  if (v.stages.length < 4) errs.push(`${v.id}: needs at least 4 stages`);
  const groups = new Set(v.stages.map((s) => s.group));
  for (const g of [0, 1, 2, 3] as StageGroup[]) if (!groups.has(g)) errs.push(`${v.id}: no stage in group ${STAGE_GROUPS[g]}`);
  for (let i = 1; i < v.stages.length; i++) {
    if (v.stages[i]!.group < v.stages[i - 1]!.group) errs.push(`${v.id}: stage groups must not go backwards at ${v.stages[i]!.code}`);
  }
  if (!v.stages.some((s) => s.terminal)) errs.push(`${v.id}: needs a terminal stage`);

  const primaries = v.recordTypes.filter((r) => r.primary);
  if (primaries.length !== 1) errs.push(`${v.id}: needs exactly one primary record type`);
  for (const r of v.recordTypes) {
    const keys = new Set<string>();
    for (const f of r.fields) {
      if (keys.has(f.key)) errs.push(`${v.id}: duplicate field ${r.id}.${f.key}`);
      keys.add(f.key);
      if (f.type === 'select' && !f.options?.length) errs.push(`${v.id}: select field ${r.id}.${f.key} has no options`);
      if (f.module && !v.modules.industry.includes(f.module)) errs.push(`${v.id}: field ${r.id}.${f.key} needs module ${f.module} which is off`);
    }
  }

  for (const c of CORE_MODULES) if (!v.modules.core.includes(c)) errs.push(`${v.id}: core module ${c} missing`);
  for (const t of v.templates) if (!codes.has(t.stage)) errs.push(`${v.id}: template ${t.id} references unknown stage ${t.stage}`);
  for (const a of v.automations) if (a.advancesTo && !codes.has(a.advancesTo)) errs.push(`${v.id}: automation ${a.id} advances to unknown stage ${a.advancesTo}`);
  if (!v.automations.some((a) => /opt.?out/i.test(a.name))) errs.push(`${v.id}: every vertical must include the opt-out automation`);
  if (v.terminology.map === null && v.modules.industry.some((m) => m === 'property-intelligence' || m === 'storm-targeting')) {
    errs.push(`${v.id}: geographic module enabled without a map label`);
  }
  if (!v.onboarding.length) errs.push(`${v.id}: needs an onboarding path`);
  return errs;
}

/** The opt-out automation is universal and identical in every vertical. */
export const OPT_OUT_AUTOMATION: AutomationDef = {
  id: 'opt-out',
  name: 'Opt-out enforcement',
  trigger: 'Inbound message classified as an opt-out (STOP or a plain-language request)',
  conditions: ['Always runs; cannot be disabled'],
  actions: ['Suppress the number across every campaign', 'Cancel pending messages', 'Never reply', 'Record an audit entry'],
};

/** Quiet-hours enforcement is also universal. */
export const QUIET_HOURS_AUTOMATION: AutomationDef = {
  id: 'quiet-hours',
  name: 'Quiet hours',
  trigger: 'Any outbound message reaching the send queue',
  conditions: ['Recipient local time outside the allowed window', 'Or local time zone cannot be resolved'],
  actions: ['Hold the message until the window opens', 'Fail closed when the time zone is unknown'],
};

/** Name for use mid-sentence: lowercased, except leading acronyms ("B2B sales"). */
export const inlineName = (name: string) => (/^[A-Z0-9]{2,}\b/.test(name) ? name : name.toLowerCase());
