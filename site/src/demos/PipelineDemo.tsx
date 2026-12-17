import { useState, type DragEvent } from 'react';
import { STAGES, fmtMoney, fmtUSD, type StageCode } from '../data/demo';
import { useDemo, WithDemo, stageIndex } from './store';
import { tempChip } from './InboxDemo';

function Pipeline() {
  const { leads, selected, select, move } = useDemo();
  const [over, setOver] = useState<StageCode | null>(null);
  const [scope, setScope] = useState<'active' | 'all'>('active');
  const visible = leads.filter((l) => scope === 'all' || l.contact === 'contactable');
  const si = stageIndex(selected.stage);
  const mao = Math.max(0, Math.round((selected.arv * 0.7 - selected.repairs) / 500) * 500);

  const onDrop = (e: DragEvent, stage: StageCode) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    if (id) move(id, stage);
    setOver(null);
  };

  return (
    <div className="ix-split ix-pipe">
      <div className="ix-pane" style={{ minWidth: 0 }}>
        <div className="ix-pane__head">
          <div className="ix-seg" role="group" aria-label="Scope">
            <button aria-pressed={scope === 'active'} onClick={() => setScope('active')}>Active</button>
            <button aria-pressed={scope === 'all'} onClick={() => setScope('all')}>All incl. suppressed</button>
          </div>
          <span className="ix-muted ix-pipe__hint" style={{ marginLeft: 'auto', fontSize: 12 }}>Drag a card, or select it and use the stage controls</span>
        </div>
        <div className="ix-board" role="list" aria-label="Acquisition stages">
          {STAGES.map((s) => {
            const cards = visible.filter((l) => l.stage === s.code);
            return (
              <section key={s.code} role="listitem" aria-label={`${s.short} ${s.label}, ${cards.length} leads`}
                className={`ix-col${over === s.code ? ' is-over' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setOver(s.code); }}
                onDragLeave={() => setOver((o) => (o === s.code ? null : o))}
                onDrop={(e) => onDrop(e, s.code)}>
                <header className="ix-col__head">
                  <span className="ix-stage">{s.short}</span>
                  <span className="ix-col__name">{s.label}</span>
                  <span className="ix-mono ix-faint" style={{ marginLeft: 'auto' }}>{cards.length}</span>
                </header>
                <div className="ix-col__cards">
                  {cards.map((l) => (
                    <button key={l.id} className="ix-card" draggable aria-pressed={l.id === selected.id}
                      onDragStart={(e) => { e.dataTransfer.setData('text/plain', l.id); e.dataTransfer.effectAllowed = 'move'; }}
                      onClick={() => select(l.id)}>
                      <span className="ix-row__top"><span className="ix-row__name">{l.address}</span></span>
                      <span className="ix-muted" style={{ fontSize: 11.5 }}>{l.seller} · {l.city}</span>
                      <span className="ix-row__top" style={{ marginTop: 6 }}>
                        <span className={tempChip(l.temp)}>{l.score || '—'}</span>
                        {l.asking && <span className="ix-mono ix-muted">ask {fmtMoney(l.asking)}</span>}
                        {l.contact !== 'contactable' && <span className="ix-chip ix-chip--bad">Suppressed</span>}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <aside className="ix-pane ix-pipe__detail" aria-label="Selected opportunity">
        <div className="ix-pane__head"><span className="ix-cap">Opportunity</span><span className="ix-mono ix-faint" style={{ marginLeft: 'auto' }}>{selected.id}</span></div>
        <div className="ix-pane__body">
          <div className="ix-section">
            <div className="ix-strong" style={{ fontSize: 14 }}>{selected.address}</div>
            <div className="ix-muted">{selected.seller} · {selected.type}</div>
          </div>
          <div className="ix-section">
            <div className="ix-row__top" style={{ marginBottom: 8 }}>
              <span className="ix-cap">Stage</span>
              <span className="ix-mono" style={{ marginLeft: 'auto' }}>{STAGES[si]!.short}</span>
            </div>
            <div className="ix-rail10" aria-hidden="true">{STAGES.map((s, i) => <span key={s.code} className={i < si ? 'on' : i === si ? 'cur' : ''} />)}</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
              <button className="ix-btn" disabled={si === 0} onClick={() => move(selected.id, STAGES[si - 1]!.code)} aria-label="Move to previous stage">←</button>
              <label className="sr-only" htmlFor="ix-stage-select">Move to stage</label>
              <select id="ix-stage-select" className="ix-select" value={selected.stage} onChange={(e) => move(selected.id, e.target.value as StageCode)}>
                {STAGES.map((s) => <option key={s.code} value={s.code}>{s.short} · {s.label}</option>)}
              </select>
              <button className="ix-btn" disabled={si === STAGES.length - 1} onClick={() => move(selected.id, STAGES[si + 1]!.code)} aria-label="Move to next stage">→</button>
            </div>
          </div>
          <div className="ix-section">
            <div className="ix-cap" style={{ marginBottom: 8 }}>Deal math <span className="ix-faint">· illustrative</span></div>
            <dl className="ix-kv">
              <dt>After-repair value</dt><dd>{fmtUSD(selected.arv)}</dd>
              <dt>Repair estimate</dt><dd>{fmtUSD(selected.repairs)}</dd>
              <dt>Max allowable offer</dt><dd className="ix-strong">{fmtUSD(mao)}</dd>
              <dt>Seller asking</dt><dd>{selected.asking ? fmtUSD(selected.asking) : '—'}</dd>
              <dt>Gap to ask</dt><dd style={{ color: selected.asking && selected.asking > mao ? '#e3907d' : '#7fc7a6' }}>{selected.asking ? fmtUSD(mao - selected.asking) : '—'}</dd>
            </dl>
          </div>
          <div className="ix-section">
            <div className="ix-cap" style={{ marginBottom: 6 }}>Next action</div>
            <div>{selected.next}</div>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default function PipelineDemo() {
  return <WithDemo><Pipeline /></WithDemo>;
}
