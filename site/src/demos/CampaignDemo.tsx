import { useMemo, useState } from 'react';
import { AUDIENCES, SAMPLE_CONTACT, TEMPLATES } from '../data/demo';
import { useDemo, WithDemo } from './store';
import { IconCheck, IconClock, IconShield } from './icons';

const STEPS = ['Audience', 'Message', 'Schedule', 'Review'] as const;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Deterministic, illustrative eligibility model — mirrors the categories LeadCommand reports before launch. */
export function eligibility(count: number) {
  const steps = [
    { reason: 'Suppressed or opted out', pct: 0.031 },
    { reason: 'No clean mobile number', pct: 0.112 },
    { reason: 'Known wrong number', pct: 0.018 },
    { reason: 'Contacted in cooldown window', pct: 0.046 },
    { reason: 'Duplicate owner across properties', pct: 0.027 },
    { reason: 'No sender coverage in market', pct: 0.009 },
  ];
  let remaining = count;
  const rows = steps.map((s) => { const n = Math.round(remaining * s.pct); remaining -= n; return { ...s, n }; });
  return { rows, eligible: remaining };
}

function render(body: string) {
  return body.replace(/\{(\w+)\}/g, (_, k: keyof typeof SAMPLE_CONTACT) => SAMPLE_CONTACT[k] ?? `{${k}}`);
}

function Campaign() {
  const { log } = useDemo();
  const [step, setStep] = useState(0);
  const [aud, setAud] = useState(AUDIENCES[0]!.id);
  const [tpl, setTpl] = useState(TEMPLATES[0]!.id);
  const [days, setDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [start, setStart] = useState(10);
  const [end, setEnd] = useState(18);
  const [cap, setCap] = useState(150);
  const [senders, setSenders] = useState(4);
  const [launched, setLaunched] = useState(false);

  const audience = AUDIENCES.find((a) => a.id === aud)!;
  const template = TEMPLATES.find((t) => t.id === tpl)!;
  const elig = useMemo(() => eligibility(audience.count), [audience.count]);
  const perDay = cap * senders;
  const sendDays = Math.ceil(elig.eligible / Math.max(1, perDay));
  const weeks = days.length ? Math.ceil(sendDays / days.length) : Infinity;
  const preview = render(template.body);

  const launch = () => { setLaunched(true); log(`Campaign “${audience.name}” scheduled in sandbox — no messages sent`, 'campaign'); };

  return (
    <div className="ix-split ix-camp">
      <div className="ix-pane">
        <div className="ix-pane__head" style={{ gap: 4 }}>
          <ol className="ix-steps" aria-label="Campaign steps">
            {STEPS.map((s, i) => (
              <li key={s}>
                <button aria-current={i === step ? 'step' : undefined} className={i < step ? 'done' : ''} onClick={() => setStep(i)}>
                  <span className="ix-steps__n">{i < step ? <IconCheck size={11} /> : i + 1}</span>{s}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="ix-pane__body ix-camp__body">
          {step === 0 && (
            <fieldset className="ix-fieldset">
              <legend className="ix-cap">Choose a saved audience</legend>
              <div className="ix-optgrid">
                {AUDIENCES.map((a) => (
                  <label key={a.id} className={`ix-opt${aud === a.id ? ' is-on' : ''}`}>
                    <input type="radio" name="aud" className="sr-only" checked={aud === a.id} onChange={() => setAud(a.id)} />
                    <span className="ix-row__top"><span className="ix-strong">{a.name}</span><span className="ix-mono ix-muted" style={{ marginLeft: 'auto' }}>{a.count.toLocaleString()}</span></span>
                    <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{a.filters.map((f) => <span key={f} className="ix-chip">{f}</span>)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {step === 1 && (
            <div style={{ display: 'grid', gap: 14 }}>
              <fieldset className="ix-fieldset">
                <legend className="ix-cap">Template</legend>
                <div className="ix-optgrid">
                  {TEMPLATES.map((t) => (
                    <label key={t.id} className={`ix-opt${tpl === t.id ? ' is-on' : ''}`}>
                      <input type="radio" name="tpl" className="sr-only" checked={tpl === t.id} onChange={() => setTpl(t.id)} />
                      <span className="ix-row__top"><span className="ix-strong">{t.name}</span><span className="ix-stage" style={{ marginLeft: 'auto' }}>{t.stage}</span></span>
                      <span className="ix-mono ix-muted" style={{ fontSize: 11 }}>{t.body}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div>
                <div className="ix-cap" style={{ marginBottom: 8 }}>Preview · sample contact</div>
                <div className="ix-msg ix-msg--out" style={{ maxWidth: 360 }}><div className="ix-bubble">{preview}</div></div>
                <div className="ix-mono ix-faint" style={{ marginTop: 8 }}>{preview.length} characters · {preview.length > 160 ? 2 : 1} segment · variables resolved per recipient</div>
              </div>
            </div>
          )}
          {step === 2 && (
            <div style={{ display: 'grid', gap: 16 }}>
              <fieldset className="ix-fieldset">
                <legend className="ix-cap">Send days</legend>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {DAYS.map((d) => (
                    <button key={d} className="ix-btn" aria-pressed={days.includes(d)} style={days.includes(d) ? { background: 'var(--p4)' } : undefined}
                      onClick={() => setDays((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d]))}>{d}</button>
                  ))}
                </div>
              </fieldset>
              <div className="ix-grid2">
                <label className="ix-field"><span className="ix-cap">Window start</span>
                  <select className="ix-select" value={start} onChange={(e) => setStart(Math.min(Number(e.target.value), end - 1))}>
                    {Array.from({ length: 13 }, (_, i) => 8 + i).map((h) => <option key={h} value={h}>{h > 12 ? h - 12 : h}:00 {h >= 12 ? 'PM' : 'AM'}</option>)}
                  </select></label>
                <label className="ix-field"><span className="ix-cap">Window end</span>
                  <select className="ix-select" value={end} onChange={(e) => setEnd(Math.max(Number(e.target.value), start + 1))}>
                    {Array.from({ length: 13 }, (_, i) => 9 + i).map((h) => <option key={h} value={h}>{h > 12 ? h - 12 : h}:00 {h >= 12 ? 'PM' : 'AM'}</option>)}
                  </select></label>
                <label className="ix-field"><span className="ix-cap">Daily cap per number · {cap}</span>
                  <input type="range" min={50} max={300} step={25} value={cap} onChange={(e) => setCap(Number(e.target.value))} /></label>
                <label className="ix-field"><span className="ix-cap">Healthy sender numbers · {senders}</span>
                  <input type="range" min={1} max={8} value={senders} onChange={(e) => setSenders(Number(e.target.value))} /></label>
              </div>
              <p className="ix-row__top ix-muted" style={{ fontSize: 12 }}><IconClock size={13} /> Windows are evaluated in each property’s local time zone and can’t extend past 8 AM–9 PM.</p>
            </div>
          )}
          {step === 3 && (
            <div style={{ display: 'grid', gap: 14 }}>
              <div>
                <div className="ix-cap" style={{ marginBottom: 8 }}>Eligibility waterfall</div>
                <table className="ix-table">
                  <tbody>
                    <tr><td>Audience</td><td className="r ix-strong">{audience.count.toLocaleString()}</td></tr>
                    {elig.rows.map((r) => (
                      <tr key={r.reason}><td className="ix-muted">− {r.reason}</td><td className="r ix-muted">{r.n.toLocaleString()}</td></tr>
                    ))}
                    <tr><td className="ix-strong">Eligible to send</td><td className="r ix-strong" style={{ color: '#7fc7a6' }}>{elig.eligible.toLocaleString()}</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="ix-grid2">
                <div className="ix-stat"><span className="ix-cap">Daily capacity</span><span className="ix-kpi__v">{perDay.toLocaleString()}</span></div>
                <div className="ix-stat"><span className="ix-cap">Completes in</span><span className="ix-kpi__v">{Number.isFinite(weeks) ? `${sendDays} send days` : '—'}</span></div>
              </div>
              <div className="ix-row__top" style={{ justifyContent: 'space-between' }}>
                <span className="ix-row__top ix-muted" style={{ fontSize: 12 }}><IconShield size={13} /> Compliance checks rerun on every message at send time</span>
                <button className="ix-btn ix-btn--signal" onClick={launch} disabled={launched || days.length === 0}>{launched ? 'Scheduled in sandbox' : 'Schedule campaign'}</button>
              </div>
              {launched && <p className="ix-muted" role="status" style={{ fontSize: 12 }}>Sandbox only: the campaign is scheduled in this demo and no messages were sent.</p>}
            </div>
          )}
        </div>
        <div className="ix-section ix-row__top" style={{ borderTop: '1px solid var(--ln)', justifyContent: 'space-between' }}>
          <button className="ix-btn" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Back</button>
          {step < 3 && <button className="ix-btn ix-btn--primary" onClick={() => setStep((s) => s + 1)}>Continue</button>}
        </div>
      </div>

      <aside className="ix-pane ix-camp__summary" aria-label="Campaign summary">
        <div className="ix-pane__head"><span className="ix-cap">Summary</span></div>
        <div className="ix-pane__body">
          <div className="ix-section"><div className="ix-cap">Audience</div><div className="ix-strong">{audience.name}</div><div className="ix-mono ix-muted">{audience.count.toLocaleString()} records</div></div>
          <div className="ix-section"><div className="ix-cap">Template</div><div className="ix-strong">{template.name}</div></div>
          <div className="ix-section"><div className="ix-cap">Schedule</div><div>{days.length ? days.join(' · ') : 'No days selected'}</div><div className="ix-mono ix-muted">{start}:00–{end}:00 local</div></div>
          <div className="ix-section"><div className="ix-cap">Projected eligible</div><div className="ix-kpi__v">{elig.eligible.toLocaleString()}</div>
            <div className="ix-meter" style={{ marginTop: 8 }}><i style={{ width: `${(elig.eligible / audience.count) * 100}%` }} /></div>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default function CampaignDemo() {
  return <WithDemo><Campaign /></WithDemo>;
}
