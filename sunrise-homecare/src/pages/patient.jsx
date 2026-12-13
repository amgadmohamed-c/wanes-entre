import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../store';
import { Avatar, EquipmentArt, Icon, ServiceIcon } from '../components/art';
import {
  Card, HD, PR, Badge, Row, Em, Chips, Journey, Track, CountUp, Top, Note, Progress, Section, Meta,
} from '../components/ui';
import {
  PROVIDER_META, SERVICE_CATALOG, CARETAKERS, CARE_REVIEWS, WARN_SIGNS,
  LAB_TECHS, DELIVERY_STAFF, EQUIP_SELLERS, EQUIPMENT, MP, MSG, TP, PLAN_FEATURES, PLAN_BG, SN,
} from '../data';

/* ---------------- Home ---------------- */
export function PatientHome() {
  const { db, go, openTri, openBook } = useApp();
  const { JI, EV, providers, S } = db;
  const caretaker = CARETAKERS.find((c) => c.id === S.ct) || CARETAKERS[0];
  const booked = JI >= 2;

  const today = [
    { icon: 'heart', title: 'Not feeling well?', sub: 'Start the AI symptom check', bg: 'var(--lil)', run: () => openTri() },
    { icon: 'pill', title: 'Medicine refill due', sub: 'Confirm before Tuesday', bg: 'var(--go-soft)', run: () => go('orders') },
    { icon: 'flask', title: 'Blood test result ready', sub: 'Care Lab · view report', bg: 'var(--b1)', run: () => go('rec') },
  ];

  return (
    <section className="pg" id="home">
      <Top
        small="Ashraqat · 72 · Family plan"
        title="Good morning,"
        em="Ashraqat"
        right={(
          <div className="top-person">
            <Badge tone="n"><span className="live-dot" /> Care line open</Badge>
            <Avatar o={{ ...MP, id: 'me' }} size={50} />
          </div>
        )}
      />

      <div className="home-hero rise" style={{ '--i': 1 }}>
        <div className="home-hero-copy">
          <span className="hero-kicker"><i /> 24/7 urgent &amp; care line</span>
          <div className="hotline-row">
            <span className="hotline-number">123</span>
            <a className="hotline-call" href="tel:123"><Icon name="phone" size={17} /> Call now</a>
          </div>
          <h2 className="serif">Serious care, one call away.</h2>
          <p>
            Call the hotline or let our AI care agent assess the symptoms. A clinician reviews
            every urgent case before care is arranged.
          </p>
          <div className="hero-actions">
            <a className="btn b-co" href="tel:123"><Icon name="phone" size={17} /> Call the hotline</a>
            <button type="button" className="btn hero-ghost" onClick={() => openTri()}>Start symptom check</button>
            <button type="button" className="btn hero-ghost" onClick={() => go('care')}>Talk to a doctor</button>
          </div>
        </div>

        <aside className="ai-panel">
          <div className="ai-status"><span className="ai-dot" /> AI care agent · online</div>
          <h3 className="serif">How the agent works</h3>
          <div className="ai-steps">
            {[
              ['Describe the symptoms', 'Four short questions, no forms to fill.'],
              ['Warning signs are checked', 'If something is urgent, we tell you to call 123 immediately.'],
              ['The right team is arranged', 'A coordinator confirms a doctor, caretaker or self-care plan.'],
            ].map(([title, sub], i) => (
              <div className="ai-step" key={title}><i>{i + 1}</i><div><b>{title}</b><small>{sub}</small></div></div>
            ))}
          </div>
          <button type="button" className="btn ai-launch" onClick={() => openTri()}>
            Describe your symptoms <Icon name="arrow" size={16} />
          </button>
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
              <h3 className="serif">{booked ? 'Your caretaker today' : 'No caretaker booked yet'}</h3>
              <small className="muted">{booked ? `Elderly sitting · ${S.ctFrom} – ${S.ctTo}` : 'Elderly sitting from EGP 120 / hour'}</small>
            </div>
            <div className="sp" />
            <Badge tone={booked ? 'n' : 'c'}>{booked ? 'With you' : 'Available'}</Badge>
          </div>
          <div className="caretaker-row">
            <Avatar o={caretaker.o} size={72} />
            <div className="cr-copy">
              <b>{caretaker.n}</b>
              <small>{booked ? `${caretaker.s} · ★ ${caretaker.r}` : `Recommended · ${caretaker.s} · ★ ${caretaker.r}`}</small>
            </div>
            <b className="mono cr-rate">{booked ? `${S.ctFrom} – ${S.ctTo}` : `EGP ${caretaker.rate}/hr`}</b>
          </div>
          {booked ? (
            <>
              <Track avatar={<Avatar o={caretaker.o} size={50} />} />
              <div className="steps">
                <span className="d">Confirmed</span>
                <span className="d">Assigned</span>
                <span className="d">With you</span>
                <span>Review</span>
              </div>
            </>
          ) : (
            <button type="button" className="btn b-vi online-cta" onClick={() => go('visits')}>
              Book a caretaker <Icon name="arrow" size={16} />
            </button>
          )}
        </Card>

        <Card className="f plan-card">
          <div className="hd">
            <h3 className="serif">Family plan</h3>
            <div className="sp" />
            <Badge tone="n">Active</Badge>
          </div>
          <div className="plan-numbers">
            <div><b>12</b><small>care hours left</small></div>
            <div><b>4</b><small>family members</small></div>
          </div>
          <Progress value={12} max={24} tone="violet" label="Care hours remaining" />
          <div className="plan-foot">
            <span>Renews 1 January</span>
            <button type="button" className="link-btn" onClick={() => go('plans')}>Manage plan <Icon name="arrow" size={14} /></button>
          </div>
        </Card>
      </div>

      <Section
        eyebrow="One ecosystem"
        title="Care built around the family"
        sub="Every service joins the same record, the same team and the same care plan."
      />

      <div className="service-tiles rise" style={{ '--i': 3 }}>
        {SERVICE_CATALOG.map((s, i) => (
          <button
            type="button"
            key={s.id}
            className={`service-tile tone-${s.tone} ${s.size || ''}`}
            style={{ '--i': i }}
            onClick={() => go(s.route)}
          >
            <span className="service-tile-top">
              <ServiceIcon name={s.icon} size={24} />
              <span className="service-kicker">{s.kicker}</span>
            </span>
            <b>{s.title}</b>
            <small>{s.desc}</small>
            <span className="service-price">{s.price}<Icon name="arrow" size={15} /></span>
          </button>
        ))}
      </div>

      <div className="home-bottom rise" style={{ '--i': 4 }}>
        <Card className="f">
          <HD badge={<Badge tone="n">Video or chat</Badge>}>Doctors available online</HD>
          <div className="provider-strip">
            {providers.filter((p) => p.k === 'Doctor').slice(0, 3).map((p) => (
              <div className="mini-provider" key={p.id}>
                <Avatar o={p} size={64} />
                <div className="mp-copy">
                  <b>{p.n}</b>
                  <small>{p.s}</small>
                  <span className="stars">★ {p.r} · {PROVIDER_META[p.id]?.exp || 8} yrs</span>
                </div>
                <button type="button" className="btn b-vi mp-btn" onClick={() => openBook(p)}>
                  Book · EGP {p.p}
                </button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="f">
          <HD badge={<span className="badge-soft">Today</span>}>For you</HD>
          <div className="today-list">
            {today.map((t) => (
              <button type="button" className="today-item" key={t.title} onClick={t.run}>
                <span className="ti-icon" style={{ background: t.bg }}><Icon name={t.icon} size={20} /></span>
                <span className="ti-copy"><b>{t.title}</b><small>{t.sub}</small></span>
                <Icon name="chevron" size={16} />
              </button>
            ))}
          </div>
          <Note tone="lavender" icon="shield">
            Your care team can see every request you make here — no need to repeat your story.
          </Note>
        </Card>
      </div>

      <Card className="rise" style={{ '--i': 5 }}>
        <HD badge={<span className="badge-soft">Triage · doctors · caretakers · pharmacy</span>}>Case HC-1042 timeline</HD>
        <div className="timeline">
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
    <section className="pg" id="tri">
      <Top
        small="Care line · open 24 hours"
        title="Tell us what is"
        em="happening"
        right={<Badge tone="n"><span className="live-dot" /> Line open now</Badge>}
      />

      <div className="careline-hero rise" style={{ '--i': 1 }}>
        <div className="careline-call">
          <span className="hero-kicker"><i /> Urgent? Do not wait</span>
          <div className="hotline-row">
            <span className="hotline-number">123</span>
            <a className="hotline-call" href="tel:123"><Icon name="phone" size={17} /> Call the hotline</a>
          </div>
          <h2 className="serif">A clinician answers, day or night.</h2>
          <p>Call 123 for anything urgent. A care coordinator stays with you until the right team is arranged.</p>
          <div className="hero-actions">
            <a className="btn b-em" href="tel:123"><Icon name="phone" size={17} /> Call 123 now</a>
            <button type="button" className="btn hero-ghost" onClick={openSos}>Emergency guidance</button>
          </div>
        </div>

        <div className="careline-agent">
          <div className="ai-status"><span className="ai-dot" /> AI care agent · ready</div>
          <h3 className="serif">Prefer to type?</h3>
          <p>The agent asks four short questions, checks for warning signs and passes urgent cases straight to a clinician.</p>
          <button type="button" className="btn b-vi" onClick={() => openTri()}>
            Start the symptom check <Icon name="arrow" size={16} />
          </button>
          <small className="ai-note">About 2 minutes. No forms, no waiting room.</small>
        </div>
      </div>

      <Section
        eyebrow="One clear path"
        title="How your call is handled"
        sub="From first contact to the right care, with a clinician in the loop."
      />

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
          {WARN_SIGNS.map((w) => (
            <span key={w} className="warn-item"><Icon name="alert" size={16} /> {w}</span>
          ))}
        </div>
        <Note tone="coral" icon="phone">
          If you notice any of these, call the hotline now and stay with the person. Do not wait for an online answer.
        </Note>
      </Card>

      <Card className="rise" style={{ '--i': 5 }}>
        <HD badge={<span className="badge-soft">Case HC-1042 · updated live</span>}>Your care right now</HD>
        <Journey index={db.JI} />
      </Card>
    </section>
  );
}

/* ---------------- Care ---------------- */
export function PatientCare() {
  const { db, go, openBook, bookClinic, toast } = useApp();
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
  const nextAppt = db.APP.find((a) => a.me && a.st < 2);

  return (
    <section className="pg" id="care">
      <Top
        small="Online consultations · video or chat"
        title="A doctor,"
        em="without the trip"
        right={<Badge tone="n">180+ doctors online</Badge>}
      />

      {nextAppt && (
        <Card className="f next-consult rise" style={{ '--i': 1 }}>
          <HD badge={<Badge tone="n">Confirmed</Badge>}>Your next consultation</HD>
          <Row
            art={<Em e="📅" size={42} />}
            title={`${nextAppt.d ? `${nextAppt.d} · ` : ''}${nextAppt.t} · ${nextAppt.k}`}
            sub="Dr. Omar Samy · family medicine · case HC-1042"
            right={(
              <button type="button" className="ob" onClick={() => toast('We will remind you 15 minutes before your consultation')}>
                Remind me
              </button>
            )}
          />
        </Card>
      )}

      <div className="g2 rise" style={{ '--i': 1 }}>
        <Card className="f chat-card">
          <div className="hd">
            <Avatar o={db.providers[0]} size={58} />
            <div className="chat-doctor">
              <b>Dr. Neblo Adel</b>
              <small><span className="live-dot" /> Internal medicine · online now</small>
            </div>
            <div className="sp" />
            <Badge tone="n">In consultation</Badge>
          </div>
          <div className="chat" ref={chatRef}>
            {msgs.map((m, i) => <div key={i} className={`m ${m.who}`}>{m.text}</div>)}
            {typing && <div className="m d"><span className="ty"><i /><i /><i /></span></div>}
          </div>
          {showRx && (
            <div className="rx">
              <div className="rx-copy">
                <b><Icon name="file" size={15} /> Summary · prescription · tests</b>
                <small>{db.RS.map((r) => r[0]).join(', ')} · {db.TESTS.join(', ')}</small>
              </div>
              <button type="button" className="ob" onClick={() => go('orders')}><Icon name="pill" size={15} /> Pharmacy</button>
              <button type="button" className="ob" onClick={() => go('orders')}><Icon name="flask" size={15} /> Book test</button>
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
            <button type="button" className="btn b-vi" onClick={send}>
              Send <Icon name="send" size={16} />
            </button>
          </div>
        </Card>

        <Card className="f online-book">
          <HD badge={<PR tone="c">ONLINE ONLY</PR>}>Book a consultation</HD>
          <Row
            art={<Avatar o={db.providers[1]} size={58} />}
            title="Dr. Omar Samy"
            sub={`Family medicine · video or chat · ★ ${db.providers[1].r}`}
          />
          <div className="field-block">
            <b>Choose a day</b>
            <Chips options={['Sat', 'Sun', 'Mon', 'Tue']} value={day} onPick={setDay} />
          </div>
          <div className="field-block">
            <b>Choose a time</b>
            <Chips options={['6:30 pm', '7:15 pm', '8:00 pm']} value={slot} onPick={setSlot} />
          </div>
          <Note tone="violet" icon="video">
            <b>No home visits.</b> All doctor consultations are online. A caretaker can be sent home when hands-on help is needed.
          </Note>
          <button type="button" className="btn b-vi online-cta" onClick={() => bookClinic('Online', day, slot)}>
            Confirm online consultation · EGP 200
            <Icon name="arrow" size={16} />
          </button>
        </Card>
      </div>

      <Section
        eyebrow="Verified network"
        title="Doctors available online"
        sub="Every doctor is licensed and verified by WANES."
      />

      <div className="grid3 rise" style={{ '--i': 3 }}>
        {doctors.map((p) => (
          <div className="doc" key={p.id}>
            <div className="doc-top">
              <Avatar o={p} size={96} />
              <span className="doc-badge">★ {p.r}</span>
            </div>
            <b>{p.n}</b>
            <small>{p.s}</small>
            <div className="doc-meta">
              <span><Icon name="video" size={14} /> Video or chat</span>
              <span><Icon name="clock" size={14} /> {p.t[0]}</span>
            </div>
            <button type="button" className="btn b-vi" onClick={() => openBook(p)}>
              Book {p.t[0]} · EGP {p.p}
            </button>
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
  const { db, setForm, bookCaretaker, toast, setSheet } = useApp();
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
    <section className="pg" id="visits">
      <Top
        small="Home care · core service"
        title="Elderly care &"
        em="sitting"
        right={<Badge tone="c">From EGP 120 / hour</Badge>}
      />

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
          <Avatar o={selected.o} size={100} />
          <b>{selected.n}</b>
          <small>{selected.s}</small>
          <span className="care-rate">EGP {selected.rate} / hour</span>
          <button
            type="button"
            className="link-btn"
            onClick={() => setSheet({ kind: 'profile', caretaker: selected })}
          >
            View full profile <Icon name="arrow" size={14} />
          </button>
        </div>
      </div>

      <div className="g2 rise" style={{ '--i': 2 }}>
        <Card className="f booking-card">
          <HD badge={<Badge tone="n">Step 1</Badge>}>Choose your caretaker</HD>
          <div className="caretaker-grid">
            {CARETAKERS.map((c) => (
              <div
                key={c.id}
                role="button"
                tabIndex={0}
                className={`caretaker-card ${S.ct === c.id ? 'on' : ''}`}
                onClick={() => setForm({ ct: c.id })}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setForm({ ct: c.id }); } }}
              >
                <Avatar o={c.o} size={60} />
                <div className="caretaker-info">
                  <b>{c.n}</b>
                  <small>{c.s}</small>
                  <span>{c.exp} years · ★ {c.r}</span>
                  <button
                    type="button"
                    className="mini-link"
                    onClick={(e) => { e.stopPropagation(); setSheet({ kind: 'profile', caretaker: c }); }}
                  >
                    Profile
                  </button>
                </div>
                <span className="caretaker-rate">EGP {c.rate}<small>/hr</small></span>
              </div>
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
            type="button"
            className="btn b-vi online-cta"
            onClick={() => bookCaretaker(selected, S.ctFrom, S.ctTo, hours, S.ctSame)}
          >
            Book {hours} hour{hours > 1 ? 's' : ''} · EGP {total}
            <Icon name="arrow" size={16} />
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
            <span className="switch" aria-hidden="true" />
            <div>
              <b>Keep the same caretaker for every visit</b>
              <small>{S.ctSame ? `On · ${selected.n} will be requested for all visits` : 'Off · the first available caretaker is assigned'}</small>
            </div>
          </label>
        </div>
        <div className="continuity-points">
          <div><i><Icon name="check" size={15} /></i><div><b>Familiar routine</b><small>No repeating the same instructions.</small></div></div>
          <div><i><Icon name="check" size={15} /></i><div><b>Continuity of notes</b><small>One caretaker follows the whole plan.</small></div></div>
          <div><i><Icon name="check" size={15} /></i><div><b>Better for memory care</b><small>Especially helpful for dementia and confusion.</small></div></div>
        </div>
      </Card>

      <Card className="f rise current-care" style={{ '--i': 4 }}>
        <HD badge={<Badge tone="n"><span className="live-dot" /> Live</Badge>}>Today&apos;s care</HD>
        <div className="caretaker-row">
          <Avatar o={selected.o} size={76} />
          <div className="cr-copy">
            <b>{selected.n}</b>
            <small>{selected.s} · {S.ctFrom} – {S.ctTo}</small>
          </div>
          <b className="mono cr-rate">{hours} hrs booked</b>
        </div>
        <Track avatar={<Avatar o={selected.o} size={50} />} />
        <div className="steps">
          <span className="d">Confirmed</span>
          <span className="d">Assigned</span>
          <span className="d">With you</span>
          <span>Visit ends</span>
        </div>
      </Card>

      <div className="g2 rise" style={{ '--i': 5 }}>
        <Card className="f reviews-card">
          <HD badge={<span className="stars">★ 4.9 average</span>}>Reviews from the latest care visit</HD>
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
            <button type="button" className="btn b-vi" onClick={submitReview}>Post review</button>
          </div>
        </Card>

        <Card className="f">
          <HD badge={<span className="badge-soft">Updated after each visit</span>}>Care notes</HD>
          <div className="today-list">
            {db.NT.slice(0, 3).map((n, i) => (
              <div className="today-item static" key={i}>
                <span className="ti-icon" style={{ background: n[2] }}><Icon name="file" size={19} /></span>
                <span className="ti-copy"><b>{n[1]}</b><small>{n[0]} · by {selected.n}</small></span>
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
  { id: 'medicine', icon: 'pill', label: 'Medicine', desc: 'Prescription delivery and refills' },
  { id: 'labs', icon: 'flask', label: 'Lab tests', desc: 'Home sample collection' },
  { id: 'equipment', icon: 'wheelchair', label: 'Equipment', desc: 'Buy or rent mobility aids' },
  { id: 'radiology', icon: 'pulse', label: 'Radiology', desc: 'Portable X-ray, ultrasound, ECG' },
];

export function PatientOrders() {
  const {
    db, setForm, orderMedicine, bookLab, orderEquipment, askRadiology, bookRadiology, toast, setSheet,
  } = useApp();
  const S = db.S;
  const [service, setService] = useState('medicine');
  const hasD = db.RS.some((r) => r[0] === 'Vitamin D3');
  const tot = db.RS.filter((r) => r[0] !== 'Vitamin D3').reduce((a, r) => a + r[1], 0)
    + (S.sub === 'ok' ? 55 : 0) + db.PRC['Delivery fee'];
  const labTotal = db.TESTS.reduce((a, t) => a + (TP[t] || 0), 0);
  const eqs = EQUIPMENT.filter((e) => (S.cond === 'All' || e.condition === S.cond) && (S.mode === 'All' || e.mode === S.mode));
  const myOrders = db.ORD.filter((o) => o.me);

  return (
    <section className="pg" id="orders">
      <Top
        small="Medicine · labs · equipment · radiology"
        title="Order what you need,"
        em="delivered"
        right={<Badge tone="n">Case HC-1042</Badge>}
      />

      <Section
        eyebrow="One place"
        title="Choose a service"
        sub="Pick one service first. Its details and the care team handling it will appear below."
      />

      <div className="order-picker rise" style={{ '--i': 2 }}>
        {ORDER_SERVICES.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={service === s.id}
            className={`order-pick ${service === s.id ? 'on' : ''}`}
            onClick={() => setService(s.id)}
          >
            <span className="order-pick-icon"><Icon name={s.icon} size={22} /></span>
            <b>{s.label}</b>
            <small>{s.desc}</small>
            <span className="order-pick-cta">{service === s.id ? 'Selected' : 'Open'} <Icon name="chevron" size={13} /></span>
          </button>
        ))}
      </div>

      {service === 'medicine' && (
        <Card className="f order-card rise" style={{ '--i': 3 }}>
          <HD badge={<Badge tone="n">From Dr. Neblo&apos;s prescription</Badge>}>Medicine delivery</HD>
          <div className="order-columns">
            <div className="order-main">
              <div className="rx-list">
                {db.RS.map((r) => (
                  <div className="rx-line" key={r[0]}>
                    <span><Icon name="pill" size={15} /> {r[0]}</span>
                    <b>EGP {r[1]}</b>
                  </div>
                ))}
              </div>
              {hasD && (
                <div className="inline-note">
                  <div>
                    <b>Vitamin D3 is out of stock</b>
                    <small>Substitute: Generic D3 · EGP 55 · needs your approval</small>
                  </div>
                  {S.sub ? (
                    <Badge tone="n">{S.sub === 'ok' ? 'APPROVED' : 'DECLINED'}</Badge>
                  ) : (
                    <div className="inline-actions">
                      <button type="button" className="ob" onClick={() => setForm({ sub: 'ok' })}>Approve</button>
                      <button type="button" className="ob danger" onClick={() => setForm({ sub: 'no' })}>Decline</button>
                    </div>
                  )}
                </div>
              )}
              {S.medOrdered ? (
                <>
                  <Track avatar={<span className="track-icon"><Icon name="truck" size={22} /></span>} />
                  <small className="muted">Medical courier on the way · about 35 minutes</small>
                </>
              ) : (
                <button type="button" className="btn b-co online-cta" onClick={orderMedicine}>
                  Order delivery · EGP {tot}
                  <Icon name="arrow" size={16} />
                </button>
              )}
            </div>
            <aside className="order-side">
              <b>Your medical delivery</b>
              <div className="staff-list">
                {DELIVERY_STAFF.slice(0, 2).map((d) => (
                  <div className="staff-row" key={d.n}>
                    <Avatar o={d.o} size={44} />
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
          <HD badge={<Badge tone="n">Ordered by Dr. Neblo</Badge>}>Home lab tests</HD>
          <div className="order-columns">
            <div className="order-main">
              <div className="rx-list">
                {db.TESTS.map((t) => (
                  <div className="rx-line" key={t}>
                    <span><Icon name="flask" size={15} /> {t}</span>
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
                  <div className="mini-journey">
                    {['Booked', 'Sample taken', 'Results'].map((t, i) => (
                      <div key={t} className={`mj-step ${i < 2 ? 'd' : 'n'}`}>
                        <i><Icon name={i < 2 ? 'check' : 'flask'} size={15} /></i>{t}
                      </div>
                    ))}
                  </div>
                  <Row title="Results sent to patient and Dr. Neblo" sub="Care Lab · case HC-1042" art={<Em e="flask" />} />
                </>
              ) : (
                <button type="button" className="btn b-vi online-cta" onClick={bookLab}>
                  Book a home sample <Icon name="arrow" size={16} />
                </button>
              )}
            </div>
            <aside className="order-side">
              <b>Your lab technician</b>
              <div className="staff-list">
                {LAB_TECHS.slice(0, 2).map((t) => (
                  <div className="staff-row" key={t.n}>
                    <Avatar o={t.o} size={44} />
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
          <HD badge={<Badge tone="n">Vetted external sellers</Badge>}>Equipment rental &amp; purchase</HD>
          <div className="order-columns">
            <div className="order-main">
              <div className="chips filter-row">
                <Chips options={['All', 'New', 'Used']} value={S.cond} onPick={(v) => setForm({ cond: v })} />
                <Chips options={['All', 'Rent', 'Buy']} value={S.mode} onPick={(v) => setForm({ mode: v })} />
              </div>
              <div className="equipment-grid">
                {eqs.length ? eqs.map((e) => (
                  <div className="equipment-card" key={e.id}>
                    <button
                      type="button"
                      className="equipment-art-btn"
                      aria-label={`View ${e.name}`}
                      onClick={() => setSheet({ kind: 'product', product: e })}
                    >
                      <EquipmentArt kind={e.art} />
                    </button>
                    <div className="equipment-copy">
                      <span className="eq-badge">{e.condition} · {e.mode}</span>
                      <b>{e.name}</b>
                      <small>{e.seller} · ★ {e.rating}</small>
                      <div className="equipment-foot">
                        <span className="eq-price">{e.priceLabel}</span>
                        <button type="button" className="btn b-vi eq-btn" onClick={() => orderEquipment(e.name, e.priceLabel)}>
                          {e.mode === 'Rent' ? 'Rent' : 'Order'}
                        </button>
                      </div>
                      <button type="button" className="mini-link" onClick={() => setSheet({ kind: 'product', product: e })}>View details</button>
                    </div>
                  </div>
                )) : <small className="muted">No matches. Try another filter.</small>}
              </div>
            </div>
            <aside className="order-side">
              <b>Medical equipment sellers</b>
              <div className="seller-list">
                {EQUIP_SELLERS.map((s) => (
                  <div className="seller-row" key={s.n}>
                    <span className="seller-icon"><Icon name={s.n === 'Care Lab' ? 'flask' : 'building'} size={18} /></span>
                    <div>
                      <b>{s.n}</b>
                      <small>{s.area} · {s.items}</small>
                    </div>
                    <div className="seller-meta">
                      <span className="stars">★ {s.rating}</span>
                      <small>{s.verified ? 'Verified seller' : 'Under review'}</small>
                    </div>
                  </div>
                ))}
              </div>
              <small className="muted">External sellers are reviewed by WANES before they can appear here.</small>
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
              <div className="inline-note">
                <div>
                  <b>Doctor request {S.rq ? 'received' : 'required'} {S.rq ? <Icon name="check" size={14} /> : null}</b>
                  <small>Portable equipment and trained staff come to your home.</small>
                </div>
                {!S.rq && <button type="button" className="ob" onClick={askRadiology}>Ask Dr. Neblo</button>}
              </div>
              <Row
                art={<Em e="file" size={42} />}
                title="Last report · Chest X-ray"
                sub="Viewed by Dr. Salma · normal"
              />
              <button
                type="button"
                className="btn b-vi online-cta"
                style={{ opacity: S.rq ? 1 : 0.55 }}
                onClick={() => bookRadiology(S.rad)}
              >
                Book home {S.rad}
                <Icon name="arrow" size={16} />
              </button>
            </div>
            <aside className="order-side">
              <b>What to expect</b>
              <div className="expect-list">
                {[
                  ['Request confirmed', 'A doctor approves the scan first.'],
                  ['Technician scheduled', 'We confirm a two-hour arrival window.'],
                  ['Report in your records', 'Usually within 24 hours.'],
                ].map(([title, sub], i) => (
                  <div key={title}><i>{i + 1}</i><div><b>{title}</b><small>{sub}</small></div></div>
                ))}
              </div>
              <small className="muted">Home radiology is carried out by a licensed technician with portable equipment.</small>
            </aside>
          </div>
        </Card>
      )}

      {myOrders.length > 0 && (
        <Card className="f rise" style={{ '--i': 4 }}>
          <HD badge={<span className="badge-soft">Case HC-1042</span>}>Your recent orders</HD>
          <div className="today-list">
            {myOrders.map((o) => (
              <div className="today-item static" key={o.id}>
                <span className="ti-icon" style={{ background: 'var(--go-soft)' }}>
                  <Icon name={o.ic === '💊' ? 'pill' : o.ic === '🧪' ? 'flask' : 'wheelchair'} size={19} />
                </span>
                <span className="ti-copy">
                  <b>{o.vendor} · {o.id}</b>
                  <small>EGP {o.price} · delivered to Giza (home)</small>
                </span>
                <Badge tone={o.st === 3 ? 'n' : o.st >= 4 ? 'h' : 'c'}>{SN[o.st]}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      <button type="button" className="help-link" onClick={() => toast('A care coordinator will call you shortly')}>
        Need help choosing? Ask the care team <Icon name="arrow" size={15} />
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
    <section className="pg" id="rec">
      <Top
        small="Ashraqat, 72 · live vitals"
        title="Your"
        em="records"
        right={<Badge tone="n">Dr. Neblo · care team</Badge>}
      />

      <div className="vitals rise" style={{ '--i': 1 }}>
        <Card className="vital-card">
          <span className="vital-label">Heart rate</span>
          <div className="big serif"><span className="heart-icon"><Icon name="heart" size={24} /></span><CountUp to={v.hr} /><small>bpm</small></div>
          <svg className="ecg" viewBox="0 0 300 70" aria-hidden="true">
            <path d="M0 40 H60 L70 40 L78 10 L88 62 L96 40 H150 L160 40 L168 14 L178 58 L186 40 H300" fill="none" stroke="var(--te)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Card>
        <Card className="vital-card warm">
          <span className="vital-label">Temperature</span>
          <div className="big serif"><CountUp to={v.temp} decimals={1} /><small>°C</small></div>
          <Progress value={v.temp} max={42} tone="coral" label="Temperature" />
          <small className="muted">A little high. A caretaker will check the wound.</small>
        </Card>
        <Card className="vital-card mint">
          <span className="vital-label">Blood sugar</span>
          <div className="big serif"><CountUp to={v.sugar} /><small>mg/dL</small></div>
          <span className="in-range"><span className="live-dot" /> In range after breakfast</span>
        </Card>
      </div>

      <div className="home-bottom rise" style={{ '--i': 2 }}>
        <Card className="f">
          <HD>Everything in one record</HD>
          <div className="today-list">
            {[
              { icon: 'pill', title: 'Prescription', sub: 'Dr. Neblo · today · 2 items', bg: 'var(--go-soft)', run: () => go('orders') },
              { icon: 'flask', title: 'Blood test result', sub: 'Ready to view · Care Lab', bg: 'var(--lil)', run: () => toast('Opening latest CBC report…') },
              { icon: 'file', title: 'Insurance and paperwork', sub: 'Upload or download signed remarks', bg: 'var(--te-soft)', run: () => toast('Opening paperwork…') },
              { icon: 'pulse', title: 'Home radiology', sub: 'A doctor request is required', bg: 'var(--red-soft)', run: () => go('orders') },
            ].map((t) => (
              <button type="button" className="today-item" key={t.title} onClick={t.run}>
                <span className="ti-icon" style={{ background: t.bg }}><Icon name={t.icon} size={20} /></span>
                <span className="ti-copy"><b>{t.title}</b><small>{t.sub}</small></span>
                <Icon name="chevron" size={16} />
              </button>
            ))}
          </div>
        </Card>
        <Card className="doctor-side">
          <Avatar o={db.providers[0]} size={104} />
          <b>Dr. Neblo reviewed today</b>
          <span>Everything you order joins case HC-1042.</span>
          <button type="button" className="btn b-vi" onClick={() => go('care')}>
            Message doctor <Icon name="chat" size={16} />
          </button>
        </Card>
      </div>

      <div className="g2 rise" style={{ '--i': 3 }}>
        <Card className="f">
          <HD badge={<PR tone="s">SUPPORTING</PR>}>Insurance &amp; paperwork</HD>
          <button type="button" className={`drop ${db.uploaded ? 'uploaded' : ''}`} onClick={doUpload}>
            {db.uploaded ? (
              <>
                <div className="stamp">Uploaded</div>
                <small className="muted">A doctor will sign it. No queue.</small>
              </>
            ) : uploading ? (
              <>
                <span className="drop-icon"><Icon name="upload" size={30} /></span>
                <b>Uploading claim-form.pdf</b>
                <Progress value={70} max={100} tone="violet" label="Upload progress" />
              </>
            ) : (
              <>
                <span className="drop-icon"><Icon name="upload" size={30} /></span>
                <b>Drop insurance papers here</b>
                <small className="muted">Photo or PDF · tap to upload</small>
              </>
            )}
          </button>
        </Card>
        <Card className="f soft-lavender">
          <HD>Signed remarks</HD>
          <div className="today-list">
            {db.REM.slice(0, 4).map((t, i) => (
              <div className="today-item static" key={i}>
                <span className="ti-icon" style={{ background: t[3] }}><Icon name={t[0] === '✅' ? 'check' : 'clock'} size={18} /></span>
                <span className="ti-copy"><b>{t[1]}</b><small>{t[2]}</small></span>
                <button type="button" className="ob" aria-label={`Download ${t[1]}`} onClick={() => toast('Downloading…')}>
                  <Icon name="download" size={16} />
                </button>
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
    <section className="pg" id="plans">
      <Top
        small="Subscriptions & bundles · one family bill"
        title="One plan,"
        em="whole family"
        right={<Badge tone="n"><Icon name="family" size={14} /> 4 members</Badge>}
      />

      <div className="plan-grid rise" style={{ '--i': 1 }}>
        {Object.keys(db.PLP).map((k) => (
          <div
            key={k}
            className={`plan-card-lg ${k === 'Family' ? 'featured' : ''} ${plan === k ? 'on' : ''}`}
            style={PLAN_BG[k] ? { background: PLAN_BG[k] } : undefined}
            onClick={() => setForm({ plan: k })}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setForm({ plan: k }); } }}
          >
            <div className="plan-lg-top">
              <b>{k}</b>
              {k === 'Family' && <span className="badge-coral">Most chosen</span>}
            </div>
            <div className="plan-price">EGP {db.PLP[k].toLocaleString()}<small>/mo</small></div>
            <ul>
              {PLAN_FEATURES[k].map((x) => <li key={x}><Icon name="check" size={15} /> {x}</li>)}
            </ul>
            {plan === k && <span className="stamp">Your plan</span>}
          </div>
        ))}
      </div>

      <div className="g2 rise" style={{ '--i': 2 }}>
        <Card className="f">
          <HD>Family bill · December</HD>
          <div className="avatar-stack">
            {avatars.map((a) => (
              <span key={a.id}><Avatar o={a} size={50} /></span>
            ))}
          </div>
          <div className="ln"><span>{plan} plan</span><span>EGP {price}</span></div>
          <div className="ln"><span>Extra lab test</span><span>EGP 90</span></div>
          <div className="ln"><span>Equipment rental</span><span>EGP 150</span></div>
          <div className="ln total"><b>One bill</b><b>EGP {price + 240}</b></div>
          <button type="button" className="btn b-co online-cta" onClick={() => toast('Paid · receipt in records')}>
            Pay family bill <Icon name="arrow" size={16} />
          </button>
        </Card>

        <Card className="f soft-mint">
          <HD>Included this month</HD>
          <Progress value={12} max={24} tone="mint" label="Care hours remaining" />
          <small className="muted">12 care hours left · renews 1 January</small>
          <div className="today-list">
            {[
              ['hands', 'Caretaker hours', '12 hours left this month', 'var(--lil)'],
              ['stethoscope', 'Doctor chats', 'Unlimited', 'var(--te-soft)'],
              ['flask', 'Home labs', '1 used', 'var(--co-soft)'],
            ].map(([icon, title, sub, bg]) => (
              <div className="today-item static" key={title}>
                <span className="ti-icon" style={{ background: bg }}><Icon name={icon} size={19} /></span>
                <span className="ti-copy"><b>{title}</b><small>{sub}</small></span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}
