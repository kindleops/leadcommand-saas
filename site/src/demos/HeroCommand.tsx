import { useEffect, useRef, useState } from 'react';
import './hero.css';

/** Hero storyboard: one seller reply flowing through LeadCommand. SSR renders the final frame. */
type Story = {
  seller: string; initials: string; address: string; city: string; inbound: string; intent: string; extract: string;
  from: string; to: string; toN: number; temp: string; value: string; equity: string; next: string; at: string;
};
const STORIES: Story[] = [
  { seller: 'Marcus Webb', initials: 'MW', address: '1418 Larkspur Ln', city: 'Eastbrook', inbound: 'Tenant moves out next month. I was thinking around 175 but open to talk.',
    intent: 'Gives asking price', extract: 'Asking $175,000', from: 'S2 Interest', to: 'S3 Asking price', toN: 3, temp: 'Hot', value: '$214,000', equity: '72%', next: 'Confirm condition', at: '9:03 AM' },
  { seller: 'Denise Carter', initials: 'DC', address: '702 Wren Hollow Dr', city: 'Millbrook', inbound: 'Roof is older and one unit needs a kitchen. Around 190.',
    intent: 'Condition disclosed', extract: 'Repairs noted · roof, kitchen', from: 'S3 Asking price', to: 'S4 Condition', toN: 4, temp: 'Hot', value: '$241,000', equity: '88%', next: 'Schedule walkthrough', at: '8:41 AM' },
  { seller: 'Gordon Hale', initials: 'GH', address: '918 Pecan Bend', city: 'Millbrook', inbound: 'OK 232 works. Send the paperwork.',
    intent: 'Contract request', extract: 'Accepted $232,000', from: 'S5 Offer', to: 'S6 Contract', toN: 6, temp: 'Hot', value: '$286,000', equity: '61%', next: 'Review agreement', at: '7:58 AM' },
];
const INBOX = ['Priya Nandakumar', 'Alan Pruitt', 'Rosa Delgado'];

export default function HeroCommand() {
  const [n, setN] = useState(0);
  const [step, setStep] = useState(4); // 0 inbound → 1 classified → 2 stage → 3 record → 4 done
  const ref = useRef<HTMLDivElement>(null);
  const s = STORIES[n]!;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; }, { threshold: 0.2 });
    if (ref.current) io.observe(ref.current);
    let k = 4, story = 0;
    const id = window.setInterval(() => {
      if (!visible || document.hidden) return;
      k += 1;
      if (k > 9) { k = 0; story = (story + 1) % STORIES.length; setN(story); }
      setStep(Math.min(k, 4));
    }, 650);
    return () => { window.clearInterval(id); io.disconnect(); };
  }, []);

  const on = (i: number) => (step >= i ? ' is-on' : '');

  return (
    <div className="hc" ref={ref} aria-label="Illustration: a seller reply is classified, the deal advances a stage, and the property record updates" role="img">
      <svg className="hc__wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path className={`hc__wire${on(2)}`} d="M49 30 C 55 30, 55 12, 60 12" />
        <path className={`hc__wire${on(3)}`} d="M49 42 C 55 42, 55 58, 60 58" />
      </svg>

      <div className="hc__card hc__inbox">
        <div className="hc__bar"><span className="hc__cap">Inbox · Priority</span><span className="hc__live"><i /> Live</span></div>
        <div className={`hc__row hc__row--new${on(0)}`} key={`r${n}`}>
          <span className="hc__av">{s.initials}</span>
          <div className="hc__rowt"><b>{s.seller}</b><span>{s.address}</span></div>
          <span className="hc__t">{s.at}</span>
        </div>
        <div className="hc__thread">
          <div className={`hc__bubble${on(0)}`} key={`b${n}`}>{s.inbound}</div>
          <div className={`hc__intent${on(1)}`}>
            <span className="hc__tag">{s.intent}</span><span className="hc__ext">{s.extract}</span>
          </div>
        </div>
        {INBOX.map((x, i) => (
          <div className="hc__row hc__row--dim" key={x}><span className="hc__av">{x.split(' ').map((p) => p[0]).join('')}</span><div className="hc__rowt"><b>{x}</b><span>{['Asked if we’re agents', 'Waiting on spouse', 'Follow up in spring'][i]}</span></div></div>
        ))}
      </div>

      <div className={`hc__card hc__stage${on(2)}`}>
        <div className="hc__bar"><span className="hc__cap">Pipeline</span><span className="hc__mono">{s.address}</span></div>
        <div className="hc__rail">
          {Array.from({ length: 10 }, (_, i) => <span key={i} className={i + 1 < s.toN ? 'on' : i + 1 === s.toN ? (step >= 2 ? 'cur' : 'on') : ''} />)}
        </div>
        <div className="hc__move"><span>{s.from}</span><span className="hc__arrow">→</span><b>{s.to}</b></div>
      </div>

      <div className={`hc__card hc__prop${on(3)}`}>
        <div className="hc__bar"><span className="hc__cap">Property record</span><span className="hc__chip">{s.temp}</span></div>
        <div className="hc__parcel" aria-hidden="true">
          <svg viewBox="0 0 220 90" width="100%" height="100%">
            <path d="M0 64 C 50 56, 80 78, 130 66 S 190 54, 220 60" stroke="#1d2b3b" strokeWidth="9" fill="none" />
            <g stroke="rgb(255 255 255 / 0.1)" fill="none">
              <path d="M8 6h40v30H8zM54 6h36v30H54zM96 6h42v30H96zM144 6h34v30h-34zM184 6h30v30h-30z" />
              <path d="M8 40h52v14H8zM66 40h40v14H66zM150 40h64v12h-64z" />
            </g>
            <path d="M96 6h42v30H96z" fill="rgb(255 91 31 / 0.16)" stroke="#ff5b1f" strokeWidth="1.4" />
            <circle cx="117" cy="21" r="3" fill="#ff5b1f" />
          </svg>
        </div>
        <dl className="hc__kv">
          <div><dt>Est. value</dt><dd>{s.value}</dd></div>
          <div><dt>Equity</dt><dd>{s.equity}</dd></div>
          <div><dt>Next</dt><dd>{s.next}</dd></div>
        </dl>
      </div>
    </div>
  );
}
