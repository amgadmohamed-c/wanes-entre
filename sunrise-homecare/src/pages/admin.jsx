import React, { useState } from 'react';
import { useApp } from '../store';
import { Avatar, Icon } from '../components/art';
import { Glyph } from '../components/ui';
import { Receipt } from '../components/fridge';
import {
  Wall, WallHead, DoorPanel, Paper, Ledger, LedgerRow, Seg, Ticks, Stepper, Stamp, Tally, PenBars,
} from '../components/fridge-more';
import { OUT, AGN, SN, WARN_SIGNS, QA_ITEMS, PRIVACY, CARETAKERS, LAB_TECHS, DELIVERY_STAFF, EQUIP_SELLERS } from '../data';

const evTuple = (ic, tx, who, mine = 0) => [ic, tx, new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), who, mine];
const clean = (n) => n.replace(' (you)', '');
const egp = (n) => `EGP ${n.toLocaleString()}`;
const isMorning = () => new Date().getHours() < 12;

/* A receipt strip of platform events. */
const EventStrip = ({ events, title, foot, className = '', tilt = 0.8 }) => (
  <Receipt
    tilt={tilt}
    className={`wl-receipt ${className}`}
    head={<><span className="rc-brand" lang="ar" dir="rtl">ونيس</span><b>{title}</b><small>All roles · newest first</small></>}
    foot={foot}
  >
    <ol className="rc-rows">
      {events.map((e, i) => (
        <li key={`${e[1]}-${i}`}>
          <time>{e[2]}</time>
          <span>{e[1]}</span>
          <small>{e[3]}{e[4] ? ' · case HC-1042' : ''}</small>
        </li>
      ))}
    </ol>
  </Receipt>
);

/* ---------------- Overview: the door, a tally and the activity strip ---------------- */
export function AdminOverview() {
  const { db, go } = useApp();
  const cnt = [1, 8, 6, 5].map((b, i) => b + db.CS.filter((c) => c[4] === i).length);
  const total = cnt.reduce((a, b) => a + b, 0);

  return (
    <Wall id="adm1" labelledBy="adm-hello" className="wall-admin">
      <DoorPanel
        id="adm-hello"
        className="w-12"
        ar={isMorning() ? 'صباح الخير يا دينا' : 'مساء الخير يا دينا'}
        hello={`${isMorning() ? 'Good morning' : 'Good evening'}, Dina.`}
        line={`${total} cases came in today and 14 nurses are out on visits. ${db.PV.length ? `${db.PV.length} providers wait for you to verify them.` : 'Every provider is verified.'} 1,248 patients are on WANES.`}
        actions={db.PV.length ? <button type="button" className="fr-btn is-paper" onClick={() => go('adm2')}>Verify providers</button> : null}
      />

      <Paper className="w-7" tilt={-0.5} title="Cases by outcome" sub="Where triage sent today's cases." foot={<p className="sh-quiet">Triage takes 2.4 minutes on average. Agents changed 1 of 12 AI suggestions.</p>}>
        <Tally label="Cases by outcome today" items={OUT.map((o, i) => [o[0], cnt[i], i === 0 ? 'urgent' : undefined])} />
      </Paper>

      <EventStrip className="w-5" title="Live activity" events={db.EV.slice(0, 7)} foot="Every action on WANES prints a line here." />
    </Wall>
  );
}

/* ---------------- All cases: a ruled ledger with a quiet filter ---------------- */
export function AdminCases() {
  const { db, setDb, setAgent } = useApp();
  const X = db.X;
  const CF = OUT.map((o) => o[0]);
  const list = db.CS.filter((c) => X.cf === 'All' || CF[c[4]] === X.cf);

  const updateCase = (k, fn) => setDb((d) => ({ ...d, CS: d.CS.map((c, i) => (i === k ? fn(c) : c)) }));
  const cycleOutcome = (k, c) => {
    updateCase(k, (x) => [...x.slice(0, 4), (x[4] + 1) % 4, ...x.slice(5)]);
    setDb((d) => ({ ...d, EV: [evTuple('🔀', `Admin changed outcome · ${clean(c[0])}`, 'Admin', c[6] ? 1 : 0), ...d.EV] }));
  };

  return (
    <Wall id="acas" labelledBy="acas-title" className="wall-admin">
      <WallHead
        id="acas-title"
        title="All cases"
        sub={`${db.CS.length} open, ${db.CS.filter((c) => c[3]).length} of them priority. The hotline took 128 calls today and answered in 18 seconds on average.`}
      >
        <Seg label="Filter by outcome" options={['All', ...CF]} value={X.cf} onChange={(v) => setDb((d) => ({ ...d, X: { ...d.X, cf: v } }))} />
      </WallHead>

      <Ledger
        className="w-8"
        tilt={-0.2}
        hold="clip"
        cols="40px minmax(0,1fr) 150px 120px 104px"
        head={['', 'Patient', 'Outcome', 'Priority', 'Agent']}
        empty={`No ${X.cf.toLowerCase()} cases right now.`}
      >
        {list.map((c) => {
          const k = db.CS.indexOf(c);
          const ag = c[7] ?? k % 3;
          return (
            <LedgerRow key={k}>
              <Avatar o={c[5]} size={40} />
              <span className="lg-main"><b>{clean(c[0])}</b><small>{c[1]} · {c[2]}</small></span>
              <button type="button" className={`wl-cycle ${c[4] === 0 ? 'is-urgent' : ''}`} onClick={() => cycleOutcome(k, c)} aria-label={`Outcome ${OUT[c[4]][0]}. Change outcome`}>
                {OUT[c[4]][0]} <Icon name="sort" size={14} />
              </button>
              <button type="button" className="wl-toggle" aria-pressed={!!c[3]} onClick={() => updateCase(k, (x) => [...x.slice(0, 3), x[3] ? 0 : 1, ...x.slice(4)])}>
                <span aria-hidden="true" /> Priority
              </button>
              <button type="button" className="wl-cycle" onClick={() => updateCase(k, (x) => [...x.slice(0, 7), ((x[7] ?? k % 3) + 1) % 3])} aria-label={`Agent ${AGN[ag]}. Hand to the next agent`}>
                {AGN[ag].split(' ')[0]} <Icon name="sort" size={14} />
              </button>
            </LedgerRow>
          );
        })}
      </Ledger>

      <Paper className="w-4" tilt={0.6} title="Hotline agents" foot={<p className="sh-quiet">Agents keep 92% of AI suggestions and change the other 8%.</p>}>
        <ul className="ruled">
          {AGN.map((a, i) => {
            const load = db.CS.filter((c, k) => (c[7] ?? k % 3) === i).length;
            return (
              <li key={a}>
                <span className="lg-main"><b>{a.split(' ')[0]}</b><small>{X.ag[i] ? `${load} cases` : 'Off shift'}</small></span>
                <span />
                <button type="button" className="wl-toggle" aria-pressed={!!X.ag[i]} onClick={() => setAgent(i)}>
                  <span aria-hidden="true" /> {X.ag[i] ? 'Online' : 'Offline'}
                </button>
              </li>
            );
          })}
        </ul>
      </Paper>
    </Wall>
  );
}

/* ---------------- Orders ---------------- */
const ORDER_KIND = { '💊': 'Medicine', '🧪': 'Lab', '🦽': 'Equipment' };

export function AdminOrders() {
  const { db, setDb, advanceOrder, changePrice } = useApp();
  const X = db.X;
  const list = db.ORD.filter((o) => X.of === 'All' || o.ic === X.of);
  const open = db.ORD.filter((o) => o.st < 3).length;
  const disputes = db.ORD.filter((o) => o.st === 4).length;

  return (
    <Wall id="aord" labelledBy="aord-title" className="wall-admin">
      <WallHead
        id="aord-title"
        title="Orders"
        sub={`${open} open, ${db.ORD.filter((o) => o.st === 3).length} delivered${disputes ? `, ${disputes} disputed` : ''}. ${egp(db.ORD.reduce((a, o) => a + o.price, 0))} in medicine, labs and equipment.`}
      >
        <Seg label="Filter orders" options={[['All', 'All'], ['💊', 'Medicine'], ['🧪', 'Labs'], ['🦽', 'Equipment']]} value={X.of} onChange={(v) => setDb((d) => ({ ...d, X: { ...d.X, of: v } }))} />
      </WallHead>

      <Ledger
        className="w-8"
        hold="clip"
        tilt={-0.2}
        cols="64px minmax(0,1fr) 96px 112px 190px"
        head={['Order', 'Patient and vendor', 'Amount', 'Status', '']}
        empty="No orders of this kind."
      >
        {list.map((o) => {
          const i = db.ORD.indexOf(o);
          return (
            <LedgerRow key={o.id}>
              <span className="lg-id">{o.id}</span>
              <span className="lg-main"><b>{clean(o.pt)}</b><small>{ORDER_KIND[o.ic]} · {o.vendor}</small></span>
              <span className="lg-num">{egp(o.price)}</span>
              <span className={`wl-status ${o.st === 3 || o.st === 5 ? 'is-ok' : o.st === 4 ? 'is-bad' : 'is-mut'}`}>{SN[o.st]}</span>
              <span className="cal-acts">
                {o.st < 3 && <button type="button" className="fr-quiet is-small" onClick={() => advanceOrder(i)}>Move to {SN[o.st + 1].toLowerCase()}</button>}
                {o.st === 4 && (
                  <>
                    <button type="button" className="fr-quiet is-small" onClick={() => advanceOrder(i, 'resolve')}>Resolve</button>
                    <button type="button" className="wl-plain" onClick={() => advanceOrder(i, 'refund')}>Refund</button>
                  </>
                )}
              </span>
            </LedgerRow>
          );
        })}
      </Ledger>

      <div className="w-4 stack-col">
        <Paper tilt={0.6} title="Vendors on time">
          <ul className="ruled">
            {[['Nile Pharmacy', 96], ['Care Lab', 92], ['MediRent', 88]].map(([n, p]) => (
              <li key={n}><span className="pen-meter" style={{ '--p': `${p}%` }} aria-hidden="true" /><b>{n}</b><span className="lg-num">{p}%</span></li>
            ))}
          </ul>
        </Paper>
        <Paper hold="clip" tilt={-0.6} title="Delivery fee" sub="Added to every medicine order.">
          <Stepper label="delivery fee" value={egp(db.PRC['Delivery fee'])} onDec={() => changePrice('Delivery fee', -10)} onInc={() => changePrice('Delivery fee', 10)} />
        </Paper>
      </div>
    </Wall>
  );
}

/* ---------------- Providers ---------------- */
export function AdminProviders() {
  const { db, verifyProvider, changePrice } = useApp();

  return (
    <Wall id="adm2" labelledBy="adm2-title" className="wall-admin">
      <WallHead id="adm2-title" title="Providers and prices" sub="Check each document before a provider can take cases." />

      <div className="w-7 stack-col">
        <Ledger
          tilt={-0.3}
          title="Waiting for verification"
          cols="44px minmax(0,1fr) auto"
          empty={<Stamp>All verified</Stamp>}
        >
          {db.PV.map((p, i) => (
            <LedgerRow key={p[0]}>
              {p[3] ? <Avatar o={p[3]} size={44} /> : <span className="lg-icon"><Glyph e={p[4]} size={20} /></span>}
              <span className="lg-main"><b>{p[0]}</b><small>{p[1]} · {p[2]}</small></span>
              <span className="cal-acts">
                <button type="button" className="wl-btn is-small" onClick={() => verifyProvider(i, true)}>Verify</button>
                <button type="button" className="wl-plain" onClick={() => verifyProvider(i, false)}>Decline</button>
              </span>
            </LedgerRow>
          ))}
        </Ledger>
        <Ledger hold="clip" tilt={0.4} title="Verified" cols="minmax(0,1fr) auto">
          {db.VF.map((v) => (
            <LedgerRow key={v[0]}>
              <span className="lg-main"><b>{v[0]}</b><small>{v[1]}</small></span>
              <span className="lg-num">{v[2].replace('✓ ', '')}</span>
            </LedgerRow>
          ))}
        </Ledger>
      </div>

      <div className="w-5 stack-col">
        <Paper tilt={0.7} title="Prices" sub="Patients see the new price on their next booking.">
          <ul className="ruled">
            {Object.keys(db.PRC).map((k) => (
              <li key={k}>
                <span />
                <b>{k}</b>
                <Stepper small label={k.toLowerCase()} value={egp(db.PRC[k])} onDec={() => changePrice(k, -10)} onInc={() => changePrice(k, 10)} />
              </li>
            ))}
          </ul>
        </Paper>
        <Paper hold="clip" tilt={-0.5} title="On the network">
          <ul className="ruled">
            {[['Patients', 1248], ['Nurses', 46], ['Doctors', 38], ['Vendors', 21]].map(([n, v]) => <li key={n}><span /><b>{n}</b><span className="lg-num">{v.toLocaleString()}</span></li>)}
          </ul>
        </Paper>
      </div>
    </Wall>
  );
}

/* ---------------- Users and access ---------------- */
export function AdminUsers() {
  const { db, setDb, toggleUser, toast } = useApp();
  const X = db.X;
  const list = db.USR.filter((u) => (X.uf === 'All' || u.role === X.uf) && u.name.toLowerCase().includes(X.uq.toLowerCase()));

  return (
    <Wall id="ausr" labelledBy="ausr-title" className="wall-admin">
      <WallHead id="ausr-title" title="Users and access" sub="Suspend an account to sign it out everywhere at once.">
        <label className="wl-search">
          <Icon name="search" size={16} />
          <span className="sr-only">Search users</span>
          <input placeholder="Search users" value={X.uq} onChange={(e) => setDb((d) => ({ ...d, X: { ...d.X, uq: e.target.value } }))} />
        </label>
        <Seg label="Filter by role" options={['All', 'Patient', 'Nurse', 'Doctor', 'Vendor', 'Agent']} value={X.uf} onChange={(v) => setDb((d) => ({ ...d, X: { ...d.X, uf: v } }))} />
      </WallHead>

      <Ledger
        className="w-8"
        hold="clip"
        tilt={-0.2}
        cols="minmax(0,1fr) 84px 112px 230px"
        head={['Name', 'Role', 'Status', '']}
        empty={X.uq ? `No one called "${X.uq}".` : 'No accounts with this role.'}
      >
        {list.map((u) => {
          const i = db.USR.indexOf(u);
          return (
            <LedgerRow key={u.name}>
              <span className="lg-main"><b>{u.name}</b></span>
              <span className="lg-role">{u.role}</span>
              <span className={`wl-status ${u.active ? 'is-ok' : 'is-bad'}`}>{u.active ? 'Active' : 'Suspended'}</span>
              <span className="cal-acts">
                <button type="button" className={u.active ? 'wl-plain' : 'fr-quiet is-small'} onClick={() => toggleUser(i)}>{u.active ? 'Suspend' : 'Activate'}</button>
                <button type="button" className="fr-link" onClick={() => toast(`Reset link sent to ${u.name}`)}>Send reset link</button>
              </span>
            </LedgerRow>
          );
        })}
      </Ledger>

      <div className="w-4 stack-col">
        <Paper tilt={0.6} title="Accounts by role">
          <ul className="ruled">
            {[['Patients', 1248], ['Nurses', 46], ['Doctors', 38], ['Vendors', 21], ['Agents', 6]].map(([n, v]) => <li key={n}><span /><b>{n}</b><span className="lg-num">{v.toLocaleString()}</span></li>)}
          </ul>
        </Paper>
        <Paper hold="clip" tilt={-0.6} title="Sign-ups this week">
          <PenBars data={[18, 22, 15, 27, 31, 12, 20]} labels={['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri']} label="Sign-ups per day this week" today={false} />
        </Paper>
      </div>
    </Wall>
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
  const top = Math.max(...rv.map((x) => x[1]));
  const pending = db.PAYO.filter((p) => !p.paid).reduce((a, p) => a + p.amount, 0);
  const subs = Object.values(db.SUBS).reduce((a, b) => a + b, 0);
  const refunds = db.ORD.filter((o) => o.st === 5).length;

  return (
    <Wall id="afin" labelledBy="afin-title" className="wall-admin">
      <WallHead
        id="afin-title"
        title="Finance and payouts"
        sub={`${egp(rt)} earned this month from ${subs} plan subscribers and every service. ${pending ? `${egp(pending)} waits to be paid out.` : 'Every payout is approved.'}${refunds ? ` ${refunds} refunded.` : ''}`}
      />

      <Ledger className="w-7" tilt={-0.3} title="Revenue by service" sub="This month" cols="minmax(0,110px) minmax(0,1fr) auto">
        {rv.map(([n, v]) => (
          <LedgerRow key={n}>
            <b className="lg-name">{n}</b>
            <span className="pen-meter" style={{ '--p': `${(v / top) * 100}%` }} aria-hidden="true" />
            <span className="lg-num">{egp(v)}</span>
          </LedgerRow>
        ))}
        <LedgerRow className="is-total">
          <b className="lg-name">Total</b>
          <span />
          <b className="lg-num">{egp(rt)}</b>
        </LedgerRow>
      </Ledger>

      <div className="w-5 stack-col">
        <Ledger hold="clip" tilt={0.5} title="Provider payouts" cols="minmax(0,1fr) auto auto">
          {db.PAYO.map((p, i) => (
            <LedgerRow key={p.name}>
              <span className="lg-main"><b>{p.name}</b></span>
              <span className="lg-num">{egp(p.amount)}</span>
              {p.paid ? <span className="wl-status is-ok">Paid</span> : <button type="button" className="fr-quiet is-small" onClick={() => approvePayout(i)}>Approve</button>}
            </LedgerRow>
          ))}
        </Ledger>
        <Paper tilt={-0.6} title="Plan prices" sub="Per month. Current subscribers keep their price until renewal.">
          <ul className="ruled">
            {Object.keys(db.PLP).map((k) => (
              <li key={k}>
                <span>{db.SUBS[k]} subscribers</span>
                <b>{k}</b>
                <Stepper
                  small
                  label={`${k} price`}
                  value={egp(db.PLP[k])}
                  onDec={() => setDb((d) => ({ ...d, PLP: { ...d.PLP, [k]: Math.max(50, d.PLP[k] - 50) } }))}
                  onInc={() => setDb((d) => ({ ...d, PLP: { ...d.PLP, [k]: d.PLP[k] + 50 } }))}
                />
              </li>
            ))}
          </ul>
        </Paper>
      </div>
    </Wall>
  );
}

/* ---------------- Safety and privacy ---------------- */
export function AdminSafety() {
  const { db, setDb, emit } = useApp();
  const SAF = db.SAF;
  const set = (patch) => setDb((d) => ({ ...d, SAF: { ...d.SAF, ...patch } }));
  const flip = (key, i) => { const a = [...SAF[key]]; a[i] = a[i] ? 0 : 1; set({ [key]: a }); };

  return (
    <Wall id="asaf" labelledBy="asaf-title" className="wall-admin">
      <WallHead id="asaf-title" title="Safety and privacy" sub="The rules triage follows, and who approved them." />

      <div className="w-7 stack-col">
        <Paper tilt={-0.4} title="Triage rules">
          <div className="vf-field">
            <span className="vf-label">AI routing</span>
            <Seg
              label="AI routing"
              options={[['on', 'AI suggests, agent confirms'], ['off', 'Every case to a human']]}
              value={SAF.ai ? 'on' : 'off'}
              onChange={(v) => {
                if ((v === 'on') === !!SAF.ai) return;
                set({ ai: v === 'on' ? 1 : 0 });
                emit('🧠', `Admin turned AI routing ${v}`, 'Admin', 0);
              }}
            />
          </div>
          <div className="vf-field">
            <span className="vf-label">Elderly go first from age</span>
            <Stepper label="elderly age" value={SAF.age} onDec={() => set({ age: Math.max(50, SAF.age - 1) })} onInc={() => set({ age: SAF.age + 1 })} />
          </div>
          <div className="vf-field">
            <span className="vf-label">Warning signs that stop the form and show Call 123</span>
            <Ticks label="Warning signs" className="is-row" options={WARN_SIGNS} value={WARN_SIGNS.filter((_, i) => SAF.ws[i])} onToggle={(w) => flip('ws', WARN_SIGNS.indexOf(w))} />
          </div>
        </Paper>
        <Ledger hold="clip" tilt={0.4} title="Clinician sign-off" cols="minmax(0,1fr) auto">
          {QA_ITEMS.map((q, i) => (
            <LedgerRow key={q}>
              <span className="lg-main"><b>{q}</b><small>{SAF.qa[i] ? 'Approved by a clinician' : 'Waiting for a clinician'}</small></span>
              {SAF.qa[i] ? <span className="wl-status is-ok">Approved</span> : (
                <button
                  type="button"
                  className="fr-quiet is-small"
                  onClick={() => { const qa = [...SAF.qa]; qa[i] = 1; set({ qa }); emit('🩺', `Clinician approved: ${q}`, 'Admin', 0); }}
                >
                  Approve
                </button>
              )}
            </LedgerRow>
          ))}
        </Ledger>
      </div>

      <div className="w-5 stack-col">
        <Paper tilt={0.6} title="Privacy" sub="Law 151 of 2020 on personal data.">
          <Ticks label="Privacy settings" options={PRIVACY} value={PRIVACY.filter((_, i) => SAF.pd[i])} onToggle={(p) => flip('pd', PRIVACY.indexOf(p))} />
          <div className="vf-field">
            <span className="vf-label">Sign staff out after</span>
            <Stepper label="idle timeout" value={`${SAF.idle} min`} onDec={() => set({ idle: Math.max(5, SAF.idle - 5) })} onInc={() => set({ idle: SAF.idle + 5 })} />
          </div>
        </Paper>
        <EventStrip title="Audit log" tilt={-0.7} events={db.EV.slice(0, 6)} foot="Kept for two years, read-only." />
      </div>
    </Wall>
  );
}

/* ---------------- Operations: one ledger per field team ---------------- */
const OPS_TABS = [
  ['caretakers', 'Caretakers'],
  ['labs', 'Lab technicians'],
  ['delivery', 'Delivery'],
  ['equipment', 'Equipment sellers'],
];

export function AdminOperations() {
  const [tab, setTab] = useState('caretakers');

  return (
    <Wall id="aops" labelledBy="aops-title" className="wall-admin">
      <WallHead
        id="aops-title"
        title="Field operations"
        sub={`${CARETAKERS.length} caretakers on duty, ${LAB_TECHS.length} lab technicians out, ${DELIVERY_STAFF.length} deliveries moving, ${EQUIP_SELLERS.length} equipment sellers listed.`}
      >
        <Seg label="Field team" options={OPS_TABS} value={tab} onChange={setTab} />
      </WallHead>

      {tab === 'caretakers' && (
        <Ledger className="w-12" hold="clip" title="Caretakers" sub="Trained and background-checked. Some also hold a nursing qualification." cols="44px minmax(0,1fr) 64px 110px 96px" head={['', 'Name', 'Rating', 'Rate', 'Status']}>
          {CARETAKERS.map((c) => (
            <LedgerRow key={c.id}>
              <Avatar o={c.o} size={44} />
              <span className="lg-main"><b>{c.n}</b><small>{c.s} · {c.exp} years</small></span>
              <span className="lg-num">{c.r}</span>
              <span className="lg-num">EGP {c.rate} / hr</span>
              <span className="wl-status is-ok">On duty</span>
            </LedgerRow>
          ))}
        </Ledger>
      )}

      {tab === 'labs' && (
        <Ledger className="w-12" hold="clip" title="Lab technicians" sub="Each one leaves with a service and an exact address." cols="44px minmax(0,1fr) 140px 110px" head={['', 'Name', 'Next visit', 'Status']}>
          {LAB_TECHS.map((t) => (
            <LedgerRow key={t.n}>
              <Avatar o={t.o} size={44} />
              <span className="lg-main"><b>{t.n}</b><small>{t.service} · {t.area}</small></span>
              <span className="lg-num">{t.next}</span>
              <span className="wl-status is-mut">{t.st}</span>
            </LedgerRow>
          ))}
        </Ledger>
      )}

      {tab === 'delivery' && (
        <Ledger className="w-12" hold="clip" title="Medical delivery" sub="Couriers carry medicine, equipment and signed papers. Every trip is linked to a case." cols="44px minmax(0,1fr) 90px 110px" head={['', 'Courier', 'Arrives in', 'Status']}>
          {DELIVERY_STAFF.map((d) => (
            <LedgerRow key={d.n}>
              <Avatar o={d.o} size={44} />
              <span className="lg-main"><b>{d.n}</b><small>{d.zone} · {d.order}</small></span>
              <span className="lg-num">{d.eta}</span>
              <span className="wl-status is-mut">{d.st}</span>
            </LedgerRow>
          ))}
        </Ledger>
      )}

      {tab === 'equipment' && (
        <Ledger className="w-12" hold="clip" title="Equipment sellers" sub="Vetted before they can list medical equipment." cols="44px minmax(0,1fr) 130px 64px 120px" head={['', 'Seller', 'Area', 'Rating', 'Status']}>
          {EQUIP_SELLERS.map((s) => (
            <LedgerRow key={s.n}>
              <span className="lg-icon"><Glyph e={s.icon} size={20} /></span>
              <span className="lg-main"><b>{s.n}</b><small>{s.items} · {s.orders} orders</small></span>
              <span className="lg-num">{s.area}</span>
              <span className="lg-num">{s.rating}</span>
              <span className={`wl-status ${s.verified ? 'is-ok' : 'is-mut'}`}>{s.verified ? 'Verified' : 'Under review'}</span>
            </LedgerRow>
          ))}
        </Ledger>
      )}
    </Wall>
  );
}
