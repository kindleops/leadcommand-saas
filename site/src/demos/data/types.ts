/**
 * Demo dataset contract. Every interactive demo module renders from a DemoDataset, and
 * every dataset is built on a VerticalConfig, so the same seven modules show how one
 * platform behaves differently per industry. All data is synthetic.
 */
import type { VerticalConfig } from '../../verticals/schema';

export type Status = 'new_reply' | 'active_communication' | 'waiting' | 'follow_up_due' | 'needs_review' | 'scheduled' | 'not_contacted';
export type Temperature = 'hot' | 'warm' | 'cold' | 'unscored';
export type Contactability = 'contactable' | 'opted_out' | 'wrong_number';
export type Message = { dir: 'in' | 'out'; body: string; at: string; intent?: string; auto?: boolean };

/** A row of label/value shown in context panels. `tone` colours the value. */
export type Fact = { label: string; value: string; strong?: boolean; tone?: 'good' | 'bad' };

export interface DemoRecord {
  id: string;
  /** Person being contacted. */
  name: string;
  phone: string;
  /** The record's headline: an address, a job, or a company. */
  title: string;
  /** Secondary line: city and state, or a company detail. */
  place: string;
  /** Record subtype: Single family, AC repair, Full replacement, Mid-market SaaS. */
  kind: string;
  facts: Fact[];
  signals: string[];
  stage: string;
  status: Status;
  temp: Temperature;
  contact: Contactability;
  score: number;
  /** Headline money figure for cards (asking price, estimate, contract, annual value). */
  amount?: number;
  /** Industry-specific worksheet in the pipeline detail panel. */
  worksheet: Fact[];
  /** Attributes the map filters test against. */
  attrs: { range: number; a: boolean; b: boolean };
  lastTouch: string;
  x: number; y: number;
  thread: Message[];
  next: string;
}

export interface Scenario {
  id: string;
  label: string;
  inbound: string;
  at: string;
  /** True for the opt-out scenario, which the activity log marks as a guard. */
  guard?: boolean;
  nodes: { k: 'event' | 'classify' | 'guards' | 'decision' | 'outcome'; title: string; lines: string[]; tone?: 'ok' | 'warn' | 'stop' }[];
}

export interface DemoDataset {
  vertical: VerticalConfig;
  workspace: string;
  /** Short note shown in the industry switcher. */
  tagline: string;
  labels: {
    context: string;      // inbox side panel heading
    amount: string;       // short prefix on pipeline cards, e.g. "ask"
    worksheet: string;    // pipeline detail panel heading
    search: string;       // command palette placeholder
    windowNote: string;   // composer footnote about send windows
  };
  records: DemoRecord[];
  tasks: { id: string; title: string; due: string; lead: string; done: boolean }[];
  notifications: { id: string; text: string; at: string }[];
  kpis: { key: string; label: string; value: string; delta: string; series: number[] }[];
  suggestions: Record<string, string[]>;
  campaign: {
    channel: 'SMS' | 'Email';
    audiences: { id: string; name: string; count: number; filters: string[] }[];
    sample: Record<string, string>;
    /** Eligibility exclusions, applied in order. */
    exclusions: { reason: string; pct: number }[];
    capacityLabel: string;
    sendersLabel: string;
    windowNote: string;
  };
  map: {
    towns: { label: string; x: number; y: number }[];
    range: { label: string; unit: string; max: number; step: number };
    flagA: string;
    flagB: string;
    background: string;
    heat: string;
    seed: number;
    note: string;
  };
  scenarios: Scenario[];
  analytics: {
    metrics: { key: string; label: string }[];
    series: Record<string, number[]>;
    templates: { name: string; sent: number; reply: number; positive: number; optout: number }[];
    senderTab: string;
    senders: { number: string; market: string; sent: number; delivered: number; reply: number; health: 'healthy' | 'watch' | 'paused' }[];
    senderNote: string;
  };
}

export const fmtMoney = (n: number) => (n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`);
export const fmtUSD = (n: number) => `${n < 0 ? '−' : ''}$${Math.abs(n).toLocaleString('en-US')}`;
export const WEEKS = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'];
