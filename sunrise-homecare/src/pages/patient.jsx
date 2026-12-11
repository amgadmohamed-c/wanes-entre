import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../store';
import { Avatar } from '../components/art';
import { Card, HD, PR, Badge, Row, Em, Chips, Journey, Track, CountUp } from '../components/ui';
import {
  SV, EQ, TP, PLAN_FEATURES, PLAN_BG, MSG, MP, CARETAKERS, CARE_REVIEWS,
  WARN_SIGNS, LAB_TECHS, DELIVERY_STAFF, EQUIP_SELLERS,
} from '../data';

/* ---------------- Home ---------------- */
export function PatientHome() {
  const { db, go, openTri, openBook } = useApp();
  const { JI, EV, providers, S } = db;
  const caretaker = CARETAKERS.find((c) => c.id === S.ct) || CARETAKERS[0];
  const booked = JI >= 2;

  const today = [
    ['💗', 'Not feeling well?', 'Start the AI symptom check', '#F3EEFF', () => openTri()],
    ['💊', 'Medicine refill due', 'Confirm before Tuesday', '#FFF4E5', () => go('orders')],
    ['🧪', 'Blood test result ready', 'Care Lab · view report', '#EDF3FF', () => go('rec')],
  ];

  return (
    <section className="pg on" id="home">
      <div className="top rise">
        <div>
          <small>Mona Said · 72 · Family plan</small>
          <h1 className="serif">Good morning, <em>Mona</em></h1>
        </div>
        <div className="sp" />
        <div className="pill pro">Search doctors, medicines, services…</div>
        <button type="button" className="ib" aria-label="Notifications">🔔<i /></button>
        <Avatar o={{ ...MP, id: 'me' }} size={54} />
      </div>

      <div className="hero-pro rise" style={{ '--i': 1 }}>
        <div className="hero-copy">
          <span className="hero-kicker"><i /> 24/7 urgent & care line</span>
          <div className="hotline-row">
            <span className="hotline-number">123</span>
            <a className="hotline-call" href="tel:123">📞 Call now</a>
          </div>
          <h2 className="serif">Serious care, one call away.</h2>
          <p>Call the hotline or let our AI care agent assess the symptoms. A clinician reviews every urgent case before care is arranged.</p>
          <div className="hero-actions">
            <a className="btn b-co" href="tel:123">Call the hotline</a>
            <button className="btn hero-ghost" onClick={() => openTri()}>Start AI symptom check</button>
            <button className="btn hero-ghost" onClick={() => go('care')}>Talk to a doctor</button>
          </div>
        </div>

        <aside className="ai-panel">
          <div className="ai-status"><span className="ai-dot" /> AI care agent · online</div>
          <h3>How the agent works</h3>
          <div className="ai-steps">
            <div className="ai-step"><i>1</i><div><b>Describe the symptoms</b><small>Four short questions, no forms to fill.</small></div></div>
            <div className="ai-step"><i>2</i><div><b>Warning signs are checked</b><small>If something is urgent, we tell you to call 123 immediately.</small></div></div>
            <div className="ai-step"><i>3</i><div><b>The right team is arranged</b><small>A coordinator confirms a doctor, caretaker or self-care plan.</small></div></div>
          </div>
          <button className="btn ai-launch" onClick={() => openTri()}>Describe your symptoms →</button>
          <small className="ai-note">The AI suggests. A clinician decides. You can always call 123.</small>
        </aside>

        <div className="hero-stats">
          <div><b>24/7</b><small>Hotline coverage</small></div>
          <div><b>&lt; 2 min</b><small>Average AI routing</small></div>
          <div><b>180+</b><small>Doctors online</small></div>
        </div>
      </div>

      <div className="g2 rise" style={{ '--i': 2 }}>
        <Card className="f status-card">
          <div className="hd">
            <div>
              <h3 className="serif" style={{ margin: 0 }}>{booked ? 'Your caretaker today' : 'No caretaker booked yet'}</h3>
              <small className="muted">{booked ? `Elderly sitting · ${S.ctFrom} – ${S.ctTo}` : 'Elderly sitting from EGP 120 / hour'}</small>
            </div>
            <div className="sp" />
            <Badge tone="n">{booked ? 'With you' : 'Available'}</Badge>
          </div>
          {booked ? (
            <>
              <div className="caretaker-row">
                <Avatar o={caretaker.o} size={72} />
                <div style={{ flex: 1 }}>
                  <b>{caretaker.n}</b>
                  <small>{caretaker.s} · ★ {caretaker.r}</small>
                </div>
                <b className="mono" style={{ color: 'var(--vi)' }}>{S.ctFrom} – {S.ctTo}</b>
              </div>
              <Track avatar={<Avatar o={caretaker.o} size={54} />} />
              <div className="steps">
                <span className="d">✓ Confirmed</span>
                <span className="d">✓ Assigned</span>
                <span className="d">● With you</span>
                <span>Review</span>
              </div>
            </>
          ) : (
            <>
              <div className="caretaker-row">
                <Avatar o={caretaker.o} size={72} />
                <div style={{ flex: 1 }}>
                  <b>{caretaker.n}</b>
                  <small>Recommended · {caretaker.s} · ★ {caretaker.r}</small>
                </div>
                <b className="mono" style={{ color: 'var(--vi)' }}>EGP {caretaker.rate}/hr</b>
              </div>
              <button className="btn b-vi online-cta" onClick={() => go('visits')}>Book a caretaker →</button>
            </>
          )}
        </Card>

        <Card className="f plan-card">
          <div className="hd"><h3 className="serif" style={{ margin: 0 }}>Family plan</h3><div className="sp" /><Badge tone="n">Active</Badge></div>
          <div className="plan-numbers">
            <div><b>12</b><small>care hours left</small></div>
            <div><b>4</b><small>family members</small></div>
          </div>
          <div className="mer"><b /></div>
          <div className="plan-foot">
            <span>Renews 1 January</span>
            <button type="button" className="link-btn" onClick={() => go('plans')}>Manage plan →</button>
          </div>
        </Card>
      </div>

      <div className="section-head rise" style={{ '--i': 3 }}>
        <div>
          <h2 className="serif">Core services</h2>
          <p>Choose the support you need. Every booking is reviewed by our care team.</p>
        </div>
      </div>

      <div className="core-services rise" style={{ '--i': 3 }}>
        <button type="button" className="core-card core-card-main" onClick={() => go('visits')}>
          <span className="core-badge">Core service</span>
          <div className="core-icon">🤝</div>
          <h3>Elderly care & sitting</h3>
          <p>Book a trained caretaker by the hour. Choose the same caretaker for every visit so care feels familiar.</p>
          <div className="core-meta"><span>From EGP 120 / hour</span><b>Book care →</b></div>
        </button>
        <button type="button" className="core-card" onClick={() => go('care')}>
          <div className="core-icon">🩺</div>
          <h3>Online doctor</h3>
          <p>Secure video or chat consultation with a doctor, usually within minutes.</p>
          <div className="core-meta"><span>180+ doctors online</span><b>Start →</b></div>
        </button>
      </div>

      <div className="service-grid rise" style={{ '--i': 4 }}>
        {SV.filter((s) => s[1] !== 'Caretaker' && s[1] !== 'Online doctor').map((s) => (
          <button key={s[1]} type="button" className="service-card" onClick={() => go(s[4])}>
            <span className="service-icon">{s[0]}</span>
            <b>{s[1]}</b>
            <small>{s[2]}</small>
          </button>
        ))}
      </div>

      <div className="bot rise" style={{ '--i': 5 }}>
        <div>
          <div className="section-head"><div><h3 className="serif">Doctors available online</h3><p>Video or chat · no home visits</p></div></div>
          <div className="docs">
            {providers.filter((p) => p.k === 'Doctor').slice(0, 3).map((p) => (
              <div className="doc" key={p.id}>
                <Avatar o={p} size={96} />
                <b>{p.n}</b>
                <small>{p.s}</small>
                <span className="star">★ {p.r}</span>
                <button className="btn b-vi" onClick={() => openBook(p)}>Online · {p.t[0]} · EGP {p.p}</button>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="section-head"><div><h3 className="serif">Today</h3></div></div>
          <div className="today">
            {today.map((t) => (
              <div className="it" key={t[1]} onClick={t[4]}>
                <div className="ic" style={{ background: t[3] }}>{t[0]}</div>
                <div><b>{t[1]}</b><small>{t[2]}</small></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Card className="rise" style={{ '--i': 6 }}>
        <HD badge={<span className="star">Triage · doctors · caretakers · pharmacy</span>}>Case HC-1042 timeline</HD>
        <div className="tlg" style={{ marginTop: 16 }}>
          {EV.filter((e) => e[4]).slice(0, 6).map((e, i) => (
            <Row key={i} art={<Em e={e[0]} />} title={e[1]} sub={`${e[2]} · ${e[3]}`} />
          ))}
        </div>
      </Card>
    </section>
  );
}

/* ---------------- Triage ---------------- */
export function PatientTriage() {
  const { db, openTri, openSos } = useApp();

  return (
    <section className="pg on" id="tri">
      <div className="top rise">
        <div>
          <small>Care line · open 24 hours</small>
          <h1 className="serif">Tell us what is <em>happening</em></h1>
        </div>
        <div className="sp" />
        <Badge tone="n">● Line open now</Badge>
      </div>

      <div className="triage-hero rise" style={{ '--i': 1 }}>
        <div className="triage-call">
          <span className="hero-kicker"><i /> Urgent? Do not wait</span>
          <div className="hotline-row">
            <span className="hotline-number">123</span>
            <a className="hotline-call" href="tel:123">📞 Call the hotline</a>
          </div>
          <h2 className="serif">A clinician answers, day or night.</h2>
          <p>Call 123 for anything urgent. A care coordinator stays with you until the right team is arranged.</p>
          <div className="hero-actions">
            <a className="btn b-co" href="tel:123">Call 123 now</a>
            <button className="btn hero-ghost" onClick={openSos}>Emergency guidance</button>
          </div>
        </div>

        <div className="triage-agent">
          <div className="ai-status"><span className="ai-dot" /> AI care agent · ready</div>
          <h3 className="serif">Prefer to type?</h3>
          <p>The agent asks four short questions, checks for warning signs and passes urgent cases straight to a clinician.</p>
          <button className="btn b-vi" onClick={() => openTri()}>Start the symptom check →</button>
          <small className="ai-note">About 2 minutes. No forms, no waiting room.</small>
        </div>
      </div>

      <div className="section-head rise" style={{ '--i': 2 }}>
        <div>
          <h2 className="serif">How your call is handled</h2>
          <p>One clear path from first contact to the right care.</p>
        </div>
      </div>

      <div className="steps-pro rise" style={{ '--i': 3 }}>
        {[
          ['01', 'We listen', 'Describe the symptoms in your own words. No medical terms needed.'],
          ['02', 'We check for danger', 'Warning signs are checked first. If something is urgent, we tell you immediately.'],
          ['03', 'A clinician decides', 'A doctor or senior nurse reviews the case and agrees the next step with you.'],
          ['04', 'Care is arranged', 'A doctor online, a caretaker at home, medicine, or a plan to rest and watch.'],
        ].map(([n, t, d]) => (
          <div className="step-pro" key={n}>
            <span>{n}</span>
            <b>{t}</b>
            <small>{d}</small>
          </div>
        ))}
      </div>

      <Card className="warn-card rise" style={{ '--i': 4 }}>
        <HD badge={<Badge tone="h">Call 123 immediately</Badge>}>Warning signs that should not wait</HD>
        <div className="warn-grid">
          {WARN_SIGNS.map((w) => <span key={w} className="warn-item">● {w}</span>)}
        </div>
        <p className="warn-note">If you notice any of these, call the hotline now and stay with the person. Do not wait for an online answer.</p>
      </Card>

      <Card className="rise" style={{ '--i': 5 }}>
        <HD badge={<span className="star">Case HC-1042 · updated live</span>}>Your care right now</HD>
        <Journey index={db.JI} />
      </Card>
    </section>
  );
}

/* ---------------- Care ---------------- */
export function PatientCare() {
  const { db, go, openBook, bookClinic } = useApp();
  const [msgs, setMsgs] = useState([]);
  const [typing, setTyping] = useState(false);
  const [showRx, setShowRx] = useState(false);
  const [input, setInput] = useState('');
  const [day, setDay] = useState('Sat');
  const [slot, setSlot] = useState('6:30 pm');
  const chatRef = useRef(null);

  useEffect(() => {
    let i = 0;
    let t;
    const tick = () => {
      if (i < MSG.length) {
        const [who, text] = MSG[i++];
        setMsgs((a) => [...a, { who, text }]);
        setTyping(i < MSG.length);
        t = setTimeout(tick, 900);
      } else {
        setTyping(false);
        setShowRx(true);
      }
    };
    t = setTimeout(tick, 350);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = 99999;
  }, [msgs, typing]);

  const send = () => {
    const v = input.trim();
    if (!v) return;
    setInput('');
    setMsgs((a) => [...a, { who: 'p', text: v }]);
    setTyping(true);
    setTimeout(() => {
      setMsgs((a) => [...a, { who: 'd', text: 'Noted. I added it to your case.' }]);
      setTyping(false);
    }, 1300);
  };

  const doctors = db.providers.filter((p) => p.k === 'Doctor');

  return (
    <section className="pg on" id="care">
      <div className="top rise">
        <div>
          <small>Online consultations · video or chat</small>
          <h1 className="serif">A doctor, <em>without the trip</em></h1>
        </div>
        <div className="sp" />
        <Badge tone="n">180+ doctors online</Badge>
      </div>

      <div className="g2 rise" style={{ '--i': 1 }}>
        <Card className="f chat-card">
          <div className="hd">
            <Avatar o={db.providers[0]} size={64} />
            <div>
              <b style={{ fontSize: 20 }}>Dr. Nour Adel</b>
              <small className="muted">Internal medicine · online now</small>
            </div>
            <div className="sp" />
            <Badge tone="n">● In consultation</Badge>
          </div>
          <div className="chat" ref={chatRef}>
            {msgs.map((m, i) => <div key={i} className={`m ${m.who}`}>{m.text}</div>)}
            {typing && <div className="m d"><span className="ty"><i /><i /><i /></span></div>}
          </div>
          {showRx && (
            <div className="rx">
              <div style={{ flex: 1, minWidth: 180 }}>
                <b>Summary · prescription · tests · remarks</b><br />
                {db.RS.map((r) => r[0]).join(', ')} · {db.TESTS.join(', ')}
              </div>
              <button className="ob" style={{ background: '#fff' }} onClick={() => go('orders')}>💊 To pharmacy</button>
              <button className="ob" style={{ background: '#fff' }} onClick={() => go('orders')}>🧪 Book test</button>
            </div>
          )}
          <div className="chat-input">
            <input
              className="in"
              value={input}
              placeholder="Type a message to your doctor…"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
            />
            <button className="btn b-vi" onClick={send}>Send</button>
          </div>
        </Card>

        <Card className="f online-book">
          <HD badge={<PR tone="c">ONLINE ONLY</PR>}>Book a consultation</HD>
          <Row
            art={<Avatar o={db.providers[1]} size={64} />}
            title="Dr. Omar Samy"
            sub="Family medicine · video or chat · 20 minutes"
          />
          <div className="field-block">
            <b>Choose a day</b>
            <Chips options={['Sat', 'Sun', 'Mon', 'Tue']} value={day} onPick={setDay} />
          </div>
          <div className="field-block">
            <b>Choose a time</b>
            <Chips options={['6:30 pm', '7:15 pm', '8:00 pm']} value={slot} onPick={setSlot} />
          </div>
          <div className="online-note">
            <b>No home visits.</b> All doctor consultations are online. A caretaker can be sent home when hands-on help is needed.
          </div>
          <button className="btn b-vi online-cta" onClick={() => bookClinic('Online', day, slot)}>
            Confirm online consultation · EGP 200
          </button>
        </Card>
      </div>

      <div className="section-head rise" style={{ '--i': 2 }}>
        <div>
          <h2 className="serif">Doctors available online</h2>
          <p>Every doctor is licensed and verified by Sunrise Clinic.</p>
        </div>
      </div>

      <div className="grid3 rise" style={{ '--i': 3 }}>
        {doctors.map((p) => (
          <div className="doc" key={p.id}>
            <Avatar o={p} size={104} />
            <b>{p.n}</b>
            <small>{p.s}</small>
            <span className="star">★ {p.r}</span>
            <span className="doc-mode">📹 Video or 💬 chat</span>
            <button className="btn b-vi" onClick={() => openBook(p)}>Book {p.t[0]} · EGP {p.p}</button>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Visits ---------------- */
const HOURS = ['8 am', '9 am', '10 am', '11 am', '12 pm', '1 pm', '2 pm', '3 pm', '4 pm', '5 pm', '6 pm', '7 pm', '8 pm'];
const toHour = (v) => {
  const [h, ap] = String(v).split(' ');
  let n = parseInt(h, 10);
  if (ap === 'pm' && n !== 12) n += 12;
  if (ap === 'am' && n === 12) n = 0;
  return n;
};

export function PatientVisits() {
  const { db, setForm, bookCaretaker, toast } = useApp();
  const S = db.S;
  const [day, setDay] = useState('Sat');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const selected = CARETAKERS.find((c) => c.id === S.ct) || CARETAKERS[0];
  const hours = Math.max(1, toHour(S.ctTo) - toHour(S.ctFrom));
  const total = hours * selected.rate;

  const submitReview = () => {
    if (!comment.trim()) {
      toast('Write a short comment first');
      return;
    }
    setComment('');
    toast('Thank you · your review was sent to the care team');
  };

  return (
    <section className="pg on" id="visits">
      <div className="top rise">
        <div>
          <small>Home care · core service</small>
          <h1 className="serif">Elderly care & <em>sitting</em></h1>
        </div>
        <div className="sp" />
        <Badge tone="n">From EGP 120 / hour</Badge>
      </div>

      <div className="care-hero rise" style={{ '--i': 1 }}>
        <div className="care-hero-copy">
          <span className="hero-kicker"><i /> Core service · trained caretakers</span>
          <h2 className="serif">A trained caretaker, by the hour.</h2>
          <p>
            Caretakers help with daily life at home: sitting, companionship, medication reminders and mobility.
            Every caretaker is background-checked and trained, and several are also qualified nurses.
          </p>
          <div className="care-hero-stats">
            <div><b>By the hour</b><small>You choose the start and end time</small></div>
            <div><b>Same person</b><small>Continuity of care when you want it</small></div>
            <div><b>Verified</b><small>ID checked and supervised</small></div>
          </div>
        </div>
        <div className="care-hero-side">
          <Avatar o={selected.o} size={104} />
          <b>{selected.n}</b>
          <small>{selected.s}</small>
          <span className="care-rate">EGP {selected.rate} / hour</span>
        </div>
      </div>

      <div className="g2 rise" style={{ '--i': 2 }}>
        <Card className="f booking-card">
          <HD badge={<Badge tone="n">Step 1</Badge>}>Choose your caretaker</HD>
          <div className="caretaker-grid">
            {CARETAKERS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`caretaker-card ${S.ct === c.id ? 'on' : ''}`}
                onClick={() => setForm({ ct: c.id })}
              >
                <Avatar o={c.o} size={64} />
                <div className="caretaker-info">
                  <b>{c.n}</b>
                  <small>{c.s}</small>
                  <span>{c.exp} years · ★ {c.r}</span>
                </div>
                <span className="caretaker-rate">EGP {c.rate}/hr</span>
              </button>
            ))}
          </div>
          <small className="muted">Not sure who to choose? The care team matches you with the right caretaker.</small>
        </Card>

        <Card className="f booking-card">
          <HD badge={<Badge tone="n">Step 2</Badge>}>Pick the hours</HD>
          <div className="field-block">
            <b>Day</b>
            <Chips options={['Sat', 'Sun', 'Mon', 'Tue', 'Wed']} value={day} onPick={setDay} />
          </div>
          <div className="time-range">
            <label>
              <span>From</span>
              <select value={S.ctFrom} onChange={(e) => setForm({ ctFrom: e.target.value })}>
                {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </label>
            <span className="range-sep">to</span>
            <label>
              <span>Until</span>
              <select value={S.ctTo} onChange={(e) => setForm({ ctTo: e.target.value })}>
                {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </label>
          </div>
          <div className="booking-summary">
            <div>
              <span>{selected.n}</span>
              <small>{day} · {S.ctFrom} – {S.ctTo}</small>
            </div>
            <div>
              <b>{hours} hour{hours > 1 ? 's' : ''}</b>
              <small>EGP {total}</small>
            </div>
          </div>
          <button
            className="btn b-vi online-cta"
            onClick={() => bookCaretaker(selected, S.ctFrom, S.ctTo, hours, S.ctSame)}
          >
            Book {hours} hour{hours > 1 ? 's' : ''} · EGP {total}
          </button>
          <small className="muted">No payment now. The care team confirms before the visit.</small>
        </Card>
      </div>

      <Card className="continuity-card rise" style={{ '--i': 3 }}>
        <div className="continuity-copy">
          <Badge tone="n">Consistency of care</Badge>
          <h3 className="serif">One familiar face, every visit</h3>
          <p>
            Some families prefer the same caretaker each time, so the routine, the home and the person are already known.
            Turn this on and we keep the same caretaker for every visit whenever she is available.
          </p>
          <label className="switch-row">
            <input
              type="checkbox"
              checked={!!S.ctSame}
              onChange={(e) => setForm({ ctSame: e.target.checked })}
            />
            <div>
              <b>Keep the same caretaker for every visit</b>
              <small>{S.ctSame ? `On · ${selected.n} will be requested for all visits` : 'Off · the first available caretaker is assigned'}</small>
            </div>
          </label>
        </div>
        <div className="continuity-points">
          <div><i>✓</i><div><b>Familiar routine</b><small>No repeating the same instructions.</small></div></div>
          <div><i>✓</i><div><b>Continuity of notes</b><small>One caretaker follows the whole plan.</small></div></div>
          <div><i>✓</i><div><b>Better for memory care</b><small>Especially helpful for dementia and confusion.</small></div></div>
        </div>
      </Card>

      <Card className="f rise current-care" style={{ '--i': 4 }}>
        <HD badge={<Badge tone="n">● Live</Badge>}>Today&apos;s care</HD>
        <div className="caretaker-row">
          <Avatar o={selected.o} size={80} />
          <div style={{ flex: 1 }}>
            <b>{selected.n}</b>
            <small>{selected.s} · {S.ctFrom} – {S.ctTo}</small>
          </div>
          <b className="mono" style={{ color: 'var(--vi)' }}>{hours} hrs booked</b>
        </div>
        <Track avatar={<Avatar o={selected.o} size={54} />} />
        <div className="steps">
          <span className="d">✓ Confirmed</span>
          <span className="d">✓ Assigned</span>
          <span className="d">● With you</span>
          <span>Visit ends</span>
        </div>
      </Card>

      <div className="g2 rise" style={{ '--i': 5 }}>
        <Card className="f reviews-card">
          <HD badge={<span className="star">★ 4.9 average</span>}>Reviews from the latest care visit</HD>
          <div className="review-meta">Amina Fathy · 4 hours · 2 days ago</div>
          <div className="review-list">
            {CARE_REVIEWS.map((r) => (
              <div className="review" key={r.n}>
                <div className="review-head">
                  <b>{r.n}</b>
                  <small>{r.rel} · {r.d}</small>
                  <span className="review-stars">{'★'.repeat(r.r)}{'☆'.repeat(5 - r.r)}</span>
                </div>
                <p>{r.t}</p>
              </div>
            ))}
          </div>
          <div className="review-form">
            <div className="review-stars rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" aria-label={`${n} stars`} onClick={() => setRating(n)}>
                  {n <= rating ? '★' : '☆'}
                </button>
              ))}
            </div>
            <input
              className="in"
              value={comment}
              placeholder="Add a comment about your latest care visit…"
              onChange={(e) => setComment(e.target.value)}
            />
            <button className="btn b-vi" onClick={submitReview}>Post review</button>
          </div>
        </Card>

        <Card className="f">
          <HD badge={<span className="star">Updated after each visit</span>}>Care notes</HD>
          <div className="today" style={{ height: 'auto', gap: 12 }}>
            {db.NT.slice(0, 3).map((n, i) => (
              <div className="it" key={i} style={{ cursor: 'default' }}>
                <div className="ic" style={{ background: n[2] }}>{n[3]}</div>
                <div><b>{n[1]}</b><small>{n[0]} · by {selected.n}</small></div>
              </div>
            ))}
          </div>
          <div className="care-note-foot">
            <b>Handover to the family</b>
            <small>Every visit ends with a short note and a message to the family contact.</small>
          </div>
        </Card>
      </div>
    </section>
  );
}

/* ---------------- Orders ---------------- */
const ORDER_SERVICES = [
  { id: 'medicine', icon: '💊', label: 'Medicine', desc: 'Prescription delivery and refills' },
  { id: 'labs', icon: '🧪', label: 'Lab tests', desc: 'Home sample collection' },
  { id: 'equipment', icon: '🦽', label: 'Equipment', desc: 'Buy or rent mobility aids' },
  { id: 'radiology', icon: '🩻', label: 'Radiology', desc: 'Portable X-ray, ultrasound, ECG' },
];

export function PatientOrders() {
  const { db, setForm, orderMedicine, bookLab, orderEquipment, askRadiology, bookRadiology, toast } = useApp();
  const S = db.S;
  const [service, setService] = useState('medicine');
  const hasD = db.RS.some((r) => r[0] === 'Vitamin D3');
  const tot = db.RS.filter((r) => r[0] !== 'Vitamin D3').reduce((a, r) => a + r[1], 0)
    + (S.sub === 'ok' ? 55 : 0) + db.PRC['Delivery fee'];
  const labTotal = db.TESTS.reduce((a, t) => a + (TP[t] || 0), 0);
  const eqs = EQ.filter((e) => (S.cond === 'All' || e[2] === S.cond) && (S.mode === 'All' || e[3] === S.mode));

  return (
    <section className="pg on" id="orders">
      <div className="top rise">
        <div>
          <small>Medicine · labs · equipment · radiology</small>
          <h1 className="serif">Order what you need, <em>delivered</em></h1>
        </div>
        <div className="sp" />
        <Badge tone="n">Case HC-1042</Badge>
      </div>

      <div className="section-head rise" style={{ '--i': 1 }}>
        <div>
          <h2 className="serif">Choose a service</h2>
          <p>Pick one service first. Its details and the care team handling it will appear below.</p>
        </div>
      </div>

      <div className="order-picker rise" style={{ '--i': 2 }}>
        {ORDER_SERVICES.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={service === s.id}
            className={`order-pick ${service === s.id ? 'on' : ''}`}
            onClick={() => setService(s.id)}
          >
            <span className="order-pick-icon">{s.icon}</span>
            <b>{s.label}</b>
            <small>{s.desc}</small>
            <span className="order-pick-cta">{service === s.id ? 'Selected' : 'Open'}</span>
          </button>
        ))}
      </div>

      {service === 'medicine' && (
        <Card className="f order-card rise" style={{ '--i': 3 }}>
          <HD badge={<Badge tone="n">From Dr. Nour&apos;s prescription</Badge>}>Medicine delivery</HD>
          <div className="order-columns">
            <div className="order-main">
              <div className="rx-list">
                {db.RS.map((r) => (
                  <div className="rx-line" key={r[0]}>
                    <span>💊 {r[0]}</span>
                    <b>EGP {r[1]}</b>
                  </div>
                ))}
              </div>
              {hasD && (
                <div className="qr" style={{ background: 'var(--bg)' }}>
                  <div style={{ flex: 1 }}>
                    <b>Vitamin D3 is out of stock</b>
                    <small>Substitute: Generic D3 · EGP 55 · needs your approval</small>
                  </div>
                  {S.sub ? (
                    <Badge tone="n">{S.sub === 'ok' ? 'APPROVED' : 'DECLINED'}</Badge>
                  ) : (
                    <>
                      <button className="ob" style={{ background: 'var(--mi)' }} onClick={() => setForm({ sub: 'ok' })}>Approve</button>
                      <button className="ob" style={{ background: '#FFD9E0' }} onClick={() => setForm({ sub: 'no' })}>Decline</button>
                    </>
                  )}
                </div>
              )}
              {S.medOrdered ? (
                <>
                  <Track avatar={<span style={{ fontSize: 30 }}>🛵</span>} />
                  <small className="muted">Medical courier on the way · about 35 minutes</small>
                </>
              ) : (
                <button className="btn b-co online-cta" onClick={orderMedicine}>
                  Order delivery · EGP {tot}
                </button>
              )}
            </div>
            <aside className="order-side">
              <b>Your medical delivery</b>
              <div className="staff-list">
                {DELIVERY_STAFF.slice(0, 2).map((d) => (
                  <div className="staff-row" key={d.n}>
                    <Avatar o={d.o} size={46} />
                    <div>
                      <b>{d.n}</b>
                      <small>{d.zone} · {d.order}</small>
                    </div>
                    <Badge tone="n">{d.st}</Badge>
                  </div>
                ))}
              </div>
              <small className="muted">Medicine is carried by a trained medical courier, not a general delivery rider.</small>
            </aside>
          </div>
        </Card>
      )}

      {service === 'labs' && (
        <Card className="f order-card rise" style={{ '--i': 3 }}>
          <HD badge={<Badge tone="n">Ordered by Dr. Nour</Badge>}>Home lab tests</HD>
          <div className="order-columns">
            <div className="order-main">
              <div className="rx-list">
                {db.TESTS.map((t) => (
                  <div className="rx-line" key={t}>
                    <span>🧪 {t}</span>
                    <b>EGP {TP[t] || 0}</b>
                  </div>
                ))}
                <div className="rx-line total"><span>Total</span><b>EGP {labTotal}</b></div>
              </div>
              <div className="field-block">
                <b>Preferred time</b>
                <Chips options={['Tomorrow 8 am', 'Tomorrow 10 am', 'Friday 9 am']} value={S.ls} onPick={(v) => setForm({ ls: v })} />
              </div>
              {S.labBooked ? (
                <>
                  <div className="jr" style={{ padding: 0 }}>
                    {['Booked', 'Sample taken', 'Results'].map((t, i) => (
                      <div key={t} className={`js ${i < 2 ? 'd' : 'n'}`}><i>{i < 2 ? '✓' : '📊'}</i>{t}</div>
                    ))}
                  </div>
                  <Row title="Results sent to patient and Dr. Nour ✓" sub="Care Lab · case HC-1042" />
                </>
              ) : (
                <button className="btn b-vi online-cta" onClick={bookLab}>Book a home sample</button>
              )}
            </div>
            <aside className="order-side">
              <b>Your lab technician</b>
              <div className="staff-list">
                {LAB_TECHS.slice(0, 2).map((t) => (
                  <div className="staff-row" key={t.n}>
                    <Avatar o={t.o} size={46} />
                    <div>
                      <b>{t.n}</b>
                      <small>{t.service} · {t.area}</small>
                    </div>
                    <Badge tone="n">{t.st}</Badge>
                  </div>
                ))}
              </div>
              <small className="muted">The technician comes to the address on your case. You will see the destination and arrival time before the visit.</small>
            </aside>
          </div>
        </Card>
      )}

      {service === 'equipment' && (
        <Card className="f order-card rise" style={{ '--i': 3 }}>
          <HD badge={<Badge tone="n">Vetted external sellers</Badge>}>Equipment rental & purchase</HD>
          <div className="order-columns">
            <div className="order-main">
              <div className="chips">
                <Chips options={['All', 'New', 'Used']} value={S.cond} onPick={(v) => setForm({ cond: v })} />
                <Chips options={['All', 'Rent', 'Buy']} value={S.mode} onPick={(v) => setForm({ mode: v })} />
              </div>
              <div className="eq">
                {eqs.length ? eqs.map((e) => (
                  <div className="ei" key={e[1]} onClick={() => orderEquipment(e[1], e[4])}>
                    <span>{e[0]}</span>
                    <b>{e[1]}</b>
                    <small>{e[2]} · {e[3]}</small>
                    <b style={{ color: 'var(--vi)' }}>{e[4]}</b>
                  </div>
                )) : <small className="muted">No matches. Try another filter.</small>}
              </div>
            </div>
            <aside className="order-side">
              <b>Medical equipment sellers</b>
              <div className="seller-list">
                {EQUIP_SELLERS.map((s) => (
                  <div className="seller-row" key={s.n}>
                    <span className="seller-icon">{s.icon}</span>
                    <div>
                      <b>{s.n}</b>
                      <small>{s.area} · {s.items}</small>
                    </div>
                    <div className="seller-meta">
                      <span className="star">★ {s.rating}</span>
                      <small>{s.verified ? 'Verified seller' : 'Under review'}</small>
                    </div>
                  </div>
                ))}
              </div>
              <small className="muted">External sellers are reviewed by Sunrise Clinic before they can appear here.</small>
            </aside>
          </div>
        </Card>
      )}

      {service === 'radiology' && (
        <Card className="f order-card rise" style={{ '--i': 3 }}>
          <HD badge={<Badge tone="n">Doctor request required</Badge>}>Home radiology</HD>
          <div className="order-columns">
            <div className="order-main">
              <div className="field-block">
                <b>Choose the scan</b>
                <Chips options={['X-ray', 'Ultrasound', 'ECG']} value={S.rad} onPick={(v) => setForm({ rad: v })} />
              </div>
              <div className="qr" style={{ background: 'var(--bg)' }}>
                <div style={{ flex: 1 }}>
                  <b>Doctor request {S.rq ? 'received ✓' : 'required'}</b>
                  <small>Portable equipment and trained staff come to your home.</small>
                </div>
                {!S.rq && <button className="ob" style={{ background: 'var(--lil)' }} onClick={askRadiology}>Ask Dr. Nour</button>}
              </div>
              <Row
                art={<Em e="📄" size={46} />}
                title="Last report · Chest X-ray"
                sub="Viewed by Dr. Salma · normal"
              />
              <button
                className="btn b-vi online-cta"
                style={{ opacity: S.rq ? 1 : 0.55 }}
                onClick={() => bookRadiology(S.rad)}
              >
                Book home {S.rad}
              </button>
            </div>
            <aside className="order-side">
              <b>What to expect</b>
              <div className="expect-list">
                <div><i>1</i><div><b>Request confirmed</b><small>A doctor approves the scan first.</small></div></div>
                <div><i>2</i><div><b>Technician scheduled</b><small>We confirm a two-hour arrival window.</small></div></div>
                <div><i>3</i><div><b>Report in your records</b><small>Usually within 24 hours.</small></div></div>
              </div>
              <small className="muted">Home radiology is carried out by a licensed technician with portable equipment.</small>
            </aside>
          </div>
        </Card>
      )}

      <button type="button" className="link-btn back-link" onClick={() => toast('A care coordinator will call you shortly')}>
        Need help choosing? Ask the care team →
      </button>
    </section>
  );
}

/* ---------------- Records ---------------- */
export function PatientRecords() {
  const { db, uploadInsurance, go, toast } = useApp();
  const [uploading, setUploading] = useState(false);
  const v = db.vitals;

  const doUpload = () => {
    if (db.uploaded || uploading) return;
    setUploading(true);
    setTimeout(() => {
      setUploading(false);
      uploadInsurance();
    }, 1300);
  };

  return (
    <section className="pg on" id="rec">
      <div className="top rise"><div><small>Mona, 72 · live vitals</small><h1 className="serif">Your <em>records</em></h1></div></div>

      <div className="vit rise" style={{ '--i': 1 }}>
        <Card>
          <span className="mono" style={{ color: 'var(--mut)', fontSize: 13 }}>HEART RATE</span>
          <div className="big serif"><span className="heart" style={{ display: 'inline-block', color: 'var(--co)' }}>♥</span> <CountUp to={v.hr} /><small> bpm</small></div>
          <svg className="ecg" viewBox="0 0 300 70">
            <path d="M0 40 H60 L70 40 L78 10 L88 62 L96 40 H150 L160 40 L168 14 L178 58 L186 40 H300" fill="none" stroke="#00A88F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Card>
        <Card style={{ background: 'var(--bl)' }}>
          <span className="mono" style={{ color: 'var(--mut)', fontSize: 13 }}>TEMPERATURE</span>
          <div className="big serif"><CountUp to={v.temp} decimals={1} /><small> °C</small></div>
          <div className="mer" style={{ marginTop: 14 }}><b /></div>
          <small style={{ color: 'var(--mut)' }}>A little high. A caretaker will check the wound.</small>
        </Card>
        <Card style={{ background: 'var(--mi)' }}>
          <span className="mono" style={{ color: 'var(--mut)', fontSize: 13 }}>BLOOD SUGAR</span>
          <div className="big serif"><CountUp to={v.sugar} /><small> mg/dL</small></div>
          <small style={{ color: '#007F6C', fontWeight: 700 }}>● In range after breakfast</small>
        </Card>
      </div>

      <div className="bot rise" style={{ '--i': 2 }}>
        <div className="today">
          {[
            ['💊', 'Prescription', 'Dr. Nour · today · 2 items', '#FFF1CC'],
            ['🧪', 'Blood test result', 'Ready to view · Care Lab', '#E4DBFF'],
            ['📄', 'Insurance and paperwork', 'Upload or download signed remarks', '#D8F5EF'],
            ['🫁', 'Home radiology', 'A doctor request is required', '#FFD9E0'],
          ].map((t) => (
            <div className="it" key={t[1]}>
              <div className="ic" style={{ background: t[3] }}>{t[0]}</div>
              <div><b>{t[1]}</b><small>{t[2]}</small></div>
            </div>
          ))}
        </div>
        <Card style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 8 }}>
          <Avatar o={db.providers[0]} size={120} />
          <b style={{ fontSize: 18 }}>Dr. Nour reviewed today</b>
          <span style={{ color: 'var(--mut)', fontSize: 14 }}>Everything you order joins case HC-1042.</span>
          <button className="btn b-vi" onClick={() => go('care')}>Message doctor</button>
        </Card>
      </div>

      <div className="g2 rise" style={{ '--i': 3 }}>
        <Card className="f">
          <HD badge={<PR tone="s">SUPPORTING</PR>}>Insurance & paperwork</HD>
          <div className="drop" onClick={doUpload}>
            {db.uploaded ? (
              <>
                <div className="stamp" style={{ fontSize: 28 }}>Uploaded</div>
                <small style={{ color: 'var(--mut)' }}>A doctor will sign it. No queue.</small>
              </>
            ) : uploading ? (
              <>
                <div style={{ fontSize: 42 }}>📎</div>
                <b>Uploading claim-form.pdf</b>
                <div className="mer" style={{ width: '80%' }}><b /></div>
              </>
            ) : (
              <>
                <div style={{ fontSize: 42 }} className="fl">📄</div>
                <b>Drop insurance papers here</b>
                <small style={{ color: 'var(--mut)' }}>Photo or PDF · tap to upload</small>
              </>
            )}
          </div>
        </Card>
        <Card className="f" style={{ background: 'var(--lil)' }}>
          <HD>Signed remarks</HD>
          <div className="today" style={{ height: 'auto', flex: 1 }}>
            {db.REM.slice(0, 4).map((t, i) => (
              <div className="it" key={i}>
                <div className="ic" style={{ background: t[3] }}>{t[0]}</div>
                <div><b>{t[1]}</b><small>{t[2]}</small></div>
                <div className="sp" />
                <button className="ob" style={{ background: 'var(--lil)', color: 'var(--vi)' }} onClick={() => toast('Downloading…')}>⬇</button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}

/* ---------------- Plans ---------------- */
export function PatientPlans() {
  const { db, setForm, toast } = useApp();
  const plan = db.S.plan;
  const price = db.PLP[plan] || db.PLP.Family;
  const avatars = [
    { ...MP, id: 'f0' },
    { ...db.providers[0], id: 'f1', bg: '#FFD9C7', skin: '#C98F6B', hair: '#241B1B', style: 'short', scrub: '#6C4CF1' },
    { ...db.providers[2], id: 'f2', bg: '#FFE9A8', skin: '#E3A97F', hair: '#FF6A3D', style: 'hijab', scrub: '#00A88F' },
    { ...db.providers[3], id: 'f3', bg: '#D8F5EF', skin: '#F0C4A0', hair: '#6B3A1E', style: 'bun', scrub: '#FF6A3D' },
  ];

  return (
    <section className="pg on" id="plans">
      <div className="top rise">
        <div><small>Subscriptions & bundles · one family bill</small><h1 className="serif">One plan, <em>whole family</em></h1></div>
        <div className="sp" />
        <PR tone="l">LATER</PR>
      </div>

      <div className="g3 rise" style={{ '--i': 1 }}>
        {Object.keys(db.PLP).map((k) => (
          <div
            key={k}
            className={`pl ${k === 'Family' ? 'v' : ''} ${plan === k ? 'on' : ''}`}
            style={PLAN_BG[k] ? { background: PLAN_BG[k] } : undefined}
            onClick={() => setForm({ plan: k })}
          >
            <b style={{ fontSize: 18 }}>{k}{k === 'Family' ? ' ⭐' : ''}</b>
            <div className="pc">EGP {db.PLP[k].toLocaleString()}<small style={{ font: '600 14px Figtree' }}> /mo</small></div>
            <ul style={{ padding: 0, display: 'grid', gap: 6 }}>
              {PLAN_FEATURES[k].map((x) => <li key={x}>{x}</li>)}
            </ul>
            {plan === k && <span className="stamp" style={{ fontSize: 18, alignSelf: 'flex-start', borderWidth: 3, padding: '0 10px' }}>Your plan</span>}
          </div>
        ))}
      </div>

      <div className="g2 rise" style={{ '--i': 2 }}>
        <Card className="f">
          <HD>Family bill · December</HD>
          <div style={{ display: 'flex', gap: 0 }}>
            {avatars.map((a) => (
              <span key={a.id} style={{ marginRight: -10 }}><Avatar o={a} size={54} /></span>
            ))}
          </div>
          <div className="ln"><span>{plan} plan</span><span>EGP {price}</span></div>
          <div className="ln"><span>Extra lab test</span><span>EGP 90</span></div>
          <div className="ln"><span>Equipment rental</span><span>EGP 150</span></div>
          <div className="ln" style={{ border: 0, fontSize: 20 }}><b>One bill</b><b style={{ color: 'var(--vi)' }}>EGP {price + 240}</b></div>
          <button className="btn b-co" style={{ justifyContent: 'center' }} onClick={() => toast('Paid · receipt in records')}>Pay family bill</button>
        </Card>

        <Card className="f" style={{ background: 'var(--mi)' }}>
          <HD>Included this month</HD>
          <div className="mer"><b /></div>
          <small style={{ color: 'var(--mut)' }}>12 care hours left · renews 1 January</small>
          <div className="today" style={{ height: 'auto', flex: 1 }}>
            {[
              ['🤝', 'Caretaker hours', '12 hours left this month', '#E4DBFF'],
              ['🩺', 'Doctor chats', 'Unlimited', '#D8F5EF'],
              ['🧪', 'Home labs', '1 used', '#FFE3D6'],
            ].map((t) => (
              <div className="it" key={t[1]} style={{ cursor: 'default' }}>
                <div className="ic" style={{ background: t[3] }}>{t[0]}</div>
                <div><b>{t[1]}</b><small>{t[2]}</small></div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}
