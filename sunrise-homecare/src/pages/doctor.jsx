import React from 'react';
import { useApp } from '../store';
import { Avatar, Icon } from '../components/art';
import { FridgeObject, Envelope } from '../components/fridge';
import {
  Wall, WallHead, DoorPanel, Paper, Ledger, LedgerRow, Seg, Ticks, Stamp, Tally, PenBars, Pad, CardStack, WallCalendar, Clipboard,
} from '../components/fridge-more';
import { OUT, TPL, SLOTS } from '../data';
import { PatientChart } from './nurse';

const clean = (n) => n.replace(' (you)', '');
const first = (n) => clean(n).split(' ')[0];
const isMorning = () => new Date().getHours() < 12;

/* ---------------- Consult queue: a stack of appointment cards + the consult pad ---------------- */
export function DoctorQueue() {
  const { db, go, setDb, acceptPatient, docMsg, finishConsult } = useApp();
  const waiting = db.CS.filter((c) => c[4] === 2 && !db.DS.fin.includes(c[0]));
  const cur = db.DS.cur ? db.CS.find((c) => c[0] === db.DS.cur) : null;
  const msgs = cur ? (db.DS.msg[cur[0]] || []) : [];
  const seenNames = db.DS.seen.map((s) => s[0]).concat(db.DS.fin.map(clean));
  const top = waiting[0];
  const rest = waiting.slice(1);
  const longest = waiting.length ? (waiting.length - 1) * 3 + 2 : 0;

  const line = waiting.length
    ? `${waiting.length} ${waiting.length === 1 ? 'patient is' : 'patients are'} waiting, the longest for ${longest} minutes. You have seen ${seenNames.length} today.`
    : `The waiting room is empty. You have seen ${seenNames.length} patients today.`;

  return (
    <Wall id="doc1" labelledBy="doc-hello" className="wall-doctor">
      <DoorPanel
        id="doc-hello"
        className="w-12"
        ar={isMorning() ? 'صباح الخير يا دكتورة نور' : 'مساء الخير يا دكتورة نور'}
        hello={`${isMorning() ? 'Good morning' : 'Good evening'}, Dr. Nour.`}
        line={line}
      />

      <div className="w-5 q-col">
        <h2 className="wall-h2">Waiting room</h2>
        {top ? (
          <CardStack depth={rest.length}>
            <FridgeObject tilt={-0.6} className="fr-appt">
              <div className="ap-who">
                <Avatar o={top[5]} size={56} />
                <div>
                  <b>{clean(top[0])}</b>
                  <small>{top[1]} years · {top[2]}</small>
                </div>
              </div>
              <p className="ap-meta">
                <span>Waiting 2 min</span>
                {top[3] ? <span className="wl-status is-warn">Priority</span> : null}
              </p>
              {db.DS.cur === top[0] ? (
                <span className="ap-now">In consult now</span>
              ) : (
                <button type="button" className="wl-btn" onClick={() => acceptPatient(top[0])}>Accept {first(top[0])}</button>
              )}
            </FridgeObject>
          </CardStack>
        ) : (
          <Paper tilt={-0.5} className="q-empty">
            <p className="hand sh-big">Queue is clear</p>
            <p className="obj-sub">New patients appear here when triage routes them to a doctor.</p>
          </Paper>
        )}

        {rest.length > 0 && (
          <ol className="ap-next" aria-label="Also waiting">
            {rest.map((c, i) => (
              <li key={c[0]}>
                <Avatar o={c[5]} size={36} />
                <span><b>{clean(c[0])}</b><small>{c[1]} · {c[2]} · {(i + 1) * 3 + 2} min</small></span>
                {c[3] ? <span className="wl-status is-warn">Priority</span> : <span />}
                <button type="button" className="fr-link" onClick={() => acceptPatient(c[0])}>
                  {db.DS.cur === c[0] ? 'Open' : 'Accept'}
                </button>
              </li>
            ))}
          </ol>
        )}
        {seenNames.length > 0 && <p className="q-seen">Seen today: {seenNames.slice(-4).join(', ').replace(/\.$/, '')}.</p>}
      </div>

      <Pad mark="℞" tilt={0.5} className="w-7 consult-pad">
        {cur ? (
          <>
            <header className="pad-head">
              <Avatar o={cur[5]} size={56} />
              <div>
                <h2 className="obj-title">{clean(cur[0])}</h2>
                <p className="obj-sub">{cur[1]} years · {cur[2]}</p>
              </div>
              {cur[3] ? <span className="wl-status is-warn">Priority</span> : null}
            </header>
            <p className="pad-triage"><Icon name="map" size={16} /> Triage suggested {OUT[cur[4]][0].toLowerCase()}. You can override it.</p>
            <ol className="pad-chat" aria-live="polite">
              <li className="is-pt"><small>{first(cur[0])}</small>Hello doctor, I have {cur[2].toLowerCase()}.</li>
              {msgs.map((m, i) => <li key={i} className="is-dr"><small>You</small>{m[1]}</li>)}
            </ol>
            <div className="pad-replies" role="group" aria-label="Quick replies">
              {['Any allergies?', 'Rest and drink water', 'I will prescribe now'].map((t) => (
                <button key={t} type="button" className="fr-quiet is-small" onClick={() => docMsg(t)}>{t}</button>
              ))}
            </div>
            <div className="sh-foot">
              <button
                type="button"
                className="wl-btn"
                onClick={() => { setDb((d) => ({ ...d, DP: { ...d.DP, pt: cur[0] } })); go('doc2'); }}
              >
                Write prescription
              </button>
              <button type="button" className="fr-quiet" onClick={finishConsult}>Finish consult</button>
            </div>
          </>
        ) : (
          <div className="pad-empty">
            <p className="hand sh-big">{waiting.length ? `Next: ${first(top[0])}` : 'All caught up'}</p>
            <p className="obj-sub">
              {waiting.length ? 'Accept a patient and their consult opens on this pad.' : 'New patients appear when triage routes them to a doctor.'}
            </p>
            {top && (
              <ul className="ruled">
                <li><span>Complaint</span><b>{top[2]}</b></li>
                <li><span>Age</span><b>{top[1]} years</b></li>
                <li><span>Triage</span><b>{OUT[top[4]][0]}, {OUT[top[4]][3].toLowerCase()}</b></li>
              </ul>
            )}
          </div>
        )}
      </Pad>
    </Wall>
  );
}

/* ---------------- Prescribe: the Rx pad ---------------- */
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
    <Wall id="doc2" labelledBy="rx-title" className="wall-doctor">
      <WallHead id="rx-title" title="Write the plan" sub="Medicine, tests and papers go out together, signed once." />

      <Pad mark="℞" tilt={-0.4} className="w-7 rx-pad">
        <header className="rx-top">
          <b>Dr. Nour Adel</b>
          <small>Internal medicine · WANES Clinic, Giza</small>
        </header>
        <label className="rx-for">
          <span>For</span>
          <select value={pt} onChange={(e) => setDb((d) => ({ ...d, DP: { ...d.DP, pt: e.target.value } }))}>
            {db.CS.map((x) => <option key={x[0]} value={x[0]}>{clean(x[0])}</option>)}
          </select>
        </label>
        <div className="rx-tpl" role="group" aria-label="Start from a template">
          <span>Start from</span>
          {Object.keys(TPL).map((k) => (
            <button key={k} type="button" className="fr-quiet is-small" onClick={() => setDb((d) => ({ ...d, DP: { ...d.DP, d: [...TPL[k].d], t: [...TPL[k].t], r: [] } }))}>
              {k}
            </button>
          ))}
        </div>
        <div className="rx-groups">
          <section><h3 className="rx-h">Medicine</h3><Ticks label="Medicine" options={['Amoxicillin 500 mg', 'Paracetamol 1 g', 'Vitamin D3', 'Metformin 500 mg']} value={DP.d} onToggle={(v) => toggle('d', v)} /></section>
          <section><h3 className="rx-h">Tests</h3><Ticks label="Tests" options={['CBC', 'HbA1c', 'Lipid profile', 'Vitamin D']} value={DP.t} onToggle={(v) => toggle('t', v)} /></section>
          <section><h3 className="rx-h">Papers</h3><Ticks label="Papers" options={['Insurance remark', 'Sick leave 3 days', 'Referral form']} value={DP.r} onToggle={(v) => toggle('r', v)} /></section>
        </div>
        <div className="sh-foot rx-sign">
          <span className="rx-line"><span className="hand">Nour Adel</span><small>Signature</small></span>
          <button type="button" className="wl-btn" disabled={!count} onClick={sendRx}>
            {count ? `Sign and send ${count} ${count === 1 ? 'item' : 'items'}` : 'Tick something to send'}
          </button>
        </div>
      </Pad>

      <div className="w-5 stack-col">
        <Paper tilt={0.6} title={clean(pt)} sub={caseRow ? `${caseRow[1]} years` : 'No triage case yet'}>
          <ul className="ruled">
            <li><span>Triage answers</span><b>{caseRow ? caseRow[2] : 'None yet'}</b></li>
            <li><span>Test results</span><b>{pt.includes('you') ? 'CBC normal · sugar 126 mg/dL' : 'No recent results'}</b></li>
          </ul>
          <button type="button" className="fr-link" onClick={() => go('doc1')}>Back to the queue</button>
        </Paper>
        <Ledger
          hold="clip"
          tilt={-0.4}
          title="Issued today"
          cols="minmax(0,1fr) auto"
          empty="Nothing issued yet today."
        >
          {db.D_RX.map((r, i) => (
            <LedgerRow key={i}>
              <span className="lg-main"><b>{clean(r[0])}</b><small>{r[1]}</small></span>
              <span className={`wl-status ${r[2] === 'Delivered' ? 'is-ok' : 'is-mut'}`}>{r[2]}</span>
            </LedgerRow>
          ))}
        </Ledger>
      </div>
    </Wall>
  );
}

export function DoctorPatients() {
  return (
    <Wall id="dpat" labelledBy="dpat-title" className="wall-doctor">
      <WallHead id="dpat-title" title="Patient charts" sub="Pick a name on the list to open their chart." />
      <PatientChart role="doctor" />
    </Wall>
  );
}

/* ---------------- Calendar: a wall calendar sheet ---------------- */
export function DoctorAppointments() {
  const { db, setDb, startAppt, cancelAppt } = useApp();
  const X = db.X;
  const now = new Date();
  const next = db.APP.find((a) => a.st < 2);

  return (
    <Wall id="dapp" labelledBy="dapp-title" className="wall-doctor">
      <WallHead
        id="dapp-title"
        title="Today's appointments"
        sub={next ? `${db.APP.length} booked. Next at ${next.t} with ${clean(next.n)}.` : `${db.APP.length ? 'All done for today.' : 'Nothing booked today.'}`}
      />

      <WallCalendar
        className="w-7"
        tilt={-0.3}
        day={now.getDate()}
        weekday={now.toLocaleDateString('en-GB', { weekday: 'long' })}
        month={now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
      >
        {db.APP.length ? (
          <ol className="cal-rows">
            {db.APP.map((a, i) => (
              <li key={i} className={a.st === 2 ? 'is-done' : ''}>
                <time>{a.t}</time>
                <span className="cal-what">
                  <b>{clean(a.n)}</b>
                  <small>{a.k}{a.me ? ' · from your case' : ''}</small>
                </span>
                {a.st === 2 ? (
                  <span className="wl-status is-ok">Done</span>
                ) : (
                  <span className="cal-acts">
                    <button type="button" className={a.st ? 'wl-btn is-small' : 'fr-quiet is-small'} onClick={() => startAppt(i)}>{a.st ? 'Finish' : 'Start'}</button>
                    <button type="button" className="wl-plain" onClick={() => cancelAppt(i)}>Cancel</button>
                  </span>
                )}
              </li>
            ))}
          </ol>
        ) : <p className="lg-empty">Nothing booked. Patients book from the Care tab.</p>}
      </WallCalendar>

      <div className="w-5 stack-col">
        <Paper tilt={0.6} title="Availability" sub="Patients can book you while you are online.">
          <Seg
            label="Availability"
            options={[['on', 'Online'], ['off', 'Offline']]}
            value={X.on ? 'on' : 'off'}
            onChange={(v) => setDb((d) => ({ ...d, X: { ...d.X, on: v === 'on' ? 1 : 0 } }))}
          />
          <h3 className="rx-h">Open slots tonight</h3>
          <Ticks
            label="Open slots"
            className="is-row"
            options={SLOTS}
            value={X.sl}
            onToggle={(v) => setDb((d) => ({ ...d, X: { ...d.X, sl: d.X.sl.includes(v) ? d.X.sl.filter((x) => x !== v) : [...d.X.sl, v] } }))}
          />
        </Paper>
        <Paper hold="clip" tilt={-0.5} title="Clinic">
          <ul className="ruled">
            <li><span>WANES Clinic, Giza</span><b>Sat to Tue, 6 to 9 pm</b></li>
            <li><span>Home visits</span><b>Within 10 km · EGP 300</b></li>
          </ul>
        </Paper>
      </div>
    </Wall>
  );
}

/* ---------------- Lab results: envelopes, then the open report ---------------- */
const outOf = (x) => x[1] < x[2] || x[1] > x[3];

export function DoctorResults() {
  const { db, setDb, sendResults } = useApp();
  const rs = db.X.rs < db.RESU.length ? db.X.rs : 0;
  const r0 = db.RESU[rs] || db.RESU[0];
  const open = db.RESU.map((r, i) => [r, i]).filter(([r]) => !r.st);
  const filed = db.RESU.map((r, i) => [r, i]).filter(([r]) => r.st);
  const pick = (i) => setDb((d) => ({ ...d, X: { ...d.X, rs: i } }));

  return (
    <Wall id="dres" labelledBy="dres-title" className="wall-doctor">
      <WallHead
        id="dres-title"
        title="Lab results"
        sub={open.length ? `${open.length} envelopes to review. Open one to read the report.` : 'Every report has been reviewed and sent.'}
      />

      {open.length > 0 && (
        <ul className="w-12 env-row" aria-label="Unread reports">
          {open.map(([r, i], k) => (
            <li key={i} className={i === rs ? 'is-open' : ''}>
              <Envelope
                tilt={[-1, 0.8, -0.5, 1.1][k % 4]}
                from={r.rows.some(outOf) ? 'Care Lab · out of range' : 'Care Lab · in range'}
                title={r.test}
                note={first(r.pt)}
                cta={i === rs ? 'Report open below' : 'Open report'}
                onOpen={() => pick(i)}
              />
            </li>
          ))}
        </ul>
      )}

      <Paper tilt={0.3} className="w-7 lab-report" title={`${r0.test} · ${clean(r0.pt)}`} sub="Care Lab · collected at home">
        <ul className="lab-rows">
          {r0.rows.map((x) => {
            const pos = Math.max(0, Math.min(100, ((x[1] - x[2] * 0.6) / ((x[3] * 1.3) - x[2] * 0.6)) * 100));
            const lo = ((x[2] - x[2] * 0.6) / ((x[3] * 1.3) - x[2] * 0.6)) * 100;
            const hi = ((x[3] - x[2] * 0.6) / ((x[3] * 1.3) - x[2] * 0.6)) * 100;
            const state = x[1] > x[3] ? 'High' : x[1] < x[2] ? 'Low' : 'Normal';
            return (
              <li key={x[0]}>
                <span className="lab-name">{x[0]}<small>Normal {x[2]} to {x[3]} {x[4]}</small></span>
                <span className="lab-range" aria-hidden="true">
                  <i className="lab-band" style={{ left: `${lo}%`, width: `${hi - lo}%` }} />
                  <i className={`lab-dot ${state === 'Normal' ? '' : 'is-off'}`} style={{ left: `${pos}%` }} />
                </span>
                <b className={`lab-val ${state === 'Normal' ? 'is-ok' : 'is-off'}`}>{x[1]} {x[4]} <small>{state}</small></b>
              </li>
            );
          })}
        </ul>
        <h3 className="rx-h">Your comment</h3>
        <Ticks
          label="Comment"
          options={['Normal, no action', 'Repeat in 3 months', 'Adjust medicine', 'Come to clinic']}
          value={db.X.rc}
          onToggle={(v) => setDb((d) => ({ ...d, X: { ...d.X, rc: d.X.rc.includes(v) ? d.X.rc.filter((x) => x !== v) : [...d.X.rc, v] } }))}
        />
        <div className="sh-foot">
          {r0.st ? <Stamp>Sent</Stamp> : <button type="button" className="wl-btn" onClick={sendResults}>Send to {first(r0.pt)}</button>}
        </div>
      </Paper>

      <Ledger
        className="w-5"
        hold="clip"
        tilt={-0.6}
        title="Filed"
        cols="minmax(0,1fr) auto"
        empty="Reviewed reports are filed here."
      >
        {filed.map(([r, i]) => (
          <LedgerRow key={i} selected={i === rs} onSelect={() => pick(i)} label={`Open ${r.test} for ${clean(r.pt)}`}>
            <span className="lg-main"><b>{clean(r.pt)}</b><small>{r.test}</small></span>
            <span className="wl-status is-ok">Sent</span>
          </LedgerRow>
        ))}
      </Ledger>
    </Wall>
  );
}

/* ---------------- Paperwork: a clipboard and a stamp ---------------- */
export function DoctorPapers() {
  const { db, setDb, signPaper } = useApp();
  const ps = db.X.ps < db.PAP.length ? db.X.ps : 0;
  const p0 = db.PAP[ps] || db.PAP[0];
  const left = db.PAP.filter((p) => !p.st).length;

  return (
    <Wall id="dpap" labelledBy="dpap-title" className="wall-doctor">
      <WallHead id="dpap-title" title="Paperwork to sign" sub={left ? `${left} ${left === 1 ? 'form waits' : 'forms wait'} for your signature.` : 'Nothing left to sign.'} />

      <Ledger className="w-5" tilt={-0.5} title="On the pile" cols="minmax(0,1fr) auto">
        {db.PAP.map((p, i) => (
          <LedgerRow key={i} selected={i === ps} onSelect={() => setDb((d) => ({ ...d, X: { ...d.X, ps: i } }))} label={`Open ${p.ty} for ${clean(p.pt)}`}>
            <span className="lg-main"><b>{p.ty}</b><small>{clean(p.pt)}</small></span>
            {p.st ? (
              <span className={`wl-status ${p.st === 1 ? 'is-ok' : 'is-bad'}`}>{p.st === 1 ? 'Signed' : 'Rejected'}</span>
            ) : <span className="wl-status is-mut">To sign</span>}
          </LedgerRow>
        ))}
      </Ledger>

      <Clipboard className="w-7 form-board" tilt={0.4}>
        <h2 className="form-title">{p0.ty}</h2>
        <dl className="form-fields">
          <div><dt>Patient</dt><dd>{clean(p0.pt)}</dd></div>
          <div><dt>Doctor</dt><dd>Dr. Nour Adel</dd></div>
          <div><dt>Date</dt><dd>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</dd></div>
        </dl>
        <span className="form-lines" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <i key={i} />)}</span>
        <div className="form-sign">
          {p0.st === 1 ? <Stamp>Signed</Stamp> : p0.st === 2 ? <Stamp tone="bad">Rejected</Stamp> : <span className="form-x">Signature</span>}
        </div>
        {!p0.st && (
          <div className="sh-foot">
            <button type="button" className="wl-btn" onClick={() => signPaper(ps, true)}>Sign</button>
            <button type="button" className="fr-quiet" onClick={() => signPaper(ps, false)}>Reject</button>
          </div>
        )}
      </Clipboard>
    </Wall>
  );
}

/* ---------------- Insights: a pen chart, a tally and two thank-you notes ---------------- */
export function DoctorInsights() {
  const { db } = useApp();
  const seen = db.DS.seen.length + db.DS.fin.length;

  return (
    <Wall id="dins" labelledBy="dins-title" className="wall-doctor">
      <WallHead
        id="dins-title"
        title="My week"
        sub={`${31 + seen} consults this week, 11 minutes on average, 9 follow-ups booked. Patients rate you 4.9.`}
      />
      <Paper className="w-7" tilt={-0.4} title="Consults per day">
        <PenBars data={[5, 7, 4, 6, 5, 3, seen + 2]} labels={['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Today']} label="Consults per day this week" />
      </Paper>
      <Paper className="w-5" hold="clip" tilt={0.7} title="What you saw most">
        <Tally label="Top conditions this week" items={[['Fever', 9], ['Blood pressure', 7], ['Diabetes', 6], ['Wounds', 4]]} />
      </Paper>
      <ul className="w-12 thanks" aria-label="What patients say">
        {[
          ['Quick and clear.', 'Dr. Nour explained my medicine well.', 'Sara A.'],
          ['Very kind.', 'Booked a follow-up in one tap.', 'Tamer N.'],
        ].map((r, i) => (
          <li key={r[0]}>
            <FridgeObject tilt={i ? 1.2 : -1} className="fr-thanks" holdAt="left">
              <p className="hand">{r[0]}</p>
              <p className="obj-sub">{r[1]}</p>
              <small>{r[2]}</small>
            </FridgeObject>
          </li>
        ))}
      </ul>
    </Wall>
  );
}
