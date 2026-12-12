import React, { useState } from 'react';
import { useApp } from '../store';
import { Avatar } from '../components/art';
import { Card, HD, PR, Badge, Row, Em, Stats, Chips, HBars, Bars, Glyph } from '../components/ui';
import { OUT, AGN, SN, WARN_SIGNS, QA_ITEMS, PRIVACY, CARETAKERS, LAB_TECHS, DELIVERY_STAFF, EQUIP_SELLERS } from '../data';

const evTuple = (ic, tx, who, mine = 0) => [ic, tx, new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), who, mine];

/* ---------------- Overview ---------------- */
export function AdminOverview() {
  const { db } = useApp();
  const cnt = [1, 8, 6, 5].map((b, i) => b + db.CS.filter((c) => c[4] === i).length);
  const total = cnt.reduce((a, b) => a + b, 0);

  return (
    <section className="pg on" id="adm1">
      <div className="top rise"><div><small>Admin · whole platform</small><h1 className="serif">Platform <em>overview</em></h1></div></div>
      <Stats
        items={[
          { e: '📋', label: 'Cases today', value: total, bg: 'var(--lil)', count: true },
          { e: '👩‍⚕️', label: 'Active nurses', value: 14, bg: 'var(--te-soft)' },
          { e: '⏳', label: 'To verify', value: db.PV.length, bg: 'var(--go-soft)' },
          { e: '🧑', label: 'Patients', value: 1248, bg: 'var(--red-soft)' },
        ]}
      />
      <div className="g2 rise" style={{ '--i': 2 }}>
        <Card className="f">
          <HD>Cases by outcome</HD>
          <div className="col" style={{ gap: 14 }}>
            {OUT.map((o, i) => (
              <div key={o[0]}>
                <div className="ln" style={{ border: 0, padding: '0 0 6px' }}><span>{o[1]} {o[0]}</span><b>{cnt[i]}</b></div>
                <div className="bar">
                  <i style={{ width: `${(cnt[i] / Math.max(...cnt)) * 100}%`, background: ['var(--red)', 'var(--vi)', 'var(--te)', 'var(--go)'][i] }} />
                </div>
              </div>
            ))}
            <Row style={{ marginTop: 'auto' }} art={<Em e="🧠" size={40} />} title="Average triage time 2.4 min" sub="Agents overrode 1 of 12 AI suggestions" />
          </div>
        </Card>
        <Card className="f" style={{ background: 'var(--lil)' }}>
          <HD badge={<span className="star" style={{ background: 'var(--mi)', color: 'var(--te)' }}>All roles</span>}>Live activity</HD>
          <div className="today" style={{ height: 'auto', gap: 10 }}>
            {db.EV.slice(0, 7).map((e, i) => (
              <div className="it" key={i} style={{ cursor: 'default', flex: 0 }}>
                <div className="ic" style={{ background: 'var(--card)' }}>{e[0]}</div>
                <div><b>{e[1]}</b><small>{e[2]} · {e[3]}{e[4] ? ' · case HC-1042' : ''}</small></div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}

/* ---------------- All cases ---------------- */
export function AdminCases() {
  const { db, setDb, setAgent } = useApp();
  const X = db.X;
  const CF = OUT.map((o) => `${o[1]} ${o[0]}`);
  const list = db.CS.filter((c) => X.cf === 'All' || CF[c[4]] === X.cf);

  const updateCase = (k, fn) => setDb((d) => ({ ...d, CS: d.CS.map((c, i) => (i === k ? fn(c) : c)) }));
  const cycleOutcome = (k, c) => {
    updateCase(k, (x) => [...x.slice(0, 4), (x[4] + 1) % 4, ...x.slice(5)]);
    setDb((d) => ({ ...d, EV: [evTuple('🔀', `Admin changed outcome · ${c[0].replace(' (you)', '')}`, 'Admin', c[6] ? 1 : 0), ...d.EV] }));
  };

  return (
    <section className="pg on" id="acas">
      <div className="top rise"><div><small>Admin · hotline and cases</small><h1 className="serif">All <em>cases</em></h1></div></div>
      <Stats
        items={[
          { e: '📋', label: 'Open cases', value: db.CS.length, bg: 'var(--lil)' },
          { e: '🚨', label: 'Priority', value: db.CS.filter((c) => c[3]).length, bg: 'var(--red-soft)' },
          { e: '📞', label: 'Calls today', value: 128, bg: 'var(--go-soft)' },
          { e: '⚡', label: 'Answer time', value: '18 s', bg: 'var(--te-soft)' },
        ]}
      />
      <div className="g2 rise" style={{ '--i': 2 }}>
        <Card className="f">
          <HD badge={<PR tone="c">CORE</PR>}>All cases</HD>
          <Chips options={['All', ...CF]} value={X.cf} onPick={(v) => setDb((d) => ({ ...d, X: { ...d.X, cf: v } }))} />
          <div className="ls">
            {list.map((c) => {
              const k = db.CS.indexOf(c);
              return (
                <Row
                  key={k}
                  art={<Avatar o={c[5]} size={44} />}
                  title={c[0]}
                  sub={`${c[1]} · ${c[2]} · ${AGN[c[7] ?? k % 3]}`}
                  right={(
                    <>
                      <button
                        className="ob"
                        style={{ background: OUT[c[4]][2] }}
                        onClick={() => cycleOutcome(k, c)}
                      >
                        {OUT[c[4]][1]} {OUT[c[4]][0]} ↻
                      </button>
                      <button
                        className="ob"
                        style={{ background: c[3] ? 'var(--red-soft)' : 'var(--line)' }}
                        onClick={() => updateCase(k, (x) => [...x.slice(0, 3), x[3] ? 0 : 1, ...x.slice(4)])}
                      >
                        {c[3] ? 'PRIORITY' : 'Normal'}
                      </button>
                      <button
                        className="ob"
                        style={{ background: 'var(--lil)' }}
                        onClick={() => updateCase(k, (x) => [...x.slice(0, 7), ((x[7] ?? k % 3) + 1) % 3])}
                      >
                        Agent ↻
                      </button>
                    </>
                  )}
                />
              );
            })}
          </div>
        </Card>
        <div className="col">
          <Card className="f" style={{ background: 'var(--lil)' }}>
            <HD>Hotline agents</HD>
            {AGN.map((a, i) => (
              <div key={a}>
                <Row
                  art={<Em e="🎧" />}
                  title={a}
                  sub={X.ag[i] ? 'Online' : 'Offline'}
                  right={(
                    <button className="ob" style={{ background: X.ag[i] ? 'var(--mi)' : 'var(--line)' }} onClick={() => setAgent(i)}>
                      {X.ag[i] ? 'On' : 'Off'}
                    </button>
                  )}
                />
                <div className="bar" style={{ marginTop: 6 }}>
                  <i style={{ width: `${X.ag[i] ? 30 + db.CS.filter((c, k) => (c[7] ?? k % 3) === i).length * 9 : 0}%`, background: 'var(--vi)' }} />
                </div>
              </div>
            ))}
          </Card>
          <Card className="f">
            <HD>AI vs humans</HD>
            <HBars items={[['AI suggestions kept', 92], ['Agent overrides', 8]]} colors={['var(--te)', 'var(--co)']} />
          </Card>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Orders ---------------- */
export function AdminOrders() {
  const { db, setDb, advanceOrder, changePrice } = useApp();
  const X = db.X;
  const list = db.ORD.filter((o) => X.of === 'All' || o.ic === X.of);

  return (
    <section className="pg on" id="aord">
      <div className="top rise"><div><small>Admin · medicine, labs, equipment</small><h1 className="serif">Order <em>control</em></h1></div></div>
      <Stats
        items={[
          { e: '📦', label: 'Open orders', value: db.ORD.filter((o) => o.st < 3).length, bg: 'var(--lil)' },
          { e: '✅', label: 'Delivered', value: db.ORD.filter((o) => o.st === 3).length, bg: 'var(--te-soft)' },
          { e: '⚠️', label: 'Disputes', value: db.ORD.filter((o) => o.st === 4).length, bg: 'var(--red-soft)' },
          { e: '💰', label: 'Value', value: `EGP ${db.ORD.reduce((a, o) => a + o.price, 0)}`, bg: 'var(--go-soft)' },
        ]}
      />
      <div className="g2 rise" style={{ '--i': 2 }}>
        <Card className="f">
          <HD>All orders</HD>
          <Chips options={['All', '💊', '🧪', '🦽']} value={X.of} onPick={(v) => setDb((d) => ({ ...d, X: { ...d.X, of: v } }))} />
          <div className="ls">
            {list.map((o) => {
              const i = db.ORD.indexOf(o);
              return (
                <Row
                  key={o.id}
                  art={<Em e={o.ic} />}
                  title={`${o.id} · ${o.pt.replace(' (you)', '')}`}
                  sub={`${o.vendor} · EGP ${o.price}`}
                  right={(
                    <>
                      <Badge tone={o.st === 3 || o.st === 5 ? 'n' : 'h'}>{SN[o.st]}</Badge>
                      {o.st < 3 && <button className="ob" style={{ background: 'var(--vi)', color: '#fff' }} onClick={() => advanceOrder(i)}>Advance</button>}
                      {o.st === 4 && (
                        <>
                          <button className="ob" style={{ background: 'var(--red-soft)' }} onClick={() => advanceOrder(i, 'refund')}>Refund</button>
                          <button className="ob" style={{ background: 'var(--mi)' }} onClick={() => advanceOrder(i, 'resolve')}>Resolve</button>
                        </>
                      )}
                    </>
                  )}
                />
              );
            })}
          </div>
        </Card>
        <div className="col">
          <Card className="f" style={{ background: 'var(--mi)' }}>
            <HD>Vendor reliability</HD>
            <HBars
              items={[['Nile Pharmacy', 96, '96% on time'], ['Care Lab', 92, '92% on time'], ['MediRent', 88, '88% on time']]}
              colors={['var(--te)', 'var(--vi)', 'var(--co)']}
            />
          </Card>
          <Card className="f" style={{ background: 'var(--go-soft)', color: 'var(--ink)' }}>
            <HD>Delivery fee</HD>
            <div className="stp">
              <button onClick={() => changePrice('Delivery fee', -10)}>−</button>
              <b>EGP {db.PRC['Delivery fee']}</b>
              <button onClick={() => changePrice('Delivery fee', 10)}>+</button>
            </div>
            <small>Charged on every medicine order</small>
          </Card>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Providers ---------------- */
export function AdminProviders() {
  const { db, verifyProvider, changePrice } = useApp();

  return (
    <section className="pg on" id="adm2">
      <div className="top rise"><div><small>Verify providers · prices · users</small><h1 className="serif">Manage the <em>network</em></h1></div></div>
      <div className="g2 rise" style={{ '--i': 1 }}>
        <div className="col">
          <Card className="f">
            <HD>Waiting for verification</HD>
            <div className="today" style={{ height: 'auto', gap: 10 }}>
              {db.PV.map((p, i) => (
                <div className="qr" key={i}>
                  {p[3] ? <Avatar o={p[3]} size={48} /> : <div className="pv" style={{ background: 'var(--lil)' }}>{p[4]}</div>}
                  <div style={{ flex: 1 }}><b>{p[0]}</b><small>{p[1]} · {p[2]}</small></div>
                  <button className="ob" style={{ background: 'var(--mi)' }} onClick={() => verifyProvider(i, true)}>✓</button>
                  <button className="ob" style={{ background: 'var(--red-soft)' }} onClick={() => verifyProvider(i, false)}>✕</button>
                </div>
              ))}
              {!db.PV.length && (
                <div className="qr">
                  <div className="stamp" style={{ fontSize: 22, borderWidth: 3 }}>All verified</div>
                  <small>No one is waiting.</small>
                </div>
              )}
            </div>
          </Card>
          <Card className="f" style={{ background: 'var(--mi)' }}>
            <HD>Verified providers</HD>
            {db.VF.map((v, i) => (
              <div className="ln" key={i}>
                <span>{v[0]} <small style={{ color: 'var(--mut)' }}>· {v[1]}</small></span>
                <b style={{ color: 'var(--te)' }}>{v[2]}</b>
              </div>
            ))}
          </Card>
        </div>
        <div className="col">
          <Card className="f" style={{ background: 'var(--go-soft)', color: 'var(--ink)' }}>
            <HD>Prices</HD>
            {Object.keys(db.PRC).map((k) => (
              <div className="qr" key={k} style={{ background: '#fff' }}>
                <b style={{ flex: 1 }}>{k}</b>
                <div className="stp">
                  <button onClick={() => changePrice(k, -10)}>−</button>
                  <b style={{ fontSize: 22 }}>EGP {db.PRC[k]}</b>
                  <button onClick={() => changePrice(k, 10)}>+</button>
                </div>
              </div>
            ))}
          </Card>
          <Card className="f">
            <HD>Users</HD>
            <HBars
              items={[
                ['Patients', 1248],
                ['Nurses', 46],
                ['Doctors', 38],
                ['Vendors', 21],
              ].map((u) => [u[0], u[1]])}
              colors={['var(--vi)', 'var(--te)', 'var(--co)', 'var(--go)']}
            />
          </Card>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Users & access ---------------- */
export function AdminUsers() {
  const { db, setDb, toggleUser, toast } = useApp();
  const X = db.X;
  const UE = { Patient: '🧑', Nurse: '💉', Doctor: '🩺', Vendor: '🏪', Agent: '🎧' };
  const list = db.USR.filter((u) => (X.uf === 'All' || u.role === X.uf) && u.name.toLowerCase().includes(X.uq.toLowerCase()));

  return (
    <section className="pg on" id="ausr">
      <div className="top rise"><div><small>Admin · accounts</small><h1 className="serif">Users and <em>access</em></h1></div></div>
      <div className="g2 rise" style={{ '--i': 1 }}>
        <Card className="f">
          <HD badge={<PR tone="c">ADMIN</PR>}>Accounts</HD>
          <input
            className="in"
            style={{ flex: 0 }}
            placeholder="Search users…"
            value={X.uq}
            onChange={(e) => setDb((d) => ({ ...d, X: { ...d.X, uq: e.target.value } }))}
          />
          <Chips options={['All', 'Patient', 'Nurse', 'Doctor', 'Vendor', 'Agent']} value={X.uf} onPick={(v) => setDb((d) => ({ ...d, X: { ...d.X, uf: v } }))} />
          <div className="ls">
            {list.map((u) => {
              const i = db.USR.indexOf(u);
              return (
                <Row
                  key={u.name}
                  art={<Em e={UE[u.role]} />}
                  title={u.name}
                  sub={u.role}
                  right={(
                    <>
                      <Badge tone={u.active ? 'n' : 'h'}>{u.active ? 'ACTIVE' : 'SUSPENDED'}</Badge>
                      <button className="ob" style={{ background: u.active ? 'var(--red-soft)' : 'var(--mi)' }} onClick={() => toggleUser(i)}>
                        {u.active ? 'Suspend' : 'Activate'}
                      </button>
                      <button className="ob" style={{ background: 'var(--lil)' }} onClick={() => toast(`Reset link sent to ${u.name}`)}>Reset</button>
                    </>
                  )}
                />
              );
            })}
          </div>
        </Card>
        <div className="col">
          <Card className="f" style={{ background: 'var(--lil)' }}>
            <HD>Accounts by role</HD>
            <HBars
              items={[
                ['Patients', 1248, 1248],
                ['Nurses', 46, 46],
                ['Doctors', 38, 38],
                ['Vendors', 21, 21],
                ['Agents', 6, 6],
              ].map((x) => [x[0], Math.sqrt(x[1]), x[2]])}
              colors={['var(--vi)', 'var(--te)', 'var(--co)', 'var(--go)', 'var(--red)']}
            />
          </Card>
          <Card className="f">
            <HD>Sign-ups this week</HD>
            <Bars data={[18, 22, 15, 27, 31, 12, 20]} labels={['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri']} color="var(--vi)" />
          </Card>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Finance ---------------- */
export function AdminFinance() {
  const { db, setDb, approvePayout } = useApp();
  const rv = [
    ['Consults', 4200 + db.APP.length * 250],
    ['Nursing', 3100 + db.VIS.length * 150],
    ['Labs', 2400 + db.ORD.filter((o) => o.ic === '🧪').reduce((a, o) => a + o.price, 0)],
    ['Medicine', 2900 + db.ORD.filter((o) => o.ic === '💊').reduce((a, o) => a + o.price, 0)],
    ['Equipment', 1800 + db.ORD.filter((o) => o.ic === '🦽').reduce((a, o) => a + o.price, 0)],
    ['Plans', Object.keys(db.PLP).reduce((a, k) => a + db.PLP[k] * db.SUBS[k], 0)],
  ];
  const rt = rv.reduce((a, x) => a + x[1], 0);
  const pending = db.PAYO.filter((p) => !p.paid).reduce((a, p) => a + p.amount, 0);
  const subs = Object.values(db.SUBS).reduce((a, b) => a + b, 0);

  return (
    <section className="pg on" id="afin">
      <div className="top rise"><div><small>Admin · money</small><h1 className="serif">Finance and <em>payouts</em></h1></div></div>
      <Stats
        items={[
          { e: '💰', label: 'Revenue · month', value: `EGP ${rt.toLocaleString()}`, bg: 'var(--te-soft)' },
          { e: '⏳', label: 'Pending payouts', value: `EGP ${pending.toLocaleString()}`, bg: 'var(--go-soft)' },
          { e: '🔁', label: 'Subscribers', value: subs, bg: 'var(--lil)' },
          { e: '↩️', label: 'Refunds', value: db.ORD.filter((o) => o.st === 5).length, bg: 'var(--red-soft)' },
        ]}
      />
      <div className="g2 rise" style={{ '--i': 2 }}>
        <Card className="f">
          <HD>Revenue by service</HD>
          <HBars
            items={rv.map((x) => [x[0], x[1], `EGP ${x[1].toLocaleString()}`])}
            colors={['var(--vi)', 'var(--te)', 'var(--co)', 'var(--go)', 'var(--vi-2)', 'var(--co-2)']}
          />
        </Card>
        <div className="col">
          <Card className="f" style={{ background: 'var(--go-soft)', color: 'var(--ink)' }}>
            <HD>Provider payouts</HD>
            <div className="ls">
              {db.PAYO.map((p, i) => (
                <Row
                  key={p.name}
                  art={<Em e="💳" />}
                  title={p.name}
                  sub={`EGP ${p.amount.toLocaleString()}`}
                  right={p.paid ? <Badge tone="n">PAID</Badge> : <button className="ob" style={{ background: 'var(--mi)' }} onClick={() => approvePayout(i)}>Approve</button>}
                />
              ))}
            </div>
          </Card>
          <Card className="f" style={{ background: 'var(--lil)' }}>
            <HD>Plan prices</HD>
            {Object.keys(db.PLP).map((k) => (
              <div className="qr" key={k}>
                <div style={{ flex: 1 }}><b>{k}</b><small>{db.SUBS[k]} subscribers</small></div>
                <div className="stp">
                  <button onClick={() => setDb((d) => ({ ...d, PLP: { ...d.PLP, [k]: Math.max(50, d.PLP[k] - 50) } }))}>−</button>
                  <b style={{ fontSize: 20 }}>EGP {db.PLP[k]}</b>
                  <button onClick={() => setDb((d) => ({ ...d, PLP: { ...d.PLP, [k]: d.PLP[k] + 50 } }))}>+</button>
                </div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Safety & privacy ---------------- */
export function AdminSafety() {
  const { db, setDb, emit } = useApp();
  const SAF = db.SAF;
  const set = (patch) => setDb((d) => ({ ...d, SAF: { ...d.SAF, ...patch } }));

  return (
    <section className="pg on" id="asaf">
      <div className="top rise"><div><small>Admin · triage rules and privacy</small><h1 className="serif">Safety and <em>privacy</em></h1></div></div>
      <div className="g2 rise" style={{ '--i': 1 }}>
        <div className="col">
          <Card className="f">
            <HD badge={<PR tone="c">CORE</PR>}>AI routing</HD>
            <button
              className={`btn ${SAF.ai ? 'b-co' : 'b-vi'}`}
              style={{ justifyContent: 'center' }}
              onClick={() => {
                set({ ai: SAF.ai ? 0 : 1 });
                emit('🧠', `Admin turned AI routing ${SAF.ai ? 'off' : 'on'}`, 'Admin', 0);
              }}
            >
              {SAF.ai ? <><span className="status-dot" /> AI routing on</> : <><span className="status-dot off" /> AI off · every case goes to a human</>}
            </button>
            <div className="qr">
              <Em e="👴" />
              <div style={{ flex: 1 }}><b>Elderly priority from age</b><small>Patients at or above this age are queued first</small></div>
              <div className="stp">
                <button onClick={() => set({ age: Math.max(50, SAF.age - 1) })}>−</button>
                <b style={{ fontSize: 22 }}>{SAF.age}</b>
                <button onClick={() => set({ age: SAF.age + 1 })}>+</button>
              </div>
            </div>
          </Card>
          <Card className="f" style={{ background: 'var(--lil)' }}>
            <HD>Emergency warning signs</HD>
            <small style={{ color: 'var(--mut)' }}>Selected signs stop the form and show Call 123.</small>
            <div className="chips">
              {WARN_SIGNS.map((w, i) => (
                <button
                  key={w}
                  className={`ch ${SAF.ws[i] ? 'on' : ''}`}
                  onClick={() => {
                    const ws = [...SAF.ws];
                    ws[i] = ws[i] ? 0 : 1;
                    set({ ws });
                  }}
                >
                  {w}
                </button>
              ))}
            </div>
            <div className="ls">
              {QA_ITEMS.map((q, i) => (
                <Row
                  key={q}
                  art={<Em e="🩺" />}
                  title={q}
                  sub={SAF.qa[i] ? 'Approved by clinician' : 'Waiting for clinician'}
                  right={SAF.qa[i] ? <Badge tone="n">APPROVED</Badge> : (
                    <button
                      className="ob"
                      style={{ background: 'var(--mi)' }}
                      onClick={() => {
                        const qa = [...SAF.qa];
                        qa[i] = 1;
                        set({ qa });
                        emit('🩺', `Clinician approved: ${q}`, 'Admin', 0);
                      }}
                    >
                      Approve
                    </button>
                  )}
                />
              ))}
            </div>
          </Card>
        </div>
        <div className="col">
          <Card className="f">
            <HD>Privacy checklist (Law 151 of 2020)</HD>
            <div className="ls">
              {PRIVACY.map((p, i) => (
                <Row
                  key={p}
                  art={<Em e={SAF.pd[i] ? '✅' : '⬜'} />}
                  title={p}
                  sub={SAF.pd[i] ? 'On' : 'Off'}
                  right={(
                    <button
                      className="ob"
                      style={{ background: SAF.pd[i] ? 'var(--mi)' : 'var(--line)' }}
                      onClick={() => {
                        const pd = [...SAF.pd];
                        pd[i] = pd[i] ? 0 : 1;
                        set({ pd });
                      }}
                    >
                      {SAF.pd[i] ? 'On' : 'Off'}
                    </button>
                  )}
                />
              ))}
            </div>
            <div className="qr">
              <Em e="⏱️" />
              <div style={{ flex: 1 }}><b>Staff idle timeout</b></div>
              <div className="stp">
                <button onClick={() => set({ idle: Math.max(5, SAF.idle - 5) })}>−</button>
                <b style={{ fontSize: 22 }}>{SAF.idle} min</b>
                <button onClick={() => set({ idle: SAF.idle + 5 })}>+</button>
              </div>
            </div>
          </Card>
          <Card className="f" style={{ background: 'var(--go-soft)', color: 'var(--ink)' }}>
            <HD>Audit log</HD>
            <div className="ls">
              {db.EV.slice(0, 6).map((e, i) => (
                <Row key={i} art={<Em e={e[0]} />} title={e[1]} sub={`${e[2]} · ${e[3]}`} />
              ))}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Operations ---------------- */
const OPS_TABS = [
  { id: 'caretakers', label: 'Caretakers', icon: '🤝' },
  { id: 'labs', label: 'Lab technicians', icon: '🧪' },
  { id: 'delivery', label: 'Medical delivery', icon: '🛵' },
  { id: 'equipment', label: 'Equipment sellers', icon: '🦽' },
];

export function AdminOperations() {
  const [tab, setTab] = useState('caretakers');

  return (
    <section className="pg on" id="aops">
      <div className="top rise">
        <div>
          <small>Admin · field operations</small>
          <h1 className="serif">Care <em>operations</em></h1>
        </div>
        <div className="sp" />
        <Badge tone="n">4 field teams</Badge>
      </div>

      <Stats
        cols={4}
        items={[
          { e: '🤝', label: 'Caretakers on duty', value: CARETAKERS.length, bg: 'var(--lil)' },
          { e: '🧪', label: 'Lab technicians', value: LAB_TECHS.length, bg: 'var(--go-soft)' },
          { e: '🛵', label: 'Deliveries in progress', value: DELIVERY_STAFF.length, bg: 'var(--te-soft)' },
          { e: '🦽', label: 'Equipment sellers', value: EQUIP_SELLERS.length, bg: 'var(--lil)' },
        ]}
      />

      <div className="ops-tabs rise" style={{ '--i': 1 }}>
        {OPS_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`ops-tab ${tab === t.id ? 'on' : ''}`}
            onClick={() => setTab(t.id)}
          >
            <span className="ops-tab-icon"><Glyph e={t.icon} size={18} /></span>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'caretakers' && (
        <Card className="f rise" style={{ '--i': 2 }}>
          <HD badge={<span className="star">Elderly care &amp; sitting · core service</span>}>Caretakers on the platform</HD>
          <div className="ops-list">
            {CARETAKERS.map((c) => (
              <div className="ops-row" key={c.id}>
                <Avatar o={c.o} size={56} />
                <div className="ops-main">
                  <b>{c.n}</b>
                  <small>{c.s} · {c.exp} years experience</small>
                </div>
                <span className="star">★ {c.r}</span>
                <b className="mono ops-rate">EGP {c.rate}/hr</b>
                <Badge tone="n">On duty</Badge>
              </div>
            ))}
          </div>
          <small className="muted">Caretakers are trained and background-checked. Some also hold a nursing qualification.</small>
        </Card>
      )}

      {tab === 'labs' && (
        <Card className="f rise" style={{ '--i': 2 }}>
          <HD badge={<span className="star">Service · destination · next visit</span>}>Lab technicians in the field</HD>
          <div className="ops-list">
            {LAB_TECHS.map((t) => (
              <div className="ops-row" key={t.n}>
                <Avatar o={t.o} size={56} />
                <div className="ops-main">
                  <b>{t.n}</b>
                  <small>{t.service} · destination: {t.area}</small>
                </div>
                <div className="ops-meta"><b>{t.next}</b><small>Next visit</small></div>
                <Badge tone="n">{t.st}</Badge>
              </div>
            ))}
          </div>
          <small className="muted">Each technician is assigned a service and the exact destination before leaving.</small>
        </Card>
      )}

      {tab === 'delivery' && (
        <Card className="f rise" style={{ '--i': 2 }}>
          <HD badge={<span className="star">Medicine · equipment · documents</span>}>Medical delivery staff</HD>
          <div className="ops-list">
            {DELIVERY_STAFF.map((d) => (
              <div className="ops-row" key={d.n}>
                <Avatar o={d.o} size={56} />
                <div className="ops-main">
                  <b>{d.n}</b>
                  <small>{d.zone} · {d.order}</small>
                </div>
                <div className="ops-meta"><b>{d.eta}</b><small>ETA</small></div>
                <Badge tone="n">{d.st}</Badge>
              </div>
            ))}
          </div>
          <small className="muted">Medical couriers carry medicine, equipment and signed paperwork. Every delivery is linked to a case.</small>
        </Card>
      )}

      {tab === 'equipment' && (
        <Card className="f rise" style={{ '--i': 2 }}>
          <HD badge={<span className="star">Reviewed by the platform</span>}>External equipment sellers</HD>
          <div className="ops-list">
            {EQUIP_SELLERS.map((s) => (
              <div className="ops-row" key={s.n}>
                <span className="ops-icon"><Glyph e={s.icon} size={22} /></span>
                <div className="ops-main">
                  <b>{s.n}</b>
                  <small>{s.items}</small>
                </div>
                <div className="ops-meta"><b>{s.area}</b><small>{s.orders} orders</small></div>
                <span className="star">★ {s.rating}</span>
                <Badge tone="n">{s.verified ? 'Verified' : 'Under review'}</Badge>
              </div>
            ))}
          </div>
          <small className="muted">External sellers are vetted before they can list medical equipment on the platform.</small>
        </Card>
      )}
    </section>
  );
}
