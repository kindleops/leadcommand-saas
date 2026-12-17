import { createContext, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import './demos.css';
import { DATASETS, DEFAULT_DATASET, type DemoDataset, type DemoRecord, type Status } from './data';
import type { DemoVerticalId } from '../verticals';

/** In-memory sandbox state shared by every demo. No network, no persistence, no side effects. */
export type DemoEvent = { id: number; at: string; text: string; kind: 'stage' | 'reply' | 'guard' | 'task' | 'campaign' | 'send' };

type State = {
  verticalId: DemoVerticalId;
  data: DemoDataset;
  leads: DemoRecord[];
  selectedId: string;
  tasks: DemoDataset['tasks'];
  events: DemoEvent[];
  seq: number;
};

type Action =
  | { type: 'select'; id: string }
  | { type: 'move'; id: string; stage: string }
  | { type: 'reply'; id: string; body: string }
  | { type: 'task'; id: string }
  | { type: 'log'; text: string; kind: DemoEvent['kind'] }
  | { type: 'vertical'; id: DemoVerticalId }
  | { type: 'reset' };

const now = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

const initial = (verticalId: DemoVerticalId): State => {
  const data = DATASETS[verticalId];
  return {
    verticalId,
    data,
    leads: data.records.map((l) => ({ ...l, thread: [...l.thread] })),
    selectedId: data.records[0]!.id,
    tasks: data.tasks.map((t) => ({ ...t })),
    events: [],
    seq: 0,
  };
};

function push(s: State, text: string, kind: DemoEvent['kind']): State {
  const seq = s.seq + 1;
  return { ...s, seq, events: [{ id: seq, at: now(), text, kind }, ...s.events].slice(0, 12) };
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'select':
      return { ...s, selectedId: a.id };
    case 'move': {
      const lead = s.leads.find((l) => l.id === a.id);
      const stage = s.data.vertical.stages.find((x) => x.code === a.stage);
      if (!lead || !stage || lead.stage === a.stage) return s;
      if (lead.contact !== 'contactable') return push(s, `Blocked: ${lead.title} is suppressed (opted out)`, 'guard');
      const status: Status = stage.terminal ? 'scheduled' : lead.status;
      const leads = s.leads.map((l) => (l.id === a.id ? { ...l, stage: a.stage, status } : l));
      return push({ ...s, leads }, `${lead.title} moved to ${stage.label}`, 'stage');
    }
    case 'reply': {
      const lead = s.leads.find((l) => l.id === a.id);
      if (!lead) return s;
      if (lead.contact !== 'contactable') return push(s, `Send blocked for ${lead.name}: opted out`, 'guard');
      const leads = s.leads.map((l) =>
        l.id === a.id
          ? { ...l, status: 'waiting' as Status, lastTouch: 'now', thread: [...l.thread, { dir: 'out' as const, body: a.body, at: 'Now' }] }
          : l,
      );
      return push({ ...s, leads }, `Reply queued to ${lead.name} (sandbox — nothing sent)`, 'send');
    }
    case 'task': {
      const tasks = s.tasks.map((t) => (t.id === a.id ? { ...t, done: !t.done } : t));
      const t = tasks.find((x) => x.id === a.id)!;
      return push({ ...s, tasks }, `${t.done ? 'Completed' : 'Reopened'}: ${t.title}`, 'task');
    }
    case 'log':
      return push(s, a.text, a.kind);
    case 'vertical':
      return a.id === s.verticalId ? s : initial(a.id);
    case 'reset':
      return initial(s.verticalId);
  }
}

type Ctx = State & {
  selected: DemoRecord;
  select: (id: string) => void;
  move: (id: string, stage: string) => void;
  reply: (id: string, body: string) => void;
  toggleTask: (id: string) => void;
  log: (text: string, kind: DemoEvent['kind']) => void;
  setVertical: (id: DemoVerticalId) => void;
  reset: () => void;
  stageIndex: (code: string) => number;
};

const DemoCtx = createContext<Ctx | null>(null);

export function DemoProvider({ children, vertical = DEFAULT_DATASET }: { children: ReactNode; vertical?: DemoVerticalId }) {
  const [state, dispatch] = useReducer(reducer, vertical, initial);
  useEffect(() => { dispatch({ type: 'vertical', id: vertical }); }, [vertical]);
  const value = useMemo<Ctx>(() => ({
    ...state,
    selected: state.leads.find((l) => l.id === state.selectedId) ?? state.leads[0]!,
    select: (id) => dispatch({ type: 'select', id }),
    move: (id, stage) => dispatch({ type: 'move', id, stage }),
    reply: (id, body) => dispatch({ type: 'reply', id, body }),
    toggleTask: (id) => dispatch({ type: 'task', id }),
    log: (text, kind) => dispatch({ type: 'log', text, kind }),
    setVertical: (id) => dispatch({ type: 'vertical', id }),
    reset: () => dispatch({ type: 'reset' }),
    stageIndex: (code) => state.data.vertical.stages.findIndex((s) => s.code === code),
  }), [state]);
  return <DemoCtx.Provider value={value}>{children}</DemoCtx.Provider>;
}

/** Use inside a provider; standalone demos wrap themselves via <WithDemo>. */
export function useDemo(): Ctx {
  const ctx = useContext(DemoCtx);
  if (!ctx) throw new Error('useDemo must be used inside <DemoProvider>');
  return ctx;
}

export function WithDemo({ children }: { children: ReactNode }) {
  const existing = useContext(DemoCtx);
  if (existing) return <>{children}</>;
  return <DemoProvider><div className="ix ix--standalone"><div className="ix-body">{children}<Toasts /></div></div></DemoProvider>;
}

/** Human label for an operational status, in the vertical's own terms. */
export function statusLabel(s: Status, contact: string): string {
  switch (s) {
    case 'new_reply': return 'New reply';
    case 'active_communication': return 'Active';
    case 'waiting': return `Waiting on ${contact.toLowerCase()}`;
    case 'follow_up_due': return 'Follow-up due';
    case 'needs_review': return 'Needs review';
    case 'scheduled': return 'Scheduled';
    case 'not_contacted': return 'Not contacted';
  }
}

/** Fill {variables} from a lookup, leaving unknown ones visible. */
export function fill(body: string, vars: Record<string, string>) {
  return body.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? `{${k}}`);
}

/** Colour for a stage group on maps and rails. */
export const groupColor = (group: number, suppressed: boolean) =>
  suppressed ? 'var(--d-clay)' : (['var(--d-slate)', 'var(--s1)', 'var(--s2)', 'var(--s3)'] as const)[group] ?? 'var(--d-slate)';

function Toasts() {
  const { events } = useDemo();
  const [shown, setShown] = useState<DemoEvent | null>(null);
  useEffect(() => {
    if (!events[0]) return;
    setShown(events[0]);
    const t = window.setTimeout(() => setShown(null), 3600);
    return () => window.clearTimeout(t);
  }, [events]);
  return <div className="ix-log" aria-live="polite">{shown && <div className="ix-toast" key={shown.id}><span className="ix-dot" style={{ marginTop: 5 }} />{shown.text}</div>}</div>;
}
