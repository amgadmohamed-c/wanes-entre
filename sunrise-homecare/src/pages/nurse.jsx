import React, { useState } from 'react';
import { useApp } from '../store';
import { Avatar } from '../components/art';
import { Card, HD, PR, Badge, Row, Em, Stats, Chips, Bars, Spark, Glyph } from '../components/ui';
import { NURSE_ST, NURSE_SB, NURSE_SC, PTS, WEEK } from '../data';

/* ---------------- Today's visits ---------------- */
export function NurseVisits() {
  const { db, advanceVisit } = useApp();
  const done = db.VIS.filter((v) => v.st === 3).length;
  const next = db.VIS.find((v) => v.st < 3);
  const pts = db.VIS.map((_, i) => PTS[i % PTS.length]);
  const d = `M${pts.map((p) => p.join(' ')).join(' L')}`;

  return (
    <section className="pg on" id="nurse1">
      <div className="top rise">
        <div><small>Nurse Hana · Giza route</small><h1 className="serif">Today's <em>visits</em></h1></div>
        <div className="sp" />
        <Avatar o={db.providers[3]} size={52} />
      </div>

      <Stats
        cols={3}
        items={[
          { e: '📅', label: 'Visits today', value: db.VIS.length, bg: 'var(--lil)' },
          { e: '✅', label: 'Completed', value: done, bg: 'var(--te-soft)' },
          { e: '⏰', label: 'Next stop', value: next ? next.t : 'All done', bg: 'var(--go-soft)' },
        ]}
      />

      <div className="g2 rise" style={{ '--i': 2 }}>
        <Card className="f">
          <HD badge={<span className="star" style={{ background: 'var(--mi)', color: 'var(--te)' }}>Live</span>}>Visit list</HD>
          <div className="today" style={{ height: 'auto', flex: 1 }}>
            {db.VIS.map((v, i) => (
              <div className="qr" key={i}>
                <Avatar o={v.o} size={46} />
                <div style={{ flex: 1 }}>
                  <b>{v.n}{v.me ? ' ⭐' : ''}</b>
                  <small>{v.a} · {v.s} · {v.t} · {v.ad}</small>
                </div>
                <Badge style={{ background: NURSE_SC[v.st], color: 'var(--ink)' }}>{NURSE_SB[v.st]}</Badge>
                <button
                  className="ob"
                  style={{ background: v.st < 3 ? 'var(--vi)' : 'var(--line)', color: v.st < 3 ? '#fff' : 'var(--mut)' }}
                  disabled={v.st >= 3}
                  onClick={() => advanceVisit(i)}
                >
                  {NURSE_ST[v.st]}
                </button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="f" style={{ background: 'var(--mi)' }}>
          <HD>Route</HD>
          <svg viewBox="0 0 340 200" width="100%" style={{ background: 'var(--card)', borderRadius: 20, border: '2px solid var(--line)' }}>
            <path d={d} fill="none" stroke="var(--vi)" strokeWidth="4" strokeDasharray="8 8" strokeLinecap="round">
              <animate attributeName="stroke-dashoffset" from="32" to="0" dur="1.2s" repeatCount="indefinite" />
            </path>
            {db.VIS.map((v, i) => {
              const p = PTS[i % PTS.length];
              return (
                <g key={i}>
                  <circle cx={p[0]} cy={p[1]} r="14" fill={['var(--vi)', 'var(--go)', 'var(--te-2)', 'var(--te-2)'][v.st]} />
                  <text x={p[0]} y={p[1] + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">{i + 1}</text>
                </g>
              );
            })}
            <circle r="8" fill="var(--co)" stroke="#fff" strokeWidth="3">
              <animateMotion dur="6s" repeatCount="indefinite" path={d} />
            </circle>
          </svg>
          <div className="col" style={{ gap: 8 }}>
            {db.VIS.filter((v) => v.a >= 65 && v.st < 3).map((v, i) => (
              <Row key={i} art={<Em e="⚠️" size={40} />} title={`Elderly priority · ${v.n}`} sub={`${v.a} years · ${v.s} · ${v.t}`} />
            ))}
            {!db.VIS.some((v) => v.a >= 65 && v.st < 3) && <Row art={<Em e="🌿" size={40} />} title="No elderly stops left today" />}
          </div>
        </Card>
      </div>
    </section>
  );
}

/* ---------------- Record the visit ---------------- */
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
    <section className="pg on" id="nurse2">
      <div className="top rise">
        <div><small>Check-in · notes · vitals</small><h1 className="serif">Record the <em>visit</em></h1></div>
        <div className="sp" />
        <Avatar o={db.providers[3]} size={52} />
      </div>

      <div className="g2 rise" style={{ '--i': 1 }}>
        <Card className="f">
          <HD badge={<PR tone="c">CORE</PR>}>Record vitals</HD>
          <Chips options={db.VIS.map((x) => x.n.split(' ')[0])} value={v.n.split(' ')[0]} onPick={(name) => setNs({ v: db.VIS.findIndex((x) => x.n.split(' ')[0] === name) })} />
          <div className="g2" style={{ flex: 0 }}>
            <div>
              <small className="mono" style={{ color: 'var(--mut)' }}>TEMP °C</small>
              <div className="stp">
                <button onClick={() => setNs({ temp: +(NS.temp - 0.1).toFixed(1) })}>−</button>
                <b>{NS.temp}</b>
                <button onClick={() => setNs({ temp: +(NS.temp + 0.1).toFixed(1) })}>+</button>
              </div>
            </div>
            <div>
              <small className="mono" style={{ color: 'var(--mut)' }}>SUGAR mg/dL</small>
              <div className="stp">
                <button onClick={() => setNs({ sug: NS.sug - 5 })}>−</button>
                <b>{NS.sug}</b>
                <button onClick={() => setNs({ sug: NS.sug + 5 })}>+</button>
              </div>
            </div>
          </div>
          <small className="mono" style={{ color: 'var(--mut)' }}>BLOOD PRESSURE</small>
          <Chips options={['110/70', '120/80', '130/85', '150/95']} value={NS.bp} onPick={(bp) => setNs({ bp })} />
          <small className="mono" style={{ color: 'var(--mut)' }}>WOUND</small>
          <Chips options={['Clean', 'Slight redness', 'Needs doctor']} value={NS.wd} onPick={(wd) => setNs({ wd })} />
          <input
            className="in"
            style={{ flex: 0 }}
            placeholder="Short note for the family…"
            value={NS.note}
            onChange={(e) => setNs({ note: e.target.value })}
          />
          <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
            <button className="btn b-vi" style={{ flex: 1, justifyContent: 'center' }} onClick={saveVitals}>Save to case HC-1042</button>
            <button className="btn b-co" onClick={escalate}><Glyph e="🚩" size={18} /> Escalate</button>
          </div>
        </Card>

        <div className="col">
          <Card className="f" style={{ background: 'var(--lil)' }}>
            <div className="hd">
              <Avatar o={v.o} size={64} />
              <div><b style={{ fontSize: 18 }}>{v.n}, {v.a}</b><br /><small style={{ color: 'var(--mut)' }}>{v.s} · {v.ad}</small></div>
            </div>
            <Row art={<Em e="🩺" size={40} />} title="Conditions" sub={cnd} />
            {v.a >= 65 && <Row art={<Em e="⚠️" size={40} />} title="Elderly priority" sub="Check mobility and medicine intake" />}
            <Row art={<Em e="📝" size={40} />} title="Last note" sub={lastNote || 'No note yet'} />
          </Card>

          <Card className="f">
            <HD badge={<span className="star">{NS.ck.length}/5</span>}>Visit checklist</HD>
            <div className="bar"><i style={{ width: `${NS.ck.length * 20}%`, background: 'var(--te)' }} /></div>
            <Chips options={CK} value={NS.ck} multi onPick={toggleCheck} />
          </Card>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Incoming requests ---------------- */
export function NurseRequests() {
  const { db, setDb, acceptRequest, declineRequest, toast, emit } = useApp();
  const X = db.X;
  const total = db.REQ.reduce((a, r) => a + r.p, 0);

  const toggleDuty = () => setDb((d) => ({ ...d, X: { ...d.X, duty: d.X.duty ? 0 : 1 } }));
  const toggleSkill = (s) => setDb((d) => ({
    ...d,
    X: { ...d.X, sk: d.X.sk.includes(s) ? d.X.sk.filter((x) => x !== s) : [...d.X.sk, s] },
  }));

  return (
    <section className="pg on" id="nreq">
      <div className="top rise"><div><small>Nurse · new work</small><h1 className="serif">Incoming <em>requests</em></h1></div></div>
      <div className="pb rise" style={{ '--i': 1 }}>
        <Stats
          cols={3}
          items={[
            { e: '📥', label: 'Pending', value: db.REQ.length, bg: 'var(--go-soft)' },
            { e: '✅', label: 'Accepted today', value: X.nacc, bg: 'var(--te-soft)' },
            { e: '💰', label: 'Potential pay', value: `EGP ${total}`, bg: 'var(--lil)' },
          ]}
        />
        <div className="g2">
          <Card className="f">
            <HD badge={<PR tone="c">CORE</PR>}>Incoming requests</HD>
            <div className="ls">
              {db.REQ.length ? db.REQ.map((r, i) => (
                <Row
                  key={i}
                  art={<Avatar o={r.o} size={46} />}
                  title={`${r.n}, ${r.a}`}
                  sub={`${r.s} · ${r.t} · ${r.d} · EGP ${r.p}`}
                  right={(
                    <>
                      {r.hi ? <Badge tone="h">PRIORITY</Badge> : null}
                      <button className="ob" style={{ background: 'var(--mi)' }} onClick={() => acceptRequest(i)}>Accept</button>
                      <button className="ob" style={{ background: 'var(--red-soft)' }} onClick={() => declineRequest(i)}>Decline</button>
                    </>
                  )}
                />
              )) : <Row art={<Em e="🎉" />} title="All caught up" sub="New requests appear here" />}
            </div>
          </Card>
          <div className="col">
            <Card className="f">
              <HD>Duty status</HD>
              <button className={`btn ${X.duty ? 'b-co' : 'b-vi'}`} style={{ justifyContent: 'center', fontSize: 18 }} onClick={toggleDuty}>
                {X.duty ? <><span className="status-dot" /> On duty · tap to pause</> : <><span className="status-dot off" /> Off duty · tap to go on</>}
              </button>
              <div className="stp">
                <button onClick={() => setDb((d) => ({ ...d, X: { ...d.X, rad: Math.max(0, d.X.rad - 1) } }))}>−</button>
                <b>{X.rad} km</b>
                <button onClick={() => setDb((d) => ({ ...d, X: { ...d.X, rad: d.X.rad + 1 } }))}>+</button>
              </div>
              <small style={{ color: 'var(--mut)' }}>Service radius around Giza</small>
            </Card>
            <Card className="f" style={{ background: 'var(--lil)' }}>
              <HD>My skills</HD>
              <Chips options={['Wound care', 'Injections', 'Catheter', 'Elderly care', 'Vitals', 'IV drip']} value={X.sk} multi onPick={toggleSkill} />
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Shared patient chart ---------------- */
export function PatientChart({ role = 'nurse' }) {
  const { db, go, setDb, toast, giveMed } = useApp();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const list = db.PT.filter((p) => p.n.toLowerCase().includes(q.toLowerCase()));
  const p = db.PT[sel] || db.PT[0];
  const cn = p.n === 'Mona Said' ? 'Mona Said (you)' : p.n;

  const left = (
    <Card className="f">
      <HD>My patients</HD>
      <input className="in" style={{ flex: 0 }} placeholder="Search by name…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="ls">
        {list.length ? list.map((pt) => {
          const idx = db.PT.indexOf(pt);
          return (
            <Row
              key={pt.n}
              art={<Avatar o={pt.o} size={44} />}
              title={pt.n}
              sub={`${pt.a} · ${pt.c}`}
              right={pt.a >= 65 ? <Badge tone="h">ELDERLY</Badge> : null}
              style={idx === sel ? { borderColor: 'var(--vi)' } : undefined}
              onClick={() => setSel(idx)}
            />
          );
        }) : <small>No match</small>}
      </div>
    </Card>
  );

  const head = (
    <div className="hd">
      <Avatar o={p.o} size={72} />
      <div><b style={{ fontSize: 20 }}>{p.n}, {p.a}</b><br /><small style={{ color: 'var(--mut)' }}>{p.c} · allergies: {p.al}</small></div>
    </div>
  );

  const vit = (
    <div className="g2" style={{ flex: 0 }}>
      <div className="pp"><small className="mono" style={{ color: 'var(--mut)' }}>TEMP °C · last 5</small><Spark data={p.v} color="var(--co)" /></div>
      <div className="pp"><small className="mono" style={{ color: 'var(--mut)' }}>SUGAR · last 5</small><Spark data={p.g} color="var(--te-2)" /></div>
    </div>
  );

  if (role === 'nurse') {
    return (
      <div className="g2">
        {left}
        <Card className="f" style={{ background: 'var(--lil)' }}>
          <HD>Care plan</HD>
          {head}
          {vit}
          <b>Medicine today</b>
          <div className="ls">
            {p.m.map((m) => {
              const v = db.X.mg[p.n + m[0]] || 0;
              return (
                <Row
                  key={m[0]}
                  art={<Em e="💊" />}
                  title={m[0]}
                  sub={m[1]}
                  right={v ? (
                    <Badge tone={v === 1 ? 'n' : 'h'}>{v === 1 ? 'GIVEN' : 'MISSED'}</Badge>
                  ) : (
                    <>
                      <button className="ob" style={{ background: 'var(--mi)' }} onClick={() => giveMed(p.n, m[0], 1)}>Given</button>
                      <button className="ob" style={{ background: 'var(--red-soft)' }} onClick={() => giveMed(p.n, m[0], 2)}>Missed</button>
                    </>
                  )}
                />
              );
            })}
          </div>
          <b>Message the family</b>
          <Chips options={['Visit done, all well', 'Running 15 min late', 'Please call the doctor']} value="" onPick={(t) => toast(`Sent: ${t}`)} />
        </Card>
      </div>
    );
  }

  return (
    <div className="g2">
      {left}
      <Card className="f" style={{ background: 'var(--lil)' }}>
        <HD>Chart · {p.n}</HD>
        {head}
        {vit}
        <b>Current medicine</b>
        <div className="ls">
          {p.m.map((m) => <Row key={m[0]} art={<Em e="💊" />} title={m[0]} sub={m[1]} />)}
        </div>
        {p.n === 'Mona Said' && (
          <>
            <b>Latest nurse notes</b>
            <div className="ls">
              {db.NT.slice(0, 2).map((n, i) => <Row key={i} art={<Em e={n[3]} />} title={n[1]} sub={n[0]} />)}
            </div>
          </>
        )}
        <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
          <button className="btn b-co" style={{ flex: 1, justifyContent: 'center' }} onClick={() => { setDb((d) => ({ ...d, DP: { ...d.DP, pt: cn } })); go('doc2'); }}>
            New prescription
          </button>
          <button className="btn b-vi" onClick={() => { setDb((d) => ({ ...d, DP: { ...d.DP, pt: cn, t: ['CBC'] } })); go('doc2'); }}>Order test</button>
        </div>
      </Card>
    </div>
  );
}

export function NursePatients() {
  return (
    <section className="pg on" id="npat">
      <div className="top rise"><div><small>Nurse · my patients</small><h1 className="serif">Patient <em>care</em></h1></div></div>
      <div className="rise" style={{ '--i': 1 }}><PatientChart role="nurse" /></div>
    </section>
  );
}

/* ---------------- Schedule ---------------- */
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
    <section className="pg on" id="nsch">
      <div className="top rise"><div><small>Nurse · shifts and leave</small><h1 className="serif">My <em>schedule</em></h1></div></div>
      <div className="pb rise" style={{ '--i': 1 }}>
        <Stats
          cols={3}
          items={[
            { e: '🗓️', label: 'Shifts this week', value: count, bg: 'var(--lil)' },
            { e: '⏱️', label: 'Hours', value: count * 6, bg: 'var(--te-soft)' },
            { e: '💉', label: 'Visits booked', value: db.VIS.length, bg: 'var(--go-soft)' },
          ]}
        />
        <div className="g2">
          <Card className="f">
            <HD badge={<PR tone="i">STAFF</PR>}>Weekly shifts</HD>
            <div className="wk">
              {WEEK.map((d) => (
                <div key={d}>
                  {d}
                  {[0, 1].map((k) => (
                    <button key={k} className={(X.sh[d] || [0, 0])[k] ? 'on' : ''} onClick={() => toggleShift(d, k)}>
                      {k ? <>Evening<br />2–8</> : <>Morning<br />8–2</>}
                    </button>
                  ))}
                </div>
              ))}
            </div>
            <small style={{ color: 'var(--mut)' }}>Tap a block to add or remove a shift. Admin sees changes.</small>
          </Card>
          <div className="col">
            <Card className="f">
              <HD>Today in order</HD>
              <div className="ls">
                {db.VIS.map((v, i) => (
                  <Row
                    key={i}
                    art={<Avatar o={v.o} size={40} />}
                    title={`${v.t} · ${v.n}`}
                    sub={`${v.s} · ${v.ad}`}
                    right={<Badge tone={v.st === 3 ? 'n' : 'h'}>{NURSE_SB[v.st]}</Badge>}
                  />
                ))}
              </div>
            </Card>
            <Card className="f" style={{ background: 'var(--lil)' }}>
              <HD>Request time off</HD>
              <Chips options={WEEK} value={X.lv} multi onPick={(d) => setDb((s) => ({ ...s, X: { ...s.X, lv: s.X.lv.includes(d) ? s.X.lv.filter((x) => x !== d) : [...s.X.lv, d] } }))} />
              <button className="btn b-vi" style={{ justifyContent: 'center' }} onClick={() => requestLeave(X.lv)}>Send request</button>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Earnings ---------------- */
export function NurseEarnings() {
  const { db } = useApp();
  const dn = db.VIS.filter((v) => v.st === 3).length;
  const days = [320, 450, 280, 510, 390, 0, 150 * dn];
  const tot = days.reduce((a, b) => a + b, 0);

  return (
    <section className="pg on" id="nearn">
      <div className="top rise"><div><small>Nurse · pay and reviews</small><h1 className="serif">My <em>earnings</em></h1></div></div>
      <div className="pb rise" style={{ '--i': 1 }}>
        <Stats
          items={[
            { e: '💰', label: 'This week', value: `EGP ${tot}`, bg: 'var(--te-soft)' },
            { e: '💉', label: 'Visits', value: 17 + dn, bg: 'var(--lil)' },
            { e: '⭐', label: 'Rating', value: '4.9', bg: 'var(--go-soft)' },
            { e: '🎁', label: 'Tips', value: 'EGP 85', bg: 'var(--red-soft)' },
          ]}
        />
        <div className="g2">
          <Card className="f">
            <HD>Earnings by day</HD>
            <Bars data={days} labels={['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Today']} color="var(--te)" />
          </Card>
          <div className="col">
            <Card className="f">
              <HD>Payouts</HD>
              <div className="ls">
                <Row art={<Em e="💳" />} title="Paid · last week" sub="EGP 2,150" right={<Badge tone="n">PAID</Badge>} />
                <Row art={<Em e="💳" />} title="Pending · this week" sub={`EGP ${tot}`} right={<Badge tone="h">PENDING</Badge>} />
              </div>
            </Card>
            <Card className="f" style={{ background: 'var(--lil)' }}>
              <HD>Family reviews</HD>
              <div className="ls">
                {[
                  ["Layla's daughter", 'Kind and on time. Mama felt safe.'],
                  ['Omar', 'Explained everything clearly.'],
                  ['Hoda', 'Gentle with the wound. Thank you!'],
                ].map((r) => (
                  <Row key={r[0]} art={<Em e="⭐" />} title={`${r[0]} · 5/5`} sub={r[1]} />
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
