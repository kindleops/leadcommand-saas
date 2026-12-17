import { useMemo, useState } from 'react';
import { STAGES, fmtUSD, type Lead } from '../data/demo';
import { useDemo, WithDemo, stageIndex } from './store';

/* Deterministic synthetic "unworked" parcels so the map feels like a real market. */
function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }
type Parcel = { id: string; x: number; y: number; equity: number; absentee: boolean; distress: boolean };
const PARCELS: Parcel[] = (() => {
  const r = rng(42);
  return Array.from({ length: 70 }, (_, i) => {
    const cluster = i % 3;
    const cx = [30, 55, 76][cluster]!, cy = [44, 40, 52][cluster]!;
    return { id: `P${i}`, x: Math.max(4, Math.min(96, cx + (r() - 0.5) * 38)), y: Math.max(8, Math.min(92, cy + (r() - 0.5) * 60)), equity: Math.round(20 + r() * 80), absentee: r() > 0.55, distress: r() > 0.8 };
  });
})();

type Mode = 'stage' | 'heat';
const stageColor = (l: Lead) => {
  const i = stageIndex(l.stage);
  if (l.contact !== 'contactable') return 'var(--d-clay)';
  return i <= 1 ? 'var(--d-slate)' : i <= 3 ? 'var(--s1)' : i <= 5 ? 'var(--s2)' : 'var(--s3)';
};

function MapView() {
  const { leads, selected, select } = useDemo();
  const [mode, setMode] = useState<Mode>('stage');
  const [equity, setEquity] = useState(0);
  const [absentee, setAbsentee] = useState(false);
  const [distress, setDistress] = useState(false);
  const [showAll, setShowAll] = useState(true);

  const pass = (p: { equity: number; absentee: boolean; distress: boolean }) =>
    p.equity >= equity && (!absentee || p.absentee) && (!distress || p.distress);
  const leadAttrs = (l: Lead) => ({ equity: l.equity, absentee: l.signals.some((s) => /absentee|out of state/i.test(s)), distress: l.signals.some((s) => /tax|probate|foreclosure|vacant|code|divorce/i.test(s)) });
  const parcels = useMemo(() => PARCELS.filter(pass), [equity, absentee, distress]); // eslint-disable-line react-hooks/exhaustive-deps
  const shownLeads = leads.filter((l) => pass(leadAttrs(l)));
  const sel = selected;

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
            <label className="ix-field"><span className="ix-cap">Equity ≥ {equity}%</span>
              <input type="range" min={0} max={90} step={10} value={equity} onChange={(e) => setEquity(Number(e.target.value))} /></label>
            <label className="ix-check"><input type="checkbox" checked={absentee} onChange={(e) => setAbsentee(e.target.checked)} /> Absentee owner</label>
            <label className="ix-check"><input type="checkbox" checked={distress} onChange={(e) => setDistress(e.target.checked)} /> Distress signal</label>
            <label className="ix-check"><input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Show unworked properties</label>
          </div>
          <div className="ix-section">
            <div className="ix-row__top"><span className="ix-cap">Matching</span><span className="ix-mono" style={{ marginLeft: 'auto' }}>{(showAll ? parcels.length : 0) + shownLeads.length}</span></div>
          </div>
          <div className="ix-section ix-legend">
            {mode === 'stage' ? (
              <>
                <span><i style={{ background: 'var(--d-slate)' }} />S1–S2 Outreach</span>
                <span><i style={{ background: 'var(--s1)' }} />S3–S4 Qualifying</span>
                <span><i style={{ background: 'var(--s2)' }} />S5–S6 Offer &amp; contract</span>
                <span><i style={{ background: 'var(--s3)' }} />S7–S10 Disposition &amp; close</span>
                <span><i style={{ background: 'var(--d-clay)' }} />Suppressed</span>
              </>
            ) : <span className="ix-muted">Heat reflects equity and distress density.</span>}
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
          {mode === 'heat' && parcels.filter((p) => p.equity > 60 || p.distress).map((p) => <circle key={p.id} cx={p.x} cy={p.y} r={p.distress ? 9 : 6} fill="url(#ix-heat)" />)}
          {showAll && mode === 'stage' && parcels.map((p) => <circle key={p.id} cx={p.x} cy={p.y} r="0.7" fill="rgb(255 255 255 / 0.28)" />)}
        </svg>
        <span className="ix-map__town" style={{ left: '20%', top: '16%' }}>EASTBROOK</span>
        <span className="ix-map__town" style={{ left: '49%', top: '12%' }}>MILLBROOK</span>
        <span className="ix-map__town" style={{ left: '76%', top: '22%' }}>CALDER</span>
        {shownLeads.map((l) => (
          <button key={l.id} className="ix-pin" aria-pressed={l.id === sel.id}
            style={{ left: `${l.x}%`, top: `${l.y}%`, ['--c' as string]: mode === 'heat' ? 'var(--tx)' : stageColor(l) }}
            onClick={() => select(l.id)} aria-label={`${l.address}, ${STAGES[stageIndex(l.stage)]!.label}`}>
            <span />
          </button>
        ))}
        <div className="ix-map__card" aria-live="polite">
          <div className="ix-row__top"><span className="ix-strong">{sel.address}</span><span className="ix-stage" style={{ marginLeft: 'auto' }}>{STAGES[stageIndex(sel.stage)]!.short}</span></div>
          <div className="ix-muted" style={{ fontSize: 12 }}>{sel.city} · {sel.type}{sel.sqft ? ` · ${sel.beds}bd/${sel.baths}ba · ${sel.sqft.toLocaleString()} sf` : ''}</div>
          <dl className="ix-kv" style={{ marginTop: 8 }}>
            <dt>Est. value</dt><dd>{fmtUSD(sel.value)}</dd>
            <dt>Equity</dt><dd>{sel.equity}%</dd>
            <dt>Owner</dt><dd>{sel.seller} · {sel.owned} yrs</dd>
          </dl>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 8 }}>{sel.signals.map((s) => <span key={s} className="ix-chip">{s}</span>)}</div>
        </div>
        <span className="ix-map__note ix-mono">Synthetic market · fictional parcels</span>
      </div>
    </div>
  );
}

export default function MapDemo() {
  return <WithDemo><MapView /></WithDemo>;
}
