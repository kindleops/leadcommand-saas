import { useMemo, useState } from 'react';
import { STAGES, STATUS_LABEL, fmtUSD, type Lead } from '../data/demo';
import { useDemo, WithDemo, stageIndex } from './store';
import { IconBan, IconClock, IconSend, IconShield } from './icons';

const BUCKETS = [
  { id: 'priority', label: 'Priority', test: (l: Lead) => l.temp === 'hot' && l.contact === 'contactable' },
  { id: 'new', label: 'New replies', test: (l: Lead) => l.status === 'new_reply' },
  { id: 'review', label: 'Needs review', test: (l: Lead) => l.status === 'needs_review' },
  { id: 'all', label: 'All', test: () => true },
] as const;

export const tempChip = (t: Lead['temp']) =>
  t === 'hot' ? 'ix-chip ix-chip--hot' : t === 'warm' ? 'ix-chip ix-chip--warm' : t === 'cold' ? 'ix-chip ix-chip--cold' : 'ix-chip';

function suggestions(l: Lead): string[] {
  switch (l.stage) {
    case 'asking_price': return [`Thanks ${l.seller.split(' ')[0]}. Is the house in move-in condition, or does it need work?`, 'That’s helpful. When would you ideally like to close?'];
    case 'property_condition': return ['Could I walk through the property this week? Thursday or Friday work?', 'Do you know roughly how old the roof and HVAC are?'];
    case 'offer_interest': return ['Not an agent — I buy directly, as-is, no fees or commissions. What would you need to make it worthwhile?'];
    case 'offer': return ['No rush at all. I’ll check back tomorrow morning — any questions in the meantime, just text me.'];
    case 'formal_contract': return ['Great — I’ll send the agreement over for review today.'];
    default: return ['Thanks for the update. I’ll follow up soon.'];
  }
}

function Inbox() {
  const { leads, selected, select, reply } = useDemo();
  const [bucket, setBucket] = useState<(typeof BUCKETS)[number]['id']>('priority');
  const [draft, setDraft] = useState('');
  const [mobileView, setMobileView] = useState<'list' | 'thread'>('list');
  const rows = useMemo(() => leads.filter(BUCKETS.find((b) => b.id === bucket)!.test), [leads, bucket]);
  const blocked = selected.contact !== 'contactable';
  const si = stageIndex(selected.stage);

  const send = (body: string) => { if (!body.trim()) return; reply(selected.id, body.trim()); setDraft(''); };

  return (
    <div className="ix-split ix-inbox" data-view={mobileView}>
      <div className="ix-pane ix-inbox__list">
        <div className="ix-pane__head" style={{ flexWrap: 'wrap', gap: 6 }}>
          <div className="ix-seg" role="group" aria-label="Smart inboxes">
            {BUCKETS.map((b) => (
              <button key={b.id} aria-pressed={bucket === b.id} onClick={() => setBucket(b.id)}>
                {b.label} <span className="ix-faint">{leads.filter(b.test).length}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="ix-pane__body" role="listbox" aria-label="Conversations">
          {rows.map((l) => {
            const last = l.thread[l.thread.length - 1];
            return (
              <button key={l.id} role="option" className="ix-row" aria-selected={l.id === selected.id}
                onClick={() => { select(l.id); setMobileView('thread'); }}>
                <span className="ix-row__top">
                  {l.status === 'new_reply' && <span className="ix-dot" aria-label="Unread" />}
                  <span className="ix-row__name">{l.seller}</span>
                  <span className="ix-row__time">{l.lastTouch}</span>
                </span>
                <span className="ix-row__msg">{last?.body}</span>
                <span className="ix-row__top" style={{ marginTop: 3 }}>
                  <span className="ix-stage">{STAGES[stageIndex(l.stage)]!.short}</span>
                  <span className={tempChip(l.temp)}>{l.temp === 'unscored' ? 'Unscored' : l.temp[0]!.toUpperCase() + l.temp.slice(1)}</span>
                  {l.contact !== 'contactable' && <span className="ix-chip ix-chip--bad">Opted out</span>}
                </span>
              </button>
            );
          })}
          {rows.length === 0 && <p className="ix-muted" style={{ padding: 14 }}>Inbox zero in this view.</p>}
        </div>
      </div>

      <div className="ix-pane ix-inbox__thread">
        <div className="ix-pane__head">
          <button className="ix-btn ix-inbox__back" onClick={() => setMobileView('list')} aria-label="Back to conversations">←</button>
          <div style={{ minWidth: 0 }}>
            <div className="ix-strong">{selected.seller}</div>
            <div className="ix-mono ix-muted">{selected.phone} · {selected.address}</div>
          </div>
          <span className="ix-chip ix-chip--ghost" style={{ marginLeft: 'auto' }}>{STATUS_LABEL[selected.status]}</span>
        </div>
        <div className="ix-pane__body">
          <div className="ix-thread" aria-live="polite">
            {selected.thread.map((m, i) => (
              <div key={i} className={`ix-msg ix-msg--${m.dir}`}>
                <div className="ix-bubble">{m.body}</div>
                <div className="ix-msg__meta">
                  <span>{m.at}</span>
                  {m.auto && <span>· campaign</span>}
                  {m.intent && <span className="ix-intent">· {m.intent}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="ix-section" style={{ borderTop: '1px solid var(--ln)' }}>
          {blocked ? (
            <div className="ix-row__top ix-muted"><IconBan /> This contact opted out. Sending is blocked and the number is suppressed.</div>
          ) : (
            <div className="stack-2" style={{ display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {suggestions(selected).map((s) => (
                  <button key={s} className="ix-chip ix-chip--ghost" style={{ height: 'auto', padding: '5px 8px', whiteSpace: 'normal', textAlign: 'left' }} onClick={() => setDraft(s)}>
                    {s.length > 64 ? s.slice(0, 62) + '…' : s}
                  </button>
                ))}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); send(draft); }} style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                <label className="sr-only" htmlFor="ix-draft">Reply</label>
                <textarea id="ix-draft" className="ix-textarea" rows={2} placeholder={`Reply to ${selected.seller.split(' ')[0]}…`} value={draft} onChange={(e) => setDraft(e.target.value)} />
                <button type="submit" className="ix-btn ix-btn--primary" disabled={!draft.trim()}><IconSend size={14} /> Queue</button>
              </form>
              <div className="ix-row__top ix-mono ix-faint"><IconClock size={12} /> Sends inside the seller’s 8 AM–9 PM local window</div>
            </div>
          )}
        </div>
      </div>

      <div className="ix-pane ix-inbox__ctx">
        <div className="ix-pane__head"><span className="ix-cap">Property context</span></div>
        <div className="ix-pane__body">
          <div className="ix-section">
            <div className="ix-strong" style={{ fontSize: 14 }}>{selected.address}</div>
            <div className="ix-muted">{selected.city}, {selected.state} · {selected.type}</div>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 8 }}>
              {selected.signals.map((s) => <span key={s} className="ix-chip">{s}</span>)}
            </div>
          </div>
          <div className="ix-section">
            <div className="ix-row__top" style={{ marginBottom: 8 }}>
              <span className="ix-cap">Stage</span>
              <span className="ix-mono" style={{ marginLeft: 'auto' }}>{STAGES[si]!.short} · {STAGES[si]!.label}</span>
            </div>
            <div className="ix-rail10" aria-hidden="true">{STAGES.map((s, i) => <span key={s.code} className={i < si ? 'on' : i === si ? 'cur' : ''} />)}</div>
          </div>
          <div className="ix-section">
            <dl className="ix-kv">
              <dt>Est. value</dt><dd>{fmtUSD(selected.value)}</dd>
              <dt>Equity</dt><dd>{selected.equity}%</dd>
              <dt>Owned</dt><dd>{selected.owned} yrs</dd>
              {selected.asking && <><dt>Asking</dt><dd>{fmtUSD(selected.asking)}</dd></>}
              {selected.sqft > 0 && <><dt>Beds / baths</dt><dd>{selected.beds} / {selected.baths} · {selected.sqft.toLocaleString()} sf</dd></>}
            </dl>
          </div>
          <div className="ix-section">
            <div className="ix-cap" style={{ marginBottom: 6 }}>Next action</div>
            <div>{selected.next}</div>
          </div>
          <div className="ix-section ix-row__top ix-muted" style={{ fontSize: 12 }}>
            <IconShield size={14} /> {blocked ? 'Suppressed — all sends blocked' : 'Contactable · compliance checks pass'}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function InboxDemo() {
  return <WithDemo><Inbox /></WithDemo>;
}
