import React from 'react';
import { useApp } from '../store';
import { Avatar } from '../components/art';
import { Card, HD, PR, Badge, Row, Em, Stats, Chips, Bars, HBars, RangeBar } from '../components/ui';
import { OUT, TPL, SLOTS } from '../data';
import { PatientChart } from './nurse';

/* ---------------- Consult queue ---------------- */
export function DoctorQueue() {
  const { db, go, setDb, acceptPatient, docMsg, finishConsult } = useApp();
  const waiting = db.CS.filter((c) => c[4] === 2 && !db.DS.fin.includes(c[0]));
  const cur = db.DS.cur ? db.CS.find((c) => c[0] === db.DS.cur) : null;
  const msgs = cur ? (db.DS.msg[cur[0]] || []) : [];
  const seen = db.DS.seen.length + db.DS.fin.length;

  return (
    <section className="pg on" id="doc1">
      <div className="top rise">
        <div><small>Dr. Neblo · online now</small><h1 className="serif">Consult <em>queue</em></h1></div>
        <div className="sp" />
        <Avatar o={db.providers[0]} size={52} />
      </div>

      <Stats
        cols={3}
        items={[
          { e: '⏳', label: 'Waiting now', value: waiting.length, bg: 'var(--go-soft)' },
          { e: '✅', label: 'Seen today', value: seen, bg: 'var(--te-soft)' },
          { e: '⚡', label: 'Average wait', value: '4 min', bg: 'var(--lil)' },
        ]}
      />

      <div className="g2 rise" style={{ '--i': 2 }}>
        <Card className="f">
          <HD badge={<PR tone="c">CORE</PR>}>Waiting patients</HD>
          <div className="today" style={{ height: 'auto', flex: 1 }}>
            {waiting.map((c, i) => (
              <div className="qr" key={i}>
                <Avatar o={c[5]} size={46} />
                <div style={{ flex: 1 }}>
                  <b>{c[0]}</b>
                  <small>{c[1]} · {c[2]} · waiting {i * 3 + 2} min</small>
                </div>
                <Badge tone={c[3] ? 'h' : 'n'}>{c[3] ? 'PRIORITY' : 'NORMAL'}</Badge>
                <button className="ob" style={{ background: 'var(--vi)', color: '#fff' }} onClick={() => acceptPatient(c[0])}>
                  {db.DS.cur === c[0] ? 'Open' : 'Accept'}
                </button>
              </div>
            ))}
            {!waiting.length && <Row art={<Em e="☕" size={40} />} title="Queue is clear. Take a break." />}
            {db.DS.seen.concat(db.DS.fin.map((n) => [n, 'Consult finished'])).slice(-3).map((x, i) => (
              <div className="qr" key={`s${i}`} style={{ opacity: 0.75 }}>
                <Em e="✅" size={40} />
                <div><b>{x[0]}</b><small>{x[1]} · seen</small></div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="f" style={{ background: 'var(--lil)' }}>
          {cur ? (
            <>
              <div className="hd">
                <Avatar o={cur[5]} size={72} />
                <div><b style={{ fontSize: 20 }}>{cur[0]}</b><br /><small style={{ color: 'var(--mut)' }}>{cur[1]} years · {cur[2]}</small></div>
                <div className="sp" />
                <Badge tone={cur[3] ? 'h' : 'n'}>{cur[3] ? 'PRIORITY' : 'NORMAL'}</Badge>
              </div>
              <Row art={<Em e="🧭" size={40} />} title={`Triage: ${OUT[cur[4]][0]}`} sub="AI suggestion · agent can override" />
              <div className="chat" style={{ minHeight: 120 }}>
                <div className="m p" style={{ animation: 'none', background: 'var(--card)', color: 'var(--ink)' }}>
                  Hello doctor, I have {cur[2].toLowerCase()}.
                </div>
                {msgs.map((m, i) => (
                  <div key={i} className="m d" style={i < msgs.length - 1 ? { animation: 'none' } : undefined}>{m[1]}</div>
                ))}
              </div>
              <Chips
                options={['Any allergies?', 'Rest and drink water', 'I will prescribe now']}
                value=""
                onPick={docMsg}
              />
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  className="btn b-co"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => { setDb((d) => ({ ...d, DP: { ...d.DP, pt: cur[0] } })); go('doc2'); }}
                >
                  Write prescription →
                </button>
                <button className="btn b-vi" onClick={finishConsult}>Finish</button>
              </div>
            </>
          ) : (
            <>
              <div style={{ textAlign: 'center', padding: 20 }} className="fl"><Avatar o={db.providers[0]} size={120} /></div>
              <h3 className="serif" style={{ textAlign: 'center' }}>{waiting.length ? 'Ready for the next patient' : 'All caught up'}</h3>
              <small style={{ textAlign: 'center', color: 'var(--mut)' }}>
                {waiting.length
                  ? 'Accept a patient from the queue to start the consult.'
                  : 'New patients appear when triage routes them to a doctor.'}
              </small>
            </>
          )}
        </Card>
      </div>
    </section>
  );
}

/* ---------------- Prescribe ---------------- */
export function DoctorPrescribe() {
  const { db, setDb, go, sendRx } = useApp();
  const DP = db.DP;
  const pt = DP.pt || db.CS[0][0];
  const caseRow = db.CS.find((x) => x[0] === pt);
  const count = DP.d.length + DP.t.length + DP.r.length;

  const toggle = (k, v) => setDb((d) => {
    const arr = d.DP[k];
    const next = arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
    return { ...d, DP: { ...d.DP, [k]: next } };
  });

  return (
    <section className="pg on" id="doc2">
      <div className="top rise">
        <div><small>Prescriptions · test orders · remarks</small><h1 className="serif">Write the <em>plan</em></h1></div>
        <div className="sp" />
        <Avatar o={db.providers[0]} size={52} />
      </div>

      <div className="g2 rise" style={{ '--i': 1 }}>
        <Card className="f">
          <HD badge={<PR tone="c">CORE</PR>}>New prescription</HD>
          <small className="mono" style={{ color: 'var(--mut)' }}>PATIENT</small>
          <Chips options={db.CS.map((x) => x[0])} value={pt} onPick={(v) => setDb((d) => ({ ...d, DP: { ...d.DP, pt: v } }))} />
          <small className="mono" style={{ color: 'var(--mut)' }}>QUICK TEMPLATES</small>
          <Chips
            options={Object.keys(TPL)}
            value=""
            onPick={(k) => setDb((d) => ({ ...d, DP: { ...d.DP, d: [...TPL[k].d], t: [...TPL[k].t], r: [] } }))}
          />
          <small className="mono" style={{ color: 'var(--mut)' }}>MEDICINE</small>
          <Chips options={['Amoxicillin 500 mg', 'Paracetamol 1 g', 'Vitamin D3', 'Metformin 500 mg']} value={DP.d} multi onPick={(v) => toggle('d', v)} />
          <small className="mono" style={{ color: 'var(--mut)' }}>TEST REQUESTS</small>
          <Chips options={['CBC', 'HbA1c', 'Lipid profile', 'Vitamin D']} value={DP.t} multi onPick={(v) => toggle('t', v)} />
          <small className="mono" style={{ color: 'var(--mut)' }}>REMARKS AND PAPERS</small>
          <Chips options={['Insurance remark', 'Sick leave 3 days', 'Referral form']} value={DP.r} multi onPick={(v) => toggle('r', v)} />
          <button className="btn b-co" style={{ justifyContent: 'center', marginTop: 'auto' }} onClick={sendRx}>
            Sign and send · {count} items
          </button>
        </Card>

        <div className="col">
          <Card className="f" style={{ background: 'var(--go-soft)', color: 'var(--ink)' }}>
            <HD>Issued today</HD>
            <div className="today" style={{ height: 'auto' }}>
              {db.D_RX.map((r, i) => (
                <div className="qr" key={i}>
                  <Em e="💊" size={40} />
                  <div style={{ flex: 1 }}><b>{r[0]}</b><small>{r[1]}</small></div>
                  <Badge tone="n">{r[2]}</Badge>
                </div>
              ))}
            </div>
          </Card>
          <Card className="f">
            <h3 className="serif">{pt.replace(' (you)', '')}</h3>
            <Row
              art={<Em e="📋" size={40} />}
              title="Test results"
              sub={pt.includes('you') ? 'CBC normal · sugar 126 mg/dL' : 'No recent results'}
            />
            <Row
              art={<Em e="💬" size={40} />}
              title="Triage answers"
              sub={caseRow ? caseRow[2] : 'No triage case yet'}
            />
            <button className="btn b-vi" style={{ justifyContent: 'center' }} onClick={() => go('doc1')}>Back to queue</button>
          </Card>
        </div>
      </div>
    </section>
  );
}

export function DoctorPatients() {
  return (
    <section className="pg on" id="dpat">
      <div className="top rise"><div><small>Doctor · charts</small><h1 className="serif">Patient <em>charts</em></h1></div></div>
      <div className="rise" style={{ '--i': 1 }}><PatientChart role="doctor" /></div>
    </section>
  );
}

/* ---------------- Calendar ---------------- */
export function DoctorAppointments() {
  const { db, setDb, startAppt, cancelAppt } = useApp();
  const X = db.X;
  const icons = { Online: '💬', Clinic: '🏥', 'Home visit': '🏠' };
  const next = db.APP.find((a) => a.st < 2);

  return (
    <section className="pg on" id="dapp">
      <div className="top rise"><div><small>Doctor · calendar</small><h1 className="serif">Today's <em>appointments</em></h1></div></div>
      <div className="pb rise" style={{ '--i': 1 }}>
        <Stats
          cols={3}
          items={[
            { e: '📅', label: 'Appointments', value: db.APP.length, bg: 'var(--lil)' },
            { e: '🟢', label: 'Status', value: X.on ? 'Online' : 'Offline', bg: 'var(--te-soft)' },
            { e: '⏰', label: 'Next', value: next ? next.t : 'None', bg: 'var(--go-soft)' },
          ]}
        />
        <div className="g2">
          <Card className="f">
            <HD badge={<PR tone="i">IMPORTANT</PR>}>Today</HD>
            <div className="ls">
              {db.APP.length ? db.APP.map((a, i) => (
                <Row
                  key={i}
                  art={<Em e={icons[a.k]} />}
                  title={`${a.t} · ${a.n.replace(' (you)', '')}`}
                  sub={a.k + (a.me ? ' · from your case' : '')}
                  right={a.st === 2 ? <Badge tone="n">DONE</Badge> : (
                    <>
                      <button className="ob" style={{ background: 'var(--vi)', color: '#fff' }} onClick={() => startAppt(i)}>{a.st ? 'Finish' : 'Start'}</button>
                      <button className="ob" style={{ background: 'var(--red-soft)' }} onClick={() => cancelAppt(i)}>Cancel</button>
                    </>
                  )}
                />
              )) : <Row art={<Em e="🌿" />} title="Nothing booked" sub="Patients book from the Care tab" />}
            </div>
          </Card>
          <div className="col">
            <Card className="f">
              <HD>Availability</HD>
              <button
                className={`btn ${X.on ? 'b-co' : 'b-vi'}`}
                style={{ justifyContent: 'center' }}
                onClick={() => setDb((d) => ({ ...d, X: { ...d.X, on: d.X.on ? 0 : 1 } }))}
              >
                {X.on ? <><span className="status-dot" /> Online for consults</> : <><span className="status-dot off" /> Offline</>}
              </button>
              <small className="mono" style={{ color: 'var(--mut)' }}>OPEN SLOTS</small>
              <Chips
                options={SLOTS}
                value={X.sl}
                multi
                onPick={(v) => setDb((d) => ({ ...d, X: { ...d.X, sl: d.X.sl.includes(v) ? d.X.sl.filter((x) => x !== v) : [...d.X.sl, v] } }))}
              />
            </Card>
            <Card className="f" style={{ background: 'var(--lil)' }}>
              <HD>Clinic</HD>
              <Row art={<Em e="🏥" />} title="WANES Clinic · Giza" sub="Sat to Tue · 6 pm to 9 pm" />
              <Row art={<Em e="🏠" />} title="Home visits" sub="Within 10 km · EGP 300" />
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Lab results ---------------- */
export function DoctorResults() {
  const { db, setDb, sendResults } = useApp();
  const rs = db.X.rs < db.RESU.length ? db.X.rs : 0;
  const r0 = db.RESU[rs] || db.RESU[0];
  const abnormal = db.RESU.filter((r) => r.rows.some((x) => x[1] < x[2] || x[1] > x[3])).length;

  return (
    <section className="pg on" id="dres">
      <div className="top rise"><div><small>Doctor · lab inbox</small><h1 className="serif">Lab <em>results</em></h1></div></div>
      <div className="pb rise" style={{ '--i': 1 }}>
        <Stats
          cols={3}
          items={[
            { e: '🧪', label: 'Waiting review', value: db.RESU.filter((r) => !r.st).length, bg: 'var(--go-soft)' },
            { e: '⚠️', label: 'Abnormal', value: abnormal, bg: 'var(--red-soft)' },
            { e: '✅', label: 'Reviewed', value: db.RESU.filter((r) => r.st).length, bg: 'var(--te-soft)' },
          ]}
        />
        <div className="g2">
          <Card className="f">
            <HD>Lab inbox</HD>
            <div className="ls">
              {db.RESU.map((r, i) => (
                <Row
                  key={i}
                  art={<Em e="🧪" />}
                  title={`${r.pt.replace(' (you)', '')} · ${r.test}`}
                  sub={r.rows.some((x) => x[1] < x[2] || x[1] > x[3]) ? 'Needs attention' : 'In range'}
                  style={i === rs ? { borderColor: 'var(--vi)' } : undefined}
                  onClick={() => setDb((d) => ({ ...d, X: { ...d.X, rs: i } }))}
                  right={r.st ? <Badge tone="n">REVIEWED</Badge> : <Badge tone="h">NEW</Badge>}
                />
              ))}
            </div>
          </Card>
          <Card className="f" style={{ background: 'var(--lil)' }}>
            <HD>{`${r0.test} · ${r0.pt.replace(' (you)', '')}`}</HD>
            {r0.rows.map((r, i) => (
              <div key={i}>
                <div className="ln" style={{ border: 0, padding: 0 }}>
                  <span>{r[0]}</span>
                  <b style={{ color: r[1] < r[2] || r[1] > r[3] ? 'var(--red)' : 'var(--te)' }}>
                    {r[1]} {r[4]} {r[1] > r[3] ? '· high' : r[1] < r[2] ? '· low' : '· normal'}
                  </b>
                </div>
                <RangeBar value={r[1]} lo={r[2]} hi={r[3]} />
                <small style={{ color: 'var(--mut)' }}>Normal {r[2]} to {r[3]}</small>
              </div>
            ))}
            <b>Comment</b>
            <Chips
              options={['Normal, no action', 'Repeat in 3 months', 'Adjust medicine', 'Come to clinic']}
              value={db.X.rc}
              multi
              onPick={(v) => setDb((d) => ({ ...d, X: { ...d.X, rc: d.X.rc.includes(v) ? d.X.rc.filter((x) => x !== v) : [...d.X.rc, v] } }))}
            />
            {r0.st ? (
              <div className="stamp" style={{ alignSelf: 'flex-start', fontSize: 26 }}>Sent</div>
            ) : (
              <button className="btn b-co" style={{ justifyContent: 'center', marginTop: 'auto' }} onClick={sendResults}>Send to patient</button>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Paperwork ---------------- */
export function DoctorPapers() {
  const { db, setDb, signPaper } = useApp();
  const ps = db.X.ps < db.PAP.length ? db.X.ps : 0;
  const p0 = db.PAP[ps] || db.PAP[0];

  return (
    <section className="pg on" id="dpap">
      <div className="top rise"><div><small>Doctor · sign and approve</small><h1 className="serif">Paperwork <em>to sign</em></h1></div></div>
      <div className="pb rise" style={{ '--i': 1 }}>
        <Stats
          cols={3}
          items={[
            { e: '✍️', label: 'To sign', value: db.PAP.filter((p) => !p.st).length, bg: 'var(--go-soft)' },
            { e: '✅', label: 'Signed', value: db.PAP.filter((p) => p.st === 1).length, bg: 'var(--te-soft)' },
            { e: '✕', label: 'Rejected', value: db.PAP.filter((p) => p.st === 2).length, bg: 'var(--red-soft)' },
          ]}
        />
        <div className="g2">
          <Card className="f">
            <HD badge={<PR tone="s">SUPPORTING</PR>}>Paperwork queue</HD>
            <div className="ls">
              {db.PAP.map((p, i) => (
                <Row
                  key={i}
                  art={<Em e="📄" />}
                  title={p.ty}
                  sub={p.pt.replace(' (you)', '')}
                  style={i === ps ? { borderColor: 'var(--vi)' } : undefined}
                  onClick={() => setDb((d) => ({ ...d, X: { ...d.X, ps: i } }))}
                  right={p.st ? <Badge tone={p.st === 1 ? 'n' : 'h'}>{p.st === 1 ? 'SIGNED' : 'REJECTED'}</Badge> : <Badge tone="h">PENDING</Badge>}
                />
              ))}
            </div>
          </Card>
          <div className="col">
            <Card className="f" style={{ background: 'var(--lil)' }}>
              <HD>Preview</HD>
              <div className="pp" style={{ background: '#fff', color: 'var(--ink)' }}>
                <b className="serif">{p0.ty}</b>
                <small>Patient: {p0.pt.replace(' (you)', '')}</small>
                {Array.from({ length: 7 }).map((_, i) => <i key={i} />)}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  {p0.st === 1 ? (
                    <div className="stamp" style={{ fontSize: 26 }}>Signed</div>
                  ) : p0.st === 2 ? (
                    <div className="stamp" style={{ fontSize: 26, color: 'var(--red)', borderColor: 'var(--red)' }}>Rejected</div>
                  ) : (
                    <small>Signature here ✍️</small>
                  )}
                </div>
              </div>
              {!p0.st && (
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn b-co" style={{ flex: 1, justifyContent: 'center' }} onClick={() => signPaper(ps, true)}>Sign</button>
                  <button className="btn b-vi" onClick={() => signPaper(ps, false)}>Reject</button>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Insights ---------------- */
export function DoctorInsights() {
  const { db } = useApp();
  const seen = db.DS.seen.length + db.DS.fin.length;

  return (
    <section className="pg on" id="dins">
      <div className="top rise"><div><small>Doctor · performance</small><h1 className="serif">My <em>insights</em></h1></div></div>
      <div className="pb rise" style={{ '--i': 1 }}>
        <Stats
          items={[
            { e: '🩺', label: 'Consults this week', value: 31 + seen, bg: 'var(--lil)' },
            { e: '⭐', label: 'Rating', value: '4.9', bg: 'var(--go-soft)' },
            { e: '⏱️', label: 'Average consult', value: '11 min', bg: 'var(--te-soft)' },
            { e: '🔁', label: 'Follow-ups', value: 9, bg: 'var(--red-soft)' },
          ]}
        />
        <div className="g2">
          <Card className="f">
            <HD>Consults per day</HD>
            <Bars data={[5, 7, 4, 6, 5, 3, seen + 2]} labels={['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Today']} color="var(--co)" />
          </Card>
          <div className="col">
            <Card className="f">
              <HD>Top conditions</HD>
              <HBars
                items={[['Fever', 9], ['Blood pressure', 7], ['Diabetes', 6], ['Wounds', 4]]}
                colors={['var(--vi)', 'var(--te)', 'var(--co)', 'var(--go)']}
              />
            </Card>
            <Card className="f" style={{ background: 'var(--lil)' }}>
              <HD>What patients say</HD>
              <div className="ls">
                {[
                  ['Quick and clear', 'Dr. Neblo explained my medicine well.'],
                  ['Very kind', 'Booked a follow-up in one tap.'],
                ].map((r) => <Row key={r[0]} art={<Em e="⭐" />} title={r[0]} sub={r[1]} />)}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
