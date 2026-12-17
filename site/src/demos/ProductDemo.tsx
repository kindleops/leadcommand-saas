import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import './demos.css';
import { DemoProvider, useDemo } from './store';
import CommandCenterDemo from './CommandCenterDemo';
import InboxDemo from './InboxDemo';
import PipelineDemo from './PipelineDemo';
import CampaignDemo from './CampaignDemo';
import MapDemo from './MapDemo';
import AutomationDemo from './AutomationDemo';
import AnalyticsDemo from './AnalyticsDemo';
import { IconBolt, IconCampaign, IconChart, IconCommand, IconInbox, IconMap, IconPipeline, IconReset, IconSearch } from './icons';

import type { ModuleKey } from './types';
import { DATASETS, DEFAULT_DATASET } from './data';
import { DEMO_VERTICALS, STATUS_META, inlineName, type DemoVerticalId } from '../verticals';
export type { ModuleKey };

type Mod = { key: ModuleKey; label: string; title: string; Icon: ComponentType<{ size?: number }>; kbd: string; C: ComponentType<{ onOpen?: (m: string) => void }> };
const MODULES: Mod[] = [
  { key: 'command', label: 'Command center', title: 'Command center', Icon: IconCommand, kbd: '1', C: CommandCenterDemo },
  { key: 'inbox', label: 'Inbox', title: 'Unified inbox', Icon: IconInbox, kbd: '2', C: InboxDemo },
  { key: 'pipeline', label: 'Pipeline', title: 'Acquisition pipeline', Icon: IconPipeline, kbd: '3', C: PipelineDemo },
  { key: 'campaigns', label: 'Campaigns', title: 'New campaign', Icon: IconCampaign, kbd: '4', C: CampaignDemo },
  { key: 'map', label: 'Property map', title: 'Property intelligence', Icon: IconMap, kbd: '5', C: MapDemo },
  { key: 'automation', label: 'Automation', title: 'Automation', Icon: IconBolt, kbd: '6', C: AutomationDemo },
  { key: 'analytics', label: 'Analytics', title: 'Analytics', Icon: IconChart, kbd: '7', C: AnalyticsDemo },
];

function Palette({ onClose, onGo }: { onClose: () => void; onGo: (k: ModuleKey) => void }) {
  const { leads, select, data } = useDemo();
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);
  const items = useMemo(() => {
    const ql = q.toLowerCase();
    const mods = MODULES.filter((m) => m.label.toLowerCase().includes(ql)).map((m) => ({ id: m.key, label: `Go to ${m.label}`, sub: 'App', run: () => onGo(m.key) }));
    const ls = leads.filter((l) => `${l.name} ${l.title} ${l.place}`.toLowerCase().includes(ql)).slice(0, 5)
      .map((l) => ({ id: l.id, label: l.name, sub: l.title, run: () => { select(l.id); onGo('inbox'); } }));
    return [...ls, ...mods].slice(0, 8);
  }, [q, leads, onGo, select]);
  return (
    <div className="ix-palette" role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={(e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(items.length - 1, x + 1)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
      if (e.key === 'Enter' && items[i]) { items[i]!.run(); onClose(); }
    }}>
      <div className="ix-palette__box">
        <div className="ix-palette__in"><IconSearch size={15} />
          <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setI(0); }} placeholder={data.labels.search} aria-label="Search" aria-controls="ix-pal-list" aria-activedescendant={items[i] ? `ix-pal-${items[i]!.id}` : undefined} />
          <span className="ix-kbd">esc</span>
        </div>
        <ul id="ix-pal-list" role="listbox" className="ix-palette__list">
          {items.map((it, n) => (
            <li key={it.id} id={`ix-pal-${it.id}`} role="option" aria-selected={n === i} onPointerEnter={() => setI(n)} onClick={() => { it.run(); onClose(); }}>
              <span>{it.label}</span><span className="ix-muted">{it.sub}</span>
            </li>
          ))}
          {items.length === 0 && <li className="ix-muted" role="option" aria-selected="false">No results</li>}
        </ul>
      </div>
      <button className="ix-palette__scrim" aria-label="Close palette" onClick={onClose} tabIndex={-1} />
    </div>
  );
}

function Shell({ initial, only, active: ctrl, onChange }: { initial: ModuleKey; only?: ModuleKey[]; active?: ModuleKey; onChange?: (k: ModuleKey) => void }) {
  const { events, reset, data, verticalId } = useDemo();
  const T = data.vertical.terminology;
  const named = MODULES.map((m) => (m.key === 'map' ? { ...m, label: T.map ?? m.label, title: T.map ?? m.title } : m.key === 'pipeline' ? { ...m, title: T.pipeline } : m));
  const mods = only ? named.filter((m) => only.includes(m.key)) : named;
  const [own, setOwn] = useState<ModuleKey>(initial);
  const active = ctrl ?? own;
  const setActive = (k: ModuleKey) => { setOwn(k); onChange?.(k); };
  const [palette, setPalette] = useState(false);
  const [toast, setToast] = useState<(typeof events)[number] | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const mod = mods.find((m) => m.key === active) ?? mods[0]!;

  useEffect(() => {
    if (!events[0]) return;
    setToast(events[0]);
    const t = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(t);
  }, [events]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!root.current?.contains(document.activeElement)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (k: ModuleKey) => { if (mods.some((m) => m.key === k)) setActive(k); };
  const onTabKey = (e: React.KeyboardEvent, idx: number) => {
    const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = mods[(idx + dir + mods.length) % mods.length]!;
    setActive(next.key);
    tabRefs.current[next.key]?.focus();
  };
  const tabs = (mobile: boolean) => mods.map((m, idx) => (
    <button key={m.key} role="tab" id={mobile ? undefined : `ix-tab-${m.key}`} aria-selected={m.key === mod.key} aria-controls="ix-panel"
      tabIndex={m.key === mod.key ? 0 : -1} className="ix-tab"
      ref={mobile ? undefined : (el) => { tabRefs.current[m.key] = el; }}
      onClick={() => setActive(m.key)} onKeyDown={(e) => onTabKey(e, idx)} data-track={`demo_tab_${m.key}`}>
      <m.Icon size={15} /> {m.label} {!mobile && <span className="ix-kbd">{m.kbd}</span>}
    </button>
  ));

  return (
    <div className="ix" ref={root}>
      <div className="ix-shell">
        <nav className="ix-rail" aria-label="Product modules">
          <div className="ix-rail__head"><span className="ix-rail__ws"><i>{data.workspace[0]}</i> {data.workspace}</span></div>
          <div role="tablist" aria-orientation="vertical" aria-label="Modules" style={{ display: 'grid', gap: 2 }}>{tabs(false)}</div>
          <div className="ix-rail__foot">
            <span className="ix-sandbox"><span className="ix-dot" /> Sandbox · synthetic data</span>
            <button className="ix-tab" onClick={reset} style={{ padding: '6px 2px' }}><IconReset size={14} /> Reset sandbox</button>
          </div>
        </nav>
        <div className="ix-main">
          <div className="ix-mtabs" role="tablist" aria-label="Modules">{tabs(true)}</div>
          <div className="ix-top">
            <span className="ix-top__title">{mod.title}</span>
            <button className="ix-search" onClick={() => setPalette(true)} aria-label="Open command palette"><IconSearch size={13} /> <span>Search or jump to…</span> <span className="ix-kbd" style={{ marginLeft: 'auto' }}>⌘K</span></button>
          </div>
          <div className="ix-body" id="ix-panel" role="tabpanel" aria-labelledby={`ix-tab-${mod.key}`}>
            <mod.C key={verticalId} onOpen={(m) => go(m as ModuleKey)} />
            <div className="ix-log" aria-live="polite">{toast && <div className="ix-toast" key={toast.id}><span className="ix-dot" style={{ marginTop: 5 }} />{toast.text}</div>}</div>
          </div>
        </div>
      </div>
      {palette && <Palette onClose={() => setPalette(false)} onGo={go} />}
    </div>
  );
}

function Switcher({ value, onChange }: { value: DemoVerticalId; onChange: (v: DemoVerticalId) => void }) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = DEMO_VERTICALS[(i + dir + DEMO_VERTICALS.length) % DEMO_VERTICALS.length]!;
    onChange(next);
    refs.current[next]?.focus();
  };
  const v = DATASETS[value].vertical;
  return (
    <div className="ix-industry">
      <div className="ix-industry__row">
        <span className="ix-cap" id="ix-industry-label">Configured for</span>
        <div className="ix-industry__opts" role="radiogroup" aria-labelledby="ix-industry-label">
          {DEMO_VERTICALS.map((id, i) => {
            const d = DATASETS[id].vertical;
            return (
              <button key={id} role="radio" aria-checked={id === value} tabIndex={id === value ? 0 : -1}
                ref={(el) => { refs.current[id] = el; }} onClick={() => onChange(id)} onKeyDown={(e) => onKey(e, i)}
                className="ix-industry__opt" data-track={`demo_industry_${id}`}>
                {d.name}<span className={`ix-industry__st ix-industry__st--${d.status}`}>{STATUS_META[d.status].short}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="ix-industry__note" aria-live="polite">
        {v.status === 'available'
          ? <>{v.name}: in production use today. Every module below runs on synthetic data.</>
          : <>{v.name} is a <b>preview configuration</b>: designed and explorable here, not yet available for production use. <a href={`/industries/${v.id}`}>What changes for {inlineName(v.name)}</a> · <a href={`/access?industry=${v.id}`}>Join early access</a></>}
      </p>
    </div>
  );
}

export default function ProductDemo({ initial = 'command', only, active, onChange, vertical = DEFAULT_DATASET, switcher = false }: {
  initial?: ModuleKey; only?: ModuleKey[]; active?: ModuleKey; onChange?: (k: ModuleKey) => void; vertical?: DemoVerticalId; switcher?: boolean;
}) {
  const [v, setV] = useState<DemoVerticalId>(vertical);
  return (
    <>
      {switcher && <Switcher value={v} onChange={setV} />}
      <DemoProvider vertical={v}><Shell initial={initial} only={only} active={active} onChange={onChange} /></DemoProvider>
    </>
  );
}
