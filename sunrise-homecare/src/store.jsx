import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  APP_SEED, CS_SEED, D_RX_SEED, EV_SEED, MP, NT, ORD_SEED, OUT, P, PAP_SEED, PAYO_SEED,
  PLP, PRC, PV_SEED, REQ_SEED, RESU_SEED, SAF, SUBS, TR, TP, USR_SEED, VF_SEED, VIS_SEED,
  PT_SEED, DS_SEEN, DRG, mk, CARETAKERS, TOUR_STEPS,
} from './data';
import { ROLE_META, detectRole, loadSession, saveSession } from './auth';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const ev = (ic, tx, who, mine = 1) => [ic, tx, now(), who, mine];

function seed() {
  return {
    providers: P.map((p) => ({ ...p })),
    CS: CS_SEED.map((c) => [...c]),
    EV: EV_SEED.map((e) => [...e]),
    VIS: VIS_SEED.map((v) => ({ ...v })),
    NT: NT.map((n) => [...n]),
    REM: [
      ['✅', 'Insurance remark', 'Signed by Dr. Neblo · today', 'var(--accent-soft)'],
      ['✅', 'Sick leave paper', 'Signed by Dr. Omar · 2 Apr', 'var(--accent-soft)'],
      ['⏳', 'Referral form', 'Waiting for signature', 'var(--accent-soft)'],
    ],
    RS: [['Amoxicillin 500 mg', 85], ['Paracetamol 1 g', 40], ['Vitamin D3', 60]],
    TESTS: ['CBC', 'HbA1c'],
    ORD: ORD_SEED.map((o) => ({ ...o })),
    APP: APP_SEED.map((a) => ({ ...a })),
    RESU: RESU_SEED.map((r) => ({ ...r, rows: r.rows.map((x) => [...x]) })),
    PAP: PAP_SEED.map((p) => ({ ...p })),
    PV: PV_SEED.map((p) => [...p]),
    VF: VF_SEED.map((v) => [...v]),
    REQ: REQ_SEED.map((r) => ({ ...r })),
    PT: PT_SEED.map((p) => ({ ...p })),
    USR: USR_SEED.map((u) => ({ ...u })),
    PAYO: PAYO_SEED.map((p) => ({ ...p })),
    PRC: { ...PRC },
    PLP: { ...PLP },
    SUBS: { ...SUBS },
    SAF: { ...SAF, ws: [...SAF.ws], qa: [...SAF.qa], pd: [...SAF.pd] },
    D_RX: D_RX_SEED.map((r) => [...r]),
    DS: { cur: null, fin: [], seen: DS_SEEN.map((x) => [...x]), msg: {} },
    DP: { pt: '', d: [], t: [], r: [] },
    X: {
      rad: 5, duty: 1, sk: ['Wound care', 'Injections', 'Elderly care'], pp: 0, q: '', nacc: 0,
      cf: 'All', of: 'All', uf: 'All', uq: '', rs: 0, rc: [], ps: 0, on: 1, ap: 0, mg: {},
      sh: { Sat: [1, 0], Mon: [1, 1], Wed: [0, 1], Thu: [1, 1], Fri: [1, 0] },
      lv: [], sl: ['6:30 pm', '8:00 pm'], ag: [1, 1, 0],
    },
    S: {
      tn: 'Elderly sitting', tt: '5:00 pm', days: ['Sat', 'Mon', 'Wed'], fq: 'Regular', sub: '',
      medOrdered: false, ls: 'Tomorrow 8 am', labBooked: false, cond: 'All', mode: 'All',
      cm: 'Clinic', cd: 'Sat', cs: '6:30 pm', rad: 'X-ray', rq: 0, plan: 'Family',
      ct: 'a1', ctFrom: '9 am', ctTo: '3 pm', ctSame: true,
    },
    NS: { v: 0, temp: 37.2, sug: 120, bp: '120/80', wd: 'Clean', ck: [], note: '' },
    JI: 3,
    vitals: { hr: 78, temp: 38.4, sugar: 126 },
    uploaded: false,
  };
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(loadSession);
  const [page, setPage] = useState(() => (user ? ROLE_META[user.role].nav : null));
  const [db, setDb] = useState(seed);
  const [sheet, setSheet] = useState(null);
  const [tour, setTour] = useState(null);
  const [toastState, setToastState] = useState(null);

  useEffect(() => {
    document.body.dataset.role = user?.role || 'patient';
  }, [user]);

  useEffect(() => {
    if (!toastState) return undefined;
    const t = setTimeout(() => setToastState(null), 2400);
    return () => clearTimeout(t);
  }, [toastState]);

  const toast = useCallback((msg) => setToastState({ msg, id: Date.now() }), []);

  const go = useCallback((p) => {
    setPage(p);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  /* ---------- guided patient demo ---------- */
  const startTour = useCallback(() => setTour(0), []);
  const tourNext = useCallback(() => {
    setTour((t) => (t == null ? null : Math.min(t + 1, TOUR_STEPS.length - 1)));
  }, []);
  const tourPrev = useCallback(() => {
    setTour((t) => (t == null ? null : Math.max(t - 1, 0)));
  }, []);
  const tourClose = useCallback(() => setTour(null), []);

  const emit = useCallback((ic, tx, who, mine = 1) => {
    setDb((d) => ({ ...d, EV: [ev(ic, tx, who, mine), ...d.EV] }));
  }, []);

  const signIn = useCallback((email) => {
    const role = detectRole(email) || 'patient';
    const u = { email, role, name: ROLE_META[role].who };
    saveSession(u);
    setUser(u);
    setPage(ROLE_META[role].nav);
    setTour(role === 'patient' ? 0 : null);
  }, []);

  const signOut = useCallback(() => {
    saveSession(null);
    setUser(null);
    setPage(null);
    setSheet(null);
    setTour(null);
  }, []);

  /* ---------- shared sheets ---------- */
  const openSos = useCallback(() => setSheet({ kind: 'sos' }), []);
  const openBook = useCallback((provider) => setSheet({ kind: 'book', provider }), []);
  const openTri = useCallback((step = 0, answers = []) => setSheet({ kind: 'triage', step, answers }), []);

  const finishTriage = useCallback((answers) => {
    const [w, wh, dur, cond] = answers;
    let o = wh === 2 ? 1 : wh === 3 ? 2 : 3;
    const risk = cond < 2;
    if (o === 3 && ((dur > 0 && risk) || dur === 2)) o = 2;
    const hi = (w === 0 && 72 >= db.SAF.age) || risk || dur === 2;
    const mine = w === 0;
    const condition = ['Wound or injection', 'Fever or pain', 'Mild symptoms'][wh - 2] || 'Triage';

    setDb((d) => {
      const CS = d.CS.filter((c) => !c[6]);
      CS.push([
        mine ? 'Ashraqat (you)' : 'New patient',
        mine ? 72 : 40,
        condition,
        hi ? 1 : 0,
        o,
        mine ? MP : mk('q9', '#FFE9A8', '#E8B18B', '#3A2A2A', 'short', '#6C4CF1'),
        mine ? 1 : 0,
      ]);
      return {
        ...d,
        CS,
        JI: 1,
        EV: [ev('🧭', `Triage: ${OUT[o][0].toLowerCase()} suggested`, 'AI'), ...d.EV],
      };
    });

    const note = 'A care coordinator confirms the next step. This is a routing suggestion, not a diagnosis.';
    if (o === 1) {
      setSheet({
        kind: 'result', title: 'Caretaker visit', art: { type: 'avatar', o: CARETAKERS[0].o },
        message: `A trained caretaker can be with you at home today. ${note}`,
        primary: { label: 'Book a caretaker', action: 'bookNurse' },
      });
    } else if (o === 2) {
      setSheet({
        kind: 'result', title: 'Doctor now', art: { type: 'avatar', o: P[0] },
        message: `A doctor is ready to chat with you. ${note}`,
        primary: { label: 'Open consultation', action: 'care' },
      });
    } else {
      setSheet({
        kind: 'result', title: 'Self-care', art: { type: 'emoji', char: '🌿' },
        message: `Rest, drink water and watch for changes. ${note}`,
        primary: { label: 'Talk to a doctor anyway', action: 'care' },
      });
    }
  }, [db.SAF.age]);

  const triPick = useCallback((i, j) => {
    if (!sheet || sheet.kind !== 'triage') return;
    const answers = [...sheet.answers];
    answers[i] = j;
    if (i === 1 && j < 2) {
      setDb((d) => {
        const CS = d.CS.filter((c) => !c[6]);
        CS.push(['Ashraqat (you)', 72, 'Emergency warning sign', 1, 0, MP, 1]);
        return {
          ...d,
          CS,
          EV: [ev('🚑', 'Warning sign found · told to call 123', 'AI'), ...d.EV],
        };
      });
      setSheet({
        kind: 'result', tone: 'red', title: 'Call 123 now', art: { type: 'emoji', char: '📞' },
        message: 'Do not wait for an online answer. Keep the patient still and stay with them.',
        primary: { label: '📞 Call 123', action: 'sos' },
      });
      return;
    }
    if (i < 3) setSheet({ kind: 'triage', step: i + 1, answers });
    else finishTriage(answers);
  }, [sheet, finishTriage]);

  const confirmBooking = useCallback((provider, time) => {
    setDb((d) => {
      let VIS = d.VIS;
      let JI = d.JI;
      if (provider.k === 'Nurse' || provider.k === 'Caretaker') {
        VIS = [...d.VIS.filter((v) => !v.me), {
          n: 'Ashraqat', a: 72, s: provider.s, t: time, ad: 'Giza (home)', st: 0, me: 1, o: provider.o || provider,
        }];
        JI = 2;
      }
      return {
        ...d,
        VIS,
        JI,
        EV: [ev('🤝', `Booked ${provider.n} · ${time}`, 'Patient', 1), ...d.EV],
      };
    });
    setSheet({
      kind: 'result', title: 'Confirmed', art: { type: 'avatar', o: provider.o || provider },
      message: `${provider.n} · ${time} · EGP ${provider.p || provider.rate}. Saved to your care plan.`,
      primary: { label: 'Done', action: 'close' },
    });
  }, []);

  /* ---------- patient actions ---------- */
  const setForm = useCallback((patch) => setDb((d) => ({ ...d, S: { ...d.S, ...patch } })), []);

  const bookHomeVisit = useCallback((sv, t) => {
    setDb((d) => ({
      ...d,
      VIS: [...d.VIS.filter((v) => !v.me), { n: 'Ashraqat', a: 72, s: sv, t, ad: 'Giza (home)', st: 0, me: 1, o: MP }],
      JI: 2,
      EV: [ev('🤝', `Caretaker visit booked · ${sv} · ${t}`, 'Patient'), ...d.EV],
    }));
    setSheet({
      kind: 'result', title: 'Booked', art: { type: 'avatar', o: CARETAKERS[0].o },
      message: `${sv} at ${t} with a trained caretaker. Saved to case HC-1042.`,
      primary: { label: 'Done', action: 'close' },
    });
  }, []);

  const bookCaretaker = useCallback((caretaker, from, to, hours, same) => {
    const rate = caretaker.rate || 120;
    const total = Math.max(1, Number(hours) || 1) * rate;
    setDb((d) => ({
      ...d,
      VIS: [...d.VIS.filter((v) => !v.me), {
        n: 'Ashraqat', a: 72, s: `Caretaker · ${caretaker.s}`, t: `${from} – ${to}`,
        ad: 'Giza (home)', st: 0, me: 1, o: caretaker.o, ct: 1, same,
      }],
      JI: 2,
      EV: [ev('🤝', `Caretaker booked · ${caretaker.n} · ${from}–${to}`, 'Patient'), ...d.EV],
      S: { ...d.S, ctSame: same },
    }));
    setSheet({
      kind: 'result', title: 'Caretaker booked', art: { type: 'avatar', o: caretaker.o },
      message: `${caretaker.n} will be with you ${from} – ${to}. Total EGP ${total}.${same ? ' The same caretaker is requested for every visit.' : ''}`,
      primary: { label: 'Done', action: 'close' },
    });
  }, []);

  const bookClinic = useCallback((mode, day, slot) => {
    setDb((d) => ({
      ...d,
      APP: [...d.APP, { t: slot, n: 'Ashraqat (you)', k: 'Online', st: 0, me: 1 }],
      EV: [ev('💬', `Online consultation booked · ${day} ${slot}`, 'Patient'), ...d.EV],
    }));
    setSheet({
      kind: 'result', title: 'Confirmed', art: { type: 'avatar', o: P[1] },
      message: `Online consultation: ${day} at ${slot}. Saved to case HC-1042.`,
      primary: { label: 'Done', action: 'close' },
    });
  }, []);

  const orderMedicine = useCallback(() => {
    setDb((d) => {
      const tot = d.RS.filter((r) => r[0] !== 'Vitamin D3').reduce((a, r) => a + r[1], 0)
        + (d.S.sub === 'ok' ? 55 : 0) + d.PRC['Delivery fee'];
      return {
        ...d,
        S: { ...d.S, medOrdered: true },
        ORD: [{ id: `#${2046 + d.ORD.length}`, ic: '💊', pt: 'Ashraqat (you)', vendor: 'Nile Pharmacy', price: tot, st: 2 }, ...d.ORD],
        EV: [ev('🛵', 'Medicine ordered · medical delivery assigned', 'Pharmacy'), ...d.EV],
      };
    });
  }, []);

  const bookLab = useCallback(() => {
    if (db.S.labBooked) return;
    setDb((d) => ({
      ...d,
      S: { ...d.S, labBooked: true },
      ORD: [{ id: `#${2046 + d.ORD.length}`, ic: '🧪', pt: 'Ashraqat (you)', vendor: 'Care Lab', price: d.TESTS.reduce((a, t) => a + (TP[t] || 0), 0), st: 1 }, ...d.ORD],
      EV: [ev('🧪', `Home lab booked · ${d.S.ls}`, 'Patient'), ...d.EV],
    }));
    toast(`Booked ${db.S.ls}`);
    setTimeout(() => {
      setDb((d) => ({
        ...d,
        RESU: [{ pt: 'Ashraqat (you)', test: d.TESTS.join(' + '), rows: d.TESTS.flatMap((t) => TR[t] || []), st: 0, me: 1 }, ...d.RESU],
        EV: [ev('📊', 'Results ready · sent to Dr. Neblo', 'Lab'), ...d.EV],
      }));
    }, 4000);
  }, [db.S.labBooked, db.S.ls, toast]);

  const orderEquipment = useCallback((name, price) => {
    setDb((d) => ({
      ...d,
      ORD: [{
        id: `#${2046 + d.ORD.length}`, ic: '🦽', pt: 'Ashraqat (you)', vendor: 'MediRent',
        price: Number(String(price).replace(/\D/g, '')) || 0, st: 0,
      }, ...d.ORD],
      EV: [ev('🦽', `${name} ordered`, 'Patient'), ...d.EV],
    }));
    toast(`${name} added to orders`);
  }, [toast]);

  const askRadiology = useCallback(() => {
    setDb((d) => ({
      ...d,
      S: { ...d.S, rq: 1 },
      EV: [ev('🩻', 'Radiology request sent to Dr. Neblo', 'Patient'), ...d.EV],
    }));
  }, []);

  const bookRadiology = useCallback((type) => {
    if (!db.S.rq) {
      toast('A doctor request is needed first');
      return;
    }
    setSheet({
      kind: 'result', title: 'Booked', art: { type: 'emoji', char: '🩻' },
      message: `Home ${type} booked. A doctor request is attached to case HC-1042.`,
      primary: { label: 'Done', action: 'close' },
    });
    emit('🩻', `Home ${type} booked`, 'Patient');
  }, [db.S.rq, toast, emit]);

  const uploadInsurance = useCallback(() => {
    if (db.uploaded) return;
    setDb((d) => ({
      ...d,
      uploaded: true,
      PAP: [{ pt: 'Ashraqat (you)', ty: 'Insurance claim form', st: 0, me: 1 }, ...d.PAP],
      EV: [ev('📎', 'Insurance paper uploaded', 'Patient'), ...d.EV],
    }));
  }, [db.uploaded]);

  /* ---------- nurse actions ---------- */
  const advanceVisit = useCallback((i) => {
    setDb((d) => {
      const v = d.VIS[i];
      if (!v || v.st >= 3) return d;
      const st = v.st + 1;
      const m = [null, ['🚗', 'is on the way'], ['🏠', 'checked in · visit started'], ['✅', 'visit completed']][st];
      const NS = st === 3 ? { ...d.NS, v: i } : d.NS;
      return {
        ...d,
        VIS: d.VIS.map((x, k) => (k === i ? { ...x, st } : x)),
        JI: v.me ? [0, 2, 3, 4][st] : d.JI,
        NS,
        EV: [ev(m[0], `Nurse Hana ${m[1]}${v.me ? '' : ` · ${v.n}`}`, 'Nurse', v.me ? 1 : 0), ...d.EV],
      };
    });
  }, []);

  const toggleCheck = useCallback((item) => {
    setDb((d) => {
      const ck = d.NS.ck.includes(item) ? d.NS.ck.filter((x) => x !== item) : [...d.NS.ck, item];
      return { ...d, NS: { ...d.NS, ck } };
    });
  }, []);

  const setNs = useCallback((patch) => setDb((d) => ({ ...d, NS: { ...d.NS, ...patch } })), []);

  const saveVitals = useCallback(() => {
    setDb((d) => {
      const v = d.VIS[d.NS.v] || d.VIS[0];
      const NT = v?.me
        ? [[now(), `BP ${d.NS.bp} · ${d.NS.temp} °C · wound ${d.NS.wd.toLowerCase()}${d.NS.note ? ` · ${d.NS.note}` : ''}`, 'var(--accent-soft)', '🩹'], ...d.NT]
        : d.NT;
      return {
        ...d,
        NT,
        vitals: { ...d.vitals, temp: d.NS.temp, sugar: d.NS.sug },
        NS: { ...d.NS, note: '' },
        EV: [ev('🩹', `Notes saved by Nurse Hana · BP ${d.NS.bp} · ${d.NS.temp} °C${v?.me ? '' : ` · ${v?.n || ''}`}`, 'Nurse', v?.me ? 1 : 0), ...d.EV],
      };
    });
    toast('Saved to the case · family can see it');
  }, [toast]);

  const escalate = useCallback(() => {
    setDb((d) => {
      const v = d.VIS[d.NS.v] || d.VIS[0];
      const pt = v.me ? 'Ashraqat (you)' : v.n;
      const CS = [...d.CS];
      const k = CS.findIndex((c) => c[0] === pt);
      if (k >= 0) CS[k] = [...CS[k].slice(0, 3), 1, 2, ...CS[k].slice(5)];
      else CS.push([pt, v.a, 'Escalated by nurse', 1, 2, v.o]);
      return {
        ...d,
        CS,
        EV: [ev('🚩', `Nurse escalated to doctor · ${v.n} · wound ${d.NS.wd.toLowerCase()}`, 'Nurse', v.me ? 1 : 0), ...d.EV],
      };
    });
    toast('Doctor queue updated');
  }, [toast]);

  const acceptRequest = useCallback((i) => {
    if (!db.X.duty) {
      toast('Go on duty first');
      return;
    }
    setDb((d) => {
      const r = d.REQ[i];
      if (!r) return d;
      return {
        ...d,
        REQ: d.REQ.filter((_, k) => k !== i),
        VIS: [...d.VIS, { n: r.n, a: r.a, s: r.s, t: r.t, ad: `${r.d} away`, st: 0, o: r.o }],
        X: { ...d.X, nacc: d.X.nacc + 1 },
        EV: [ev('✅', `Nurse Hana accepted ${r.s} · ${r.n}`, 'Nurse', 0), ...d.EV],
      };
    });
  }, [db.X.duty, toast]);

  const declineRequest = useCallback((i) => {
    setDb((d) => {
      const r = d.REQ[i];
      if (!r) return d;
      return {
        ...d,
        REQ: d.REQ.filter((_, k) => k !== i),
        EV: [ev('✕', `Nurse Hana declined a request · ${r.n}`, 'Nurse', 0), ...d.EV],
      };
    });
  }, []);

  const giveMed = useCallback((patient, med, state) => {
    setDb((d) => ({
      ...d,
      X: { ...d.X, mg: { ...d.X.mg, [patient + med]: state } },
      EV: [ev(state === 1 ? '💊' : '⚠️', `${med} ${state === 1 ? 'given' : 'missed'} · ${patient}`, 'Nurse', patient === 'Ashraqat' ? 1 : 0), ...d.EV],
    }));
  }, []);

  const requestLeave = useCallback((days) => {
    if (!days.length) {
      toast('Pick days first');
      return;
    }
    emit('🏖️', `Nurse Hana requested leave: ${days.join(', ')}`, 'Nurse', 0);
    setDb((d) => ({ ...d, X: { ...d.X, lv: [] } }));
    toast('Sent to admin');
  }, [emit, toast]);

  /* ---------- doctor actions ---------- */
  const acceptPatient = useCallback((name) => {
    setDb((d) => ({
      ...d,
      DS: { ...d.DS, cur: name },
      EV: name.includes('you') ? [ev('🩺', 'Dr. Neblo joined your consultation', 'Doctor'), ...d.EV] : d.EV,
    }));
  }, []);

  const docMsg = useCallback((text) => {
    setDb((d) => {
      if (!d.DS.cur) return d;
      return {
        ...d,
        DS: {
          ...d.DS,
          msg: { ...d.DS.msg, [d.DS.cur]: [...(d.DS.msg[d.DS.cur] || []), ['d', text]] },
        },
      };
    });
  }, []);

  const finishConsult = useCallback(() => {
    setDb((d) => {
      if (!d.DS.cur) return d;
      const name = d.DS.cur;
      return {
        ...d,
        DS: { ...d.DS, fin: [...d.DS.fin, name], cur: null },
        EV: name.includes('you') ? [ev('✅', 'Consultation finished · summary ready', 'Doctor'), ...d.EV] : d.EV,
      };
    });
  }, []);

  const sendRx = useCallback(() => {
    const n = db.DP.d.length + db.DP.t.length + db.DP.r.length;
    if (!n) {
      toast('Pick at least one item');
      return;
    }
    setDb((d) => {
      const patient = d.DP.pt || d.CS[0][0];
      const me = patient.includes('you');
      const next = {
        ...d,
        D_RX: [[patient.replace(' (you)', ''), [...d.DP.d, ...d.DP.t].join(' · ') || 'Papers only', 'Sent', me ? 1 : 0], ...d.D_RX],
        DP: { pt: patient, d: [], t: [], r: [] },
        EV: [ev('💊', `Dr. Neblo sent ${n} items · prescription, tests, remarks`, 'Doctor', me ? 1 : 0), ...d.EV],
      };
      if (me) {
        if (d.DP.d.length) next.RS = d.DP.d.map((x) => [x, DRG[x] || 0]);
        if (d.DP.t.length) next.TESTS = [...d.DP.t];
        if (d.DP.r.length) next.REM = [...d.DP.r.map((r) => ['✅', r, 'Signed by Dr. Neblo · today', 'var(--accent-soft)']), ...d.REM];
        next.S = { ...d.S, medOrdered: false, labBooked: false, sub: '' };
      }
      return next;
    });
    toast('Sent to patient, pharmacy and lab');
  }, [db.DP, toast]);

  const startAppt = useCallback((i) => {
    setDb((d) => {
      const a = d.APP[i];
      if (!a) return d;
      return {
        ...d,
        APP: d.APP.map((x, k) => (k === i ? { ...x, st: x.st + 1 } : x)),
        EV: a.me ? [ev('🩺', `Dr. Neblo ${a.st + 1 === 1 ? 'started' : 'finished'} your appointment`, 'Doctor'), ...d.EV] : d.EV,
      };
    });
  }, []);

  const cancelAppt = useCallback((i) => {
    setDb((d) => {
      const a = d.APP[i];
      if (!a) return d;
      return {
        ...d,
        APP: d.APP.filter((_, k) => k !== i),
        EV: [ev('✕', `Appointment cancelled · ${a.n}`, 'Doctor', a.me ? 1 : 0), ...d.EV],
      };
    });
  }, []);

  const sendResults = useCallback(() => {
    setDb((d) => {
      const r = d.RESU[d.X.rs];
      if (!r) return d;
      return {
        ...d,
        RESU: d.RESU.map((x, k) => (k === d.X.rs ? { ...x, st: 1 } : x)),
        X: { ...d.X, rc: [] },
        EV: [ev('📊', `Dr. Neblo reviewed ${r.test} · ${d.X.rc.join(', ') || 'no action needed'}`, 'Doctor', r.me ? 1 : 0), ...d.EV],
      };
    });
  }, []);

  const signPaper = useCallback((i, yes) => {
    const p = db.PAP[i];
    if (!p) return;
    setDb((d) => {
      let REM = d.REM;
      if (yes && p.me) REM = [['✅', p.ty, 'Signed by Dr. Neblo · today', 'var(--accent-soft)'], ...d.REM];
      return {
        ...d,
        PAP: d.PAP.map((x, k) => (k === i ? { ...x, st: yes ? 1 : 2 } : x)),
        REM,
        EV: [ev(yes ? '✍️' : '✕', `${yes ? 'Signed ' : 'Rejected '}${p.ty} · ${p.pt.replace(' (you)', '')}`, 'Doctor', p.me ? 1 : 0), ...d.EV],
      };
    });

  }, [db.PAP]);

  /* ---------- admin actions ---------- */
  const verifyProvider = useCallback((i, ok) => {
    const p = db.PV[i];
    if (!p) return;
    setDb((d) => ({
      ...d,
      PV: d.PV.filter((_, k) => k !== i),
      VF: ok ? [[p[0], p[1].split(' ·')[0], '✓ today'], ...d.VF] : d.VF,
      EV: [ev(ok ? '✅' : '⛔', `${ok ? 'Admin verified ' : 'Admin rejected '}${p[0]}`, 'Admin', 0), ...d.EV],
    }));
  }, [db.PV]);

  const changePrice = useCallback((k, delta) => {
    setDb((d) => {
      const PRC2 = { ...d.PRC, [k]: Math.max(10, (d.PRC[k] || 0) + delta) };
      const providers = d.providers.map((p) => {
        const match = (k === 'Nurse visit' && p.k === 'Nurse')
          || (k === 'Doctor consult' && p.k === 'Doctor')
          || (k === 'Home lab' && p.k === 'Lab');
        return match ? { ...p, p: Math.max(10, p.p + delta) } : p;
      });
      return {
        ...d, PRC: PRC2, providers,
        EV: [ev('💰', `${k} price now EGP ${PRC2[k]}`, 'Admin', 0), ...d.EV],
      };
    });
  }, []);

  const advanceOrder = useCallback((i, action) => {
    setDb((d) => {
      const o = d.ORD[i];
      if (!o) return d;
      let st = o.st;
      if (action === 'refund') st = 5;
      else if (action === 'resolve') st = 3;
      else if (st < 3) st += 1;
      return {
        ...d,
        ORD: d.ORD.map((x, k) => (k === i ? { ...x, st } : x)),
        EV: [ev('📦', `${o.pt.replace(' (you)', '')} · ${o.ic} ${o.id} · ${['Placed', 'Preparing', 'On the way', 'Delivered', 'Disputed', 'Refunded'][st]}`, 'Vendor', o.pt.includes('you') ? 1 : 0), ...d.EV],
      };
    });
  }, []);

  const toggleUser = useCallback((i) => {
    setDb((d) => {
      const u = d.USR[i];
      if (!u) return d;
      return {
        ...d,
        USR: d.USR.map((x, k) => (k === i ? { ...x, active: x.active ? 0 : 1 } : x)),
        EV: [ev('🔒', `Admin ${u.active ? 'suspended' : 'activated'} ${u.name}`, 'Admin', 0), ...d.EV],
      };
    });
  }, []);

  const approvePayout = useCallback((i) => {
    setDb((d) => {
      const p = d.PAYO[i];
      if (!p) return d;
      return {
        ...d,
        PAYO: d.PAYO.map((x, k) => (k === i ? { ...x, paid: 1 } : x)),
        EV: [ev('💳', `Admin paid ${p.name}`, 'Admin', 0), ...d.EV],
      };
    });
  }, []);

  const setAgent = useCallback((i) => {
    setDb((d) => {
      const ag = [...d.X.ag];
      ag[i] = ag[i] ? 0 : 1;
      return { ...d, X: { ...d.X, ag } };
    });
  }, []);

  const value = {
    user, page, go, db, setDb, sheet, setSheet, toastState, toast, emit,
    signIn, signOut, tour, startTour, tourNext, tourPrev, tourClose,
    openSos, openBook, openTri, triPick, confirmBooking,
    setForm, bookHomeVisit, bookCaretaker, bookClinic, orderMedicine, bookLab, orderEquipment,
    askRadiology, bookRadiology, uploadInsurance,
    advanceVisit, toggleCheck, setNs, saveVitals, escalate, acceptRequest, declineRequest,
    giveMed, requestLeave,
    acceptPatient, docMsg, finishConsult, sendRx, startAppt, cancelAppt, sendResults, signPaper,
    verifyProvider, changePrice, advanceOrder, toggleUser, approvePayout, setAgent,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
