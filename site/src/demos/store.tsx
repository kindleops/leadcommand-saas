import { createContext, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import './demos.css';
import { LEADS, STAGES, TASKS, type Lead, type StageCode, type Status } from '../data/demo';

/** In-memory sandbox state shared by every demo. No network, no persistence, no side effects. */
export type DemoEvent = { id: number; at: string; text: string; kind: 'stage' | 'reply' | 'guard' | 'task' | 'campaign' | 'send' };

type State = {
  leads: Lead[];
  selectedId: string;
  tasks: typeof TASKS;
  events: DemoEvent[];
  seq: number;
};

type Action =
  | { type: 'select'; id: string }
  | { type: 'move'; id: string; stage: StageCode }
  | { type: 'reply'; id: string; body: string }
  | { type: 'task'; id: string }
  | { type: 'log'; text: string; kind: DemoEvent['kind'] }
  | { type: 'reset' };

const now = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

const initial = (): State => ({
  leads: LEADS.map((l) => ({ ...l, thread: [...l.thread] })),
  selectedId: LEADS[0]!.id,
  tasks: TASKS.map((t) => ({ ...t })),
  events: [],
  seq: 0,
});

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
      if (!lead || lead.stage === a.stage) return s;
      if (lead.contact !== 'contactable') return push(s, `Blocked: ${lead.address} is suppressed (opted out)`, 'guard');
      const label = STAGES.find((x) => x.code === a.stage)!.label;
      const status: Status = a.stage === 'closed' ? 'scheduled' : lead.status;
      const leads = s.leads.map((l) => (l.id === a.id ? { ...l, stage: a.stage, status } : l));
      return push({ ...s, leads }, `${lead.address} moved to ${label}`, 'stage');
    }
    case 'reply': {
      const lead = s.leads.find((l) => l.id === a.id);
      if (!lead) return s;
      if (lead.contact !== 'contactable') return push(s, `Send blocked for ${lead.seller}: opted out`, 'guard');
      const leads = s.leads.map((l) =>
        l.id === a.id
          ? { ...l, status: 'waiting_on_seller' as Status, lastTouch: 'now', thread: [...l.thread, { dir: 'out' as const, body: a.body, at: 'Now' }] }
          : l,
      );
      return push({ ...s, leads }, `Reply queued to ${lead.seller} (sandbox — nothing sent)`, 'send');
    }
    case 'task': {
      const tasks = s.tasks.map((t) => (t.id === a.id ? { ...t, done: !t.done } : t));
      const t = tasks.find((x) => x.id === a.id)!;
      return push({ ...s, tasks }, `${t.done ? 'Completed' : 'Reopened'}: ${t.title}`, 'task');
    }
    case 'log':
      return push(s, a.text, a.kind);
    case 'reset':
      return initial();
  }
}

type Ctx = State & {
  selected: Lead;
  select: (id: string) => void;
  move: (id: string, stage: StageCode) => void;
  reply: (id: string, body: string) => void;
  toggleTask: (id: string) => void;
  log: (text: string, kind: DemoEvent['kind']) => void;
  reset: () => void;
};

const DemoCtx = createContext<Ctx | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initial);
  const value = useMemo<Ctx>(() => ({
    ...state,
    selected: state.leads.find((l) => l.id === state.selectedId) ?? state.leads[0]!,
    select: (id) => dispatch({ type: 'select', id }),
    move: (id, stage) => dispatch({ type: 'move', id, stage }),
    reply: (id, body) => dispatch({ type: 'reply', id, body }),
    toggleTask: (id) => dispatch({ type: 'task', id }),
    log: (text, kind) => dispatch({ type: 'log', text, kind }),
    reset: () => dispatch({ type: 'reset' }),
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

export const stageIndex = (code: StageCode) => STAGES.findIndex((s) => s.code === code);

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
