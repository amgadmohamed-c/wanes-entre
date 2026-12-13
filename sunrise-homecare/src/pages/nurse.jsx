import React, { useState } from 'react';
import { useApp } from '../store';
import { Avatar, Icon } from '../components/art';
import { FridgeObject, Receipt } from '../components/fridge';
import {
  Wall, WallHead, DoorPanel, Paper, Ledger, LedgerRow, Seg, Ticks, Stepper, PenBars, Clipboard,
} from '../components/fridge-more';
import { NURSE_ST, NURSE_SB, PTS, WEEK } from '../data';

const isMorning = () => new Date().getHours() < 12;
const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Today's visits: a route card with tear-off stops ---------------- */
export function NurseVisits() {
  const { db, go, advanceVisit } = useApp();
  const [tearing, setTearing] = useState(-1);
  const left = db.VIS.filter((v) => v.st < 3);
  const next = left[0];
  const order = db.VIS.map((v, i) => [v, i]).sort((a, b) => (a[0].st === 3) - (b[0].st === 3));
  const pts = db.VIS.map((_, i) => PTS[i % PTS.length]);
  const d = `M${pts.map((p) => p.join(' ')).join(' L')}`;

  /* The last step of a visit tears its stop off the card. */
  const act = (v, i) => {
    if (v.st === 2 && !calm()) setTearing(i);
    else advanceVisit(i);
  };

  return (
    <Wall id="nurse1" labelledBy="nurse-hello" className="wall-nurse">
      <DoorPanel
        id="nurse-hello"
        className="w-12"
        ar={isMorning() ? 'صباح الخير يا هناء' : 'مساء الخير يا هناء'}
        hello={`${isMorning() ? 'Good morning' : 'Good evening'}, Hana.`}
        line={next
          ? `${left.length} ${left.length === 1 ? 'stop' : 'stops'} left on today's Giza route. Next is ${next.n} at ${next.t} in ${next.ad}.`
          : 'Every stop on today\'s route is done. Thank you, Hana.'}
        actions={<button type="button" className="fr-btn is-paper" onClick={() => go('nurse2')}>Open the visit form</button>}
      />

      <FridgeObject tilt={-0.5} className="w-7 fr-route">
        <header className="rt-head">
          <h2 className="obj-title">Today's route</h2>
          <span className="hand sh-note">Giza, {db.VIS.length} homes</span>
        </header>
        <ol className="rt-stops">
          {order.map(([v, i]) => (
            <li
              key={v.n}
              className={`rt-stop ${v.st === 3 ? 'is-done' : ''} ${tearing === i ? 'is-tearing' : ''}`}
              onAnimationEnd={(e) => {
                if (e.target === e.currentTarget && tearing === i) { setTearing(-1); advanceVisit(i); }
              }}
            >
              <time>{v.t}</time>
              <Avatar o={v.o} size={44} />
              <span className="rt-who">
                <b>{v.n}{v.me ? <span className="sr-only"> (case HC-1042)</span> : null}</b>
                <small>{v.a} · {v.s} · {v.ad}{v.a >= 65 && v.st < 3 ? ' · elderly first' : ''}</small>
              </span>
              <span className={`wl-status ${['is-mut', 'is-warn', 'is-ok', 'is-mut'][v.st]}`}>{NURSE_SB[v.st]}</span>
              {v.st < 3 ? (
                <button type="button" className={v.st === 2 ? 'wl-btn is-small' : 'fr-quiet is-small'} disabled={tearing === i} onClick={() => act(v, i)}>
                  {NURSE_ST[v.st]}
                </button>
              ) : <span />}
            </li>
          ))}
        </ol>
      </FridgeObject>

      <Paper hold="clip" tilt={0.8} className="w-5 rt-map" title="The way round" sub="Numbers follow the order of your stops.">
        <svg className="map-draw" viewBox="0 0 340 200" role="img" aria-label={`Route through ${db.VIS.map((v) => v.ad).join(', ')}`}>
          <path className="map-road" d="M0 150C70 140 90 60 170 70S280 30 340 40" />
          <path className="map-road" d="M40 0C60 70 120 120 110 200" />
          <path className="map-path" d={d} />
          {db.VIS.map((v, i) => {
            const p = PTS[i % PTS.length];
            const isNext = next && v === next;
            return (
              <g key={i} className={`map-stop ${v.st === 3 ? 'is-done' : ''} ${isNext ? 'is-next' : ''}`}>
                <circle cx={p[0]} cy={p[1]} r="13" />
                <text x={p[0]} y={p[1] + 4.5} textAnchor="middle">{i + 1}</text>
              </g>
            );
          })}
        </svg>
      </Paper>
    </Wall>
  );
}

/* ---------------- Record the visit: a form on a clipboard ---------------- */
export function NurseNotes() {
  const { db, setNs, toggleCheck, saveVitals, escalate } = useApp();
  const NS = db.NS;
  const v = db.VIS[NS.v] || db.VIS[0];
  if (!v) return null;
  const cnd = {
    'Hoda Mahmoud': 'Heart condition',
    'Ibrahim Fawzy': 'Diabetes',
    'Sara Ali': 'None noted',
    'Mona Said': 'Wound care, blood pressure',
  }[v.n] || 'None noted';
  const CK = ['Wash hands and verify patient', 'Check vitals', 'Dress wound or give injection', 'Explain next steps to family', 'Sign out of visit'];
  const lastNote = v.me ? db.NT[0]?.[1] : 'Wound clean, patient comfortable';

  return (
    <Wall id="nurse2" labelledBy="nn-title" className="wall-nurse">
      <WallHead id="nn-title" title="Record the visit" sub="Vitals and your note go straight to the family and the doctor." />

      <Clipboard className="w-7 visit-form" tilt={-0.3}>
        <h2 className="form-title">Visit form</h2>
        <Seg
          label="Patient"
          className="is-wide"
          options={db.VIS.map((x) => x.n.split(' ')[0])}
          value={v.n.split(' ')[0]}
          onChange={(name) => setNs({ v: db.VIS.findIndex((x) => x.n.split(' ')[0] === name) })}
        />
        <div className="vf-grid">
          <div className="vf-field"><span className="vf-label">Temperature, °C</span><Stepper label="temperature" value={NS.temp} onDec={() => setNs({ temp: +(NS.temp - 0.1).toFixed(1) })} onInc={() => setNs({ temp: +(NS.temp + 0.1).toFixed(1) })} /></div>
          <div className="vf-field"><span className="vf-label">Sugar, mg/dL</span><Stepper label="sugar" value={NS.sug} onDec={() => setNs({ sug: NS.sug - 5 })} onInc={() => setNs({ sug: NS.sug + 5 })} /></div>
        </div>
        <div className="vf-field"><span className="vf-label">Blood pressure</span><Seg label="Blood pressure" options={['110/70', '120/80', '130/85', '150/95']} value={NS.bp} onChange={(bp) => setNs({ bp })} /></div>
        <div className="vf-field"><span className="vf-label">Wound</span><Seg label="Wound" options={['Clean', 'Slight redness', 'Needs doctor']} value={NS.wd} onChange={(wd) => setNs({ wd })} /></div>
        <label className="vf-field">
          <span className="vf-label">Note for the family</span>
          <input className="wl-line" placeholder="For example: wound healing well, next visit Thursday" value={NS.note} onChange={(e) => setNs({ note: e.target.value })} />
        </label>
        <div className="sh-foot">
          <button type="button" className="wl-btn" onClick={saveVitals}>Save to case HC-1042</button>
          <button type="button" className="wl-urgent" onClick={escalate}><Icon name="alert" size={16} /> Escalate to a doctor</button>
        </div>
      </Clipboard>

      <div className="w-5 stack-col">
        <Paper tilt={0.7} className="pt-slip">
          <div className="pt-who">
            <Avatar o={v.o} size={56} />
            <div><h2 className="obj-title">{v.n}, {v.a}</h2><p className="obj-sub">{v.s} · {v.ad}</p></div>
          </div>
          <ul className="ruled">
            <li><span>Conditions</span><b>{cnd}</b></li>
            {v.a >= 65 && <li><span>Elderly priority</span><b>Check mobility and medicine intake</b></li>}
            <li><span>Last note</span><b>{lastNote || 'No note yet'}</b></li>
          </ul>
        </Paper>
        <Paper hold="clip" tilt={-0.6} title="Before you leave">
          <Ticks label="Visit checklist" options={CK} value={NS.ck} onToggle={toggleCheck} />
        </Paper>
      </div>
    </Wall>
  );
}

/* ---------------- Incoming requests: phone message slips ---------------- */
export function NurseRequests() {
  const { db, setDb, acceptRequest, declineRequest } = useApp();
  const X = db.X;
  const total = db.REQ.reduce((a, r) => a + r.p, 0);
  const toggleSkill = (s) => setDb((d) => ({ ...d, X: { ...d.X, sk: d.X.sk.includes(s) ? d.X.sk.filter((x) => x !== s) : [...d.X.sk, s] } }));

  return (
    <Wall id="nreq" labelledBy="nreq-title" className="wall-nurse">
      <WallHead
        id="nreq-title"
        title="New requests"
        sub={db.REQ.length
          ? `${db.REQ.length} families near you asked for a nurse, worth EGP ${total} together. You accepted ${X.nacc} today.`
          : `No new requests right now. You accepted ${X.nacc} today.`}
      />

      <ul className="w-8 msg-grid" aria-label="Requests">
        {db.REQ.length ? db.REQ.map((r, i) => (
          <li key={r.n}>
            <FridgeObject tilt={[-1, 0.8, 0.5, -0.7][i % 4]} className="fr-msg">
              <span className="msg-for">While you were out</span>
              <div className="msg-who">
                <Avatar o={r.o} size={44} />
                <div><b>{r.n}, {r.a}</b><small>{r.s}</small></div>
              </div>
              <ul className="ruled is-tight">
                <li><span>When</span><b>{r.t}</b></li>
                <li><span>Distance</span><b>{r.d}</b></li>
                <li><span>Pay</span><b>EGP {r.p}</b></li>
              </ul>
              {r.hi ? <p className="msg-flag"><span className="wl-status is-warn">Priority</span> Over 65, the family asked for a quick reply.</p> : null}
              <div className="sh-foot">
                <button type="button" className="wl-btn is-small" onClick={() => acceptRequest(i)}>Accept</button>
                <button type="button" className="wl-plain" onClick={() => declineRequest(i)}>Decline</button>
              </div>
            </FridgeObject>
          </li>
        )) : (
          <li className="msg-empty">
            <Paper tilt={-0.6}>
              <p className="hand sh-big">All caught up</p>
              <p className="obj-sub">New requests land here as message slips. Stay on duty to get them.</p>
            </Paper>
          </li>
        )}
      </ul>

      <Paper className="w-4" hold="clip" tilt={0.6} title="Your availability">
        <Seg label="Duty status" options={[['on', 'On duty'], ['off', 'Off duty']]} value={X.duty ? 'on' : 'off'} onChange={(v) => setDb((d) => ({ ...d, X: { ...d.X, duty: v === 'on' ? 1 : 0 } }))} />
        <div className="vf-field">
          <span className="vf-label">Service radius around Giza</span>
          <Stepper label="radius" value={`${X.rad} km`} onDec={() => setDb((d) => ({ ...d, X: { ...d.X, rad: Math.max(0, d.X.rad - 1) } }))} onInc={() => setDb((d) => ({ ...d, X: { ...d.X, rad: d.X.rad + 1 } }))} />
        </div>
        <h3 className="rx-h">What you can do</h3>
        <Ticks label="Skills" options={['Wound care', 'Injections', 'Catheter', 'Elderly care', 'Vitals', 'IV drip']} value={X.sk} onToggle={toggleSkill} />
      </Paper>
    </Wall>
  );
}

/* A temperature or sugar trend drawn in pen. */
function PenLine({ data, label, unit }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100} ${30 - ((v - min) / (max - min || 1)) * 24}`).join(' L');
  return (
    <div className="penline">
      <span className="vf-label">{label}</span>
      <svg viewBox="-4 0 108 34" preserveAspectRatio="none" aria-hidden="true"><path d={`M${pts}`} /></svg>
      <b>{data[data.length - 1]} <small>{unit}</small></b>
    </div>
  );
}

/* ---------------- Shared patient chart: a clipped list and an open chart ---------------- */
export function PatientChart({ role = 'nurse' }) {
  const { db, go, setDb, toast, giveMed } = useApp();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const list = db.PT.filter((p) => p.n.toLowerCase().includes(q.toLowerCase()));
  const p = db.PT[sel] || db.PT[0];
  const cn = p.n === 'Mona Said' ? 'Mona Said (you)' : p.n;

  return (
    <>
      <Ledger
        className="w-5"
        hold="clip"
        tilt={-0.5}
        title={role === 'nurse' ? 'My patients' : 'Patients'}
        headRight={(
          <label className="wl-search">
            <Icon name="search" size={16} />
            <span className="sr-only">Search patients</span>
            <input placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        )}
        cols="40px minmax(0,1fr)"
        empty={`No patient called "${q}".`}
      >
        {list.map((pt) => {
          const idx = db.PT.indexOf(pt);
          return (
            <LedgerRow key={pt.n} selected={idx === sel} onSelect={() => setSel(idx)} label={`Open chart for ${pt.n}`}>
              <Avatar o={pt.o} size={40} />
              <span className="lg-main"><b>{pt.n}</b><small>{pt.a} · {pt.c}{pt.a >= 65 ? ' · elderly' : ''}</small></span>
            </LedgerRow>
          );
        })}
      </Ledger>

      <Paper className="w-7 chart-sheet" tilt={0.3}>
        <div className="pt-who">
          <Avatar o={p.o} size={64} />
          <div>
            <h2 className="obj-title">{p.n}, {p.a}</h2>
            <p className="obj-sub">{p.c} · allergies: {p.al}</p>
          </div>
        </div>
        <div className="vf-grid">
          <PenLine data={p.v} label="Temperature, last 5" unit="°C" />
          <PenLine data={p.g} label="Sugar, last 5" unit="mg/dL" />
        </div>
        <h3 className="rx-h">{role === 'nurse' ? 'Medicine today' : 'Current medicine'}</h3>
        <ul className="ruled">
          {p.m.map((m) => {
            const v = db.X.mg[p.n + m[0]] || 0;
            return (
              <li key={m[0]}>
                <span>{m[1]}</span>
                <b>{m[0]}</b>
                {role === 'nurse' && (v ? (
                  <span className={`wl-status ${v === 1 ? 'is-ok' : 'is-bad'}`}>{v === 1 ? 'Given' : 'Missed'}</span>
                ) : (
                  <span className="cal-acts">
                    <button type="button" className="fr-quiet is-small" onClick={() => giveMed(p.n, m[0], 1)}>Given</button>
                    <button type="button" className="wl-plain" onClick={() => giveMed(p.n, m[0], 2)}>Missed</button>
                  </span>
                ))}
              </li>
            );
          })}
        </ul>
        {role === 'nurse' ? (
          <>
            <h3 className="rx-h">Message the family</h3>
            <div className="pad-replies">
              {['Visit done, all well', 'Running 15 min late', 'Please call the doctor'].map((t) => (
                <button key={t} type="button" className="fr-quiet is-small" onClick={() => toast(`Sent: ${t}`)}>{t}</button>
              ))}
            </div>
          </>
        ) : (
          <>
            {p.n === 'Mona Said' && (
              <>
                <h3 className="rx-h">Latest nurse notes</h3>
                <ul className="ruled">{db.NT.slice(0, 2).map((n, i) => <li key={i}><span>{n[0]}</span><b>{n[1]}</b></li>)}</ul>
              </>
            )}
            <div className="sh-foot">
              <button type="button" className="wl-btn" onClick={() => { setDb((d) => ({ ...d, DP: { ...d.DP, pt: cn } })); go('doc2'); }}>New prescription</button>
              <button type="button" className="fr-quiet" onClick={() => { setDb((d) => ({ ...d, DP: { ...d.DP, pt: cn, t: ['CBC'] } })); go('doc2'); }}>Order a test</button>
            </div>
          </>
        )}
      </Paper>
    </>
  );
}

export function NursePatients() {
  return (
    <Wall id="npat" labelledBy="npat-title" className="wall-nurse">
      <WallHead id="npat-title" title="Patient care" sub="Pick a name on the clipped list to open the care plan." />
      <PatientChart role="nurse" />
    </Wall>
  );
}

/* ---------------- Schedule: the rota sheet ---------------- */
export function NurseSchedule() {
  const { db, setDb, requestLeave } = useApp();
  const X = db.X;
  const count = Object.values(X.sh).flat().filter(Boolean).length;

  const toggleShift = (day, slot) => setDb((d) => {
    const cur = d.X.sh[day] || [0, 0];
    const next = [...cur];
    next[slot] = next[slot] ? 0 : 1;
    return { ...d, X: { ...d.X, sh: { ...d.X.sh, [day]: next } } };
  });

  return (
    <Wall id="nsch" labelledBy="nsch-title" className="wall-nurse">
      <WallHead id="nsch-title" title="My schedule" sub={`${count} shifts this week, ${count * 6} hours. ${db.VIS.length} visits booked today.`} />

      <Paper className="w-7 rota" tilt={-0.3} title="This week's rota" sub="Tick a block to take the shift. The admin team sees changes right away.">
        <div className="rota-grid" role="group" aria-label="Weekly shifts">
          <span aria-hidden="true" />
          <span className="rota-h" aria-hidden="true">Morning<small>8 am to 2 pm</small></span>
          <span className="rota-h" aria-hidden="true">Evening<small>2 to 8 pm</small></span>
          {WEEK.map((d) => (
            <React.Fragment key={d}>
              <b className="rota-day">{d}</b>
              {[0, 1].map((k) => {
                const on = !!(X.sh[d] || [0, 0])[k];
                return (
                  <button
                    key={k}
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    aria-label={`${d} ${k ? 'evening' : 'morning'} shift`}
                    className={`rota-cell ${on ? 'on' : ''}`}
                    onClick={() => toggleShift(d, k)}
                  >
                    {on && <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5 6.6 11.4 12.6 4.6" /></svg>}
                  </button>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </Paper>

      <div className="w-5 stack-col">
        <Ledger hold="clip" tilt={0.6} title="Today in order" cols="64px minmax(0,1fr) auto" empty="No visits today.">
          {db.VIS.map((v) => (
            <LedgerRow key={v.n}>
              <time className="lg-time">{v.t}</time>
              <span className="lg-main"><b>{v.n}</b><small>{v.s} · {v.ad}</small></span>
              <span className={`wl-status ${v.st === 3 ? 'is-ok' : 'is-mut'}`}>{NURSE_SB[v.st]}</span>
            </LedgerRow>
          ))}
        </Ledger>
        <Paper tilt={-0.7} title="Ask for time off">
          <Ticks label="Days off" className="is-row" options={WEEK} value={X.lv} onToggle={(d) => setDb((s) => ({ ...s, X: { ...s.X, lv: s.X.lv.includes(d) ? s.X.lv.filter((x) => x !== d) : [...s.X.lv, d] } }))} />
          <div className="sh-foot">
            <button type="button" className="wl-btn" disabled={!X.lv.length} onClick={() => requestLeave(X.lv)}>
              {X.lv.length ? `Ask for ${X.lv.length} ${X.lv.length === 1 ? 'day' : 'days'} off` : 'Tick the days you need'}
            </button>
          </div>
        </Paper>
      </div>
    </Wall>
  );
}

/* ---------------- Earnings: the week's receipt ---------------- */
export function NurseEarnings() {
  const { db } = useApp();
  const dn = db.VIS.filter((v) => v.st === 3).length;
  const days = [320, 450, 280, 510, 390, 0, 150 * dn];
  const labels = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Today'];
  const tot = days.reduce((a, b) => a + b, 0);

  return (
    <Wall id="nearn" labelledBy="nearn-title" className="wall-nurse">
      <WallHead id="nearn-title" title="My earnings" sub={`EGP ${tot.toLocaleString()} this week from ${17 + dn} visits. Families rate you 4.9.`} />

      <Receipt
        tilt={-0.8}
        className="w-5 earn-receipt"
        head={(
          <>
            <span className="rc-brand" lang="ar" dir="rtl">ونيس</span>
            <b>Nurse Hana · this week</b>
            <small>Paid every Sunday</small>
          </>
        )}
        foot="Questions about a payout? The care line answers at 123."
      >
        <ul className="rc-lines">
          {days.map((v, i) => <li key={labels[i]}><span>{labels[i]}</span><b>{v ? `EGP ${v}` : 'Day off'}</b></li>)}
          <li className="is-sub"><span>Tips from families</span><b>EGP 85</b></li>
          <li className="is-total"><span>Pending this week</span><b>EGP {(tot + 85).toLocaleString()}</b></li>
          <li className="is-sub"><span>Paid last week</span><b>EGP 2,150</b></li>
        </ul>
      </Receipt>

      <div className="w-7 stack-col">
        <Paper tilt={0.4} title="Earnings by day">
          <PenBars data={days} labels={labels} label="Earnings by day this week" format={(v) => (v ? v : '')} />
        </Paper>
        <ul className="thanks" aria-label="Family reviews">
          {[
            ['Kind and on time.', 'Mama felt safe.', "Layla's daughter"],
            ['Explained everything.', 'Clear and patient with us.', 'Omar'],
            ['Gentle with the wound.', 'Thank you!', 'Hoda'],
          ].map((r, i) => (
            <li key={r[2]}>
              <FridgeObject tilt={[-1, 1.1, -0.4][i]} className="fr-thanks" holdAt="left">
                <p className="hand">{r[0]}</p>
                <p className="obj-sub">{r[1]}</p>
                <small>{r[2]}</small>
              </FridgeObject>
            </li>
          ))}
        </ul>
      </div>
    </Wall>
  );
}
