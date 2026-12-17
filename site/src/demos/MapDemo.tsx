import { useMemo, useState } from 'react';
import { useDemo, WithDemo, groupColor } from './store';

/* Deterministic synthetic "unworked" parcels so the map feels like a real market. */
function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }
type Parcel = { id: string; x: number; y: number; range: number; a: boolean; b: boolean };
function parcels(seed: number, max: number): Parcel[] {
  const r = rng(seed);
  return Array.from({ length: 70 }, (_, i) => {
    const cluster = i % 3;
    const cx = [30, 55, 76][cluster]!, cy = [44, 40, 52][cluster]!;
    return { id: `P${i}`, x: Math.max(4, Math.min(96, cx + (r() - 0.5) * 38)), y: Math.max(8, Math.min(92, cy + (r() - 0.5) * 60)), range: Math.round(max * (0.15 + r() * 0.95)), a: r() > 0.55, b: r() > 0.8 };
  });
}

type Mode = 'stage' | 'heat';

function MapView() {
  const { leads, selected, select, data, stageIndex } = useDemo();
  const M = data.map;
  const STAGES = data.vertical.stages;
  const [mode, setMode] = useState<Mode>('stage');
  const [min, setMin] = useState(0);
  const [flagA, setFlagA] = useState(false);
  const [flagB, setFlagB] = useState(false);
  const [showAll, setShowAll] = useState(true);

  const pass = (p: { range: number; a: boolean; b: boolean }) => p.range >= min && (!flagA || p.a) && (!flagB || p.b);
  const all = useMemo(() => parcels(M.seed, M.range.max), [M.seed, M.range.max]);
  const shownParcels = all.filter(pass);
  const shownLeads = leads.filter((l) => pass(l.attrs));
  const sel = selected;
  const color = (l: typeof sel) => groupColor(STAGES[stageIndex(l.stage)]?.group ?? 0, l.contact !== 'contactable');
  const groups = [0, 1, 2, 3].map((g) => STAGES.filter((s) => s.group === g));

  return (
    <div className="ix-split ix-mapwrap">
      <div className="ix-pane ix-map__filters" aria-label="Map filters">
        <div className="ix-pane__head"><span className="ix-cap">Master filters</span></div>
        <div className="ix-pane__body">
          <div className="ix-section" style={{ display: 'grid', gap: 8 }}>
            <span className="ix-cap">Layer</span>
            <div className="ix-seg" role="group" aria-label="Map layer">
              <button aria-pressed={mode === 'stage'} onClick={() => setMode('stage')}>Pipeline stage</button>
              <button aria-pressed={mode === 'heat'} onClick={() => setMode('heat')}>Opportunity heat</button>
            </div>
          </div>
          <div className="ix-section" style={{ display: 'grid', gap: 10 }}>
            <label className="ix-field"><span className="ix-cap">{M.range.label} ≥ {min}{M.range.unit}</span>
              <input type="range" min={0} max={M.range.max} step={M.range.step} value={min} onChange={(e) => setMin(Number(e.target.value))} /></label>
            <label className="ix-check"><input type="checkbox" checked={flagA} onChange={(e) => setFlagA(e.target.checked)} /> {M.flagA}</label>
            <label className="ix-check"><input type="checkbox" checked={flagB} onChange={(e) => setFlagB(e.target.checked)} /> {M.flagB}</label>
            <label className="ix-check"><input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> {M.background}</label>
          </div>
          <div className="ix-section">
            <div className="ix-row__top"><span className="ix-cap">Matching</span><span className="ix-mono" style={{ marginLeft: 'auto' }}>{(showAll ? shownParcels.length : 0) + shownLeads.length}</span></div>
          </div>
          <div className="ix-section ix-legend">
            {mode === 'stage' ? (
              <>
                {groups.map((g, i) => g.length > 0 && (
                  <span key={i}><i style={{ background: groupColor(i, false) }} />{g[0]!.short}{g.length > 1 ? `–${g[g.length - 1]!.short}` : ''} {g.map((x) => x.label).slice(0, 2).join(', ')}{g.length > 2 ? '…' : ''}</span>
                ))}
                <span><i style={{ background: 'var(--d-clay)' }} />Suppressed</span>
              </>
            ) : <span className="ix-muted">{M.heat}</span>}
          </div>
        </div>
      </div>

      <div className="ix-pane ix-map" style={{ position: 'relative' }}>
        <svg className="ix-map__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <pattern id="ix-grid" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M4 0H0V4" fill="none" stroke="rgb(255 255 255 / 0.035)" strokeWidth="0.15" /></pattern>
            <radialGradient id="ix-heat"><stop offset="0" stopColor="#ff5b1f" stopOpacity="0.32" /><stop offset="1" stopColor="#ff5b1f" stopOpacity="0" /></radialGradient>
          </defs>
          <rect width="100" height="100" fill="url(#ix-grid)" />
          <path d="M-2 70 C 18 62, 26 80, 44 70 S 70 58, 102 66" fill="none" stroke="#1b2a3a" strokeWidth="3.2" />
          <path d="M0 30 H100 M0 55 H100 M22 0 V100 M48 0 V100 M70 0 V100" stroke="rgb(255 255 255 / 0.08)" strokeWidth="0.5" />
          <path d="M0 88 L100 12" stroke="rgb(255 255 255 / 0.11)" strokeWidth="0.9" />
          {mode === 'heat' && shownParcels.filter((p) => p.range > M.range.max * 0.6 || p.b).map((p) => <circle key={p.id} cx={p.x} cy={p.y} r={p.b ? 9 : 6} fill="url(#ix-heat)" />)}
          {showAll && mode === 'stage' && shownParcels.map((p) => <circle key={p.id} cx={p.x} cy={p.y} r="0.7" fill="rgb(255 255 255 / 0.28)" />)}
        </svg>
        {M.towns.map((t) => <span key={t.label} className="ix-map__town" style={{ left: `${t.x}%`, top: `${t.y}%` }}>{t.label}</span>)}
        {shownLeads.map((l) => (
          <button key={l.id} className="ix-pin" aria-pressed={l.id === sel.id}
            style={{ left: `${l.x}%`, top: `${l.y}%`, ['--c' as string]: mode === 'heat' ? 'var(--tx)' : color(l) }}
            onClick={() => select(l.id)} aria-label={`${l.title}, ${STAGES[stageIndex(l.stage)]?.label}`}>
            <span />
          </button>
        ))}
        <div className="ix-map__card" aria-live="polite">
          <div className="ix-row__top"><span className="ix-strong">{sel.title}</span><span className="ix-stage" style={{ marginLeft: 'auto' }}>{STAGES[stageIndex(sel.stage)]?.short}</span></div>
          <div className="ix-muted" style={{ fontSize: 12 }}>{sel.place} · {sel.kind}</div>
          <dl className="ix-kv" style={{ marginTop: 8 }}>
            {[...sel.facts.slice(0, 2), { label: data.vertical.terminology.contact, value: sel.name }].flatMap((f) => [<dt key={`t-${f.label}`}>{f.label}</dt>, <dd key={`d-${f.label}`}>{f.value}</dd>])}
          </dl>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 8 }}>{sel.signals.map((s) => <span key={s} className="ix-chip">{s}</span>)}</div>
        </div>
        <span className="ix-map__note ix-mono">{M.note}</span>
      </div>
    </div>
  );
}

export default function MapDemo() {
  return <WithDemo><MapView /></WithDemo>;
}
