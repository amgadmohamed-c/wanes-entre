import React, { useEffect } from 'react';
import { NAVS } from './data';
import { useApp } from './store';
import Login from './pages/Login';
import Nav from './components/Nav';
import AccountBar from './components/AccountBar';
import Sheet from './components/Sheet';
import Toast from './components/Toast';
import { FridgeWallpaper } from './components/fridge';
import Tour from './components/Tour';
import {
  PatientHome, PatientTriage, PatientCare, PatientVisits, PatientOrders, PatientRecords, PatientPlans,
} from './pages/patient';
import {
  NurseVisits, NurseRequests, NursePatients, NurseNotes, NurseSchedule, NurseEarnings,
} from './pages/nurse';
import {
  DoctorQueue, DoctorPrescribe, DoctorPatients, DoctorAppointments, DoctorResults, DoctorPapers, DoctorInsights,
} from './pages/doctor';
import {
  AdminOverview, AdminCases, AdminOrders, AdminProviders, AdminUsers, AdminFinance, AdminSafety, AdminOperations,
} from './pages/admin';

const MAP = {
  home: PatientHome, tri: PatientTriage, care: PatientCare, visits: PatientVisits,
  orders: PatientOrders, rec: PatientRecords, plans: PatientPlans,
  nurse1: NurseVisits, nreq: NurseRequests, npat: NursePatients, nurse2: NurseNotes,
  nsch: NurseSchedule, nearn: NurseEarnings,
  doc1: DoctorQueue, doc2: DoctorPrescribe, dpat: DoctorPatients, dapp: DoctorAppointments,
  dres: DoctorResults, dpap: DoctorPapers, dins: DoctorInsights,
  adm1: AdminOverview, acas: AdminCases, aord: AdminOrders, aops: AdminOperations, adm2: AdminProviders,
  ausr: AdminUsers, afin: AdminFinance, asaf: AdminSafety,
};

/* The page key drives both the transition and the document title. */
function usePageKey(user, page) {
  const nav = (user && NAVS[user.role]) || NAVS.patient;
  const found = nav.find((n) => n[0] === page);
  return { key: found ? page : nav[0][0], label: (found || nav[0])[1] };
}

function Page() {
  const { user, page } = useApp();
  const { key } = usePageKey(user, page);
  const Comp = MAP[key];
  return (
    <div className="page" key={key}>
      <Comp />
    </div>
  );
}

export default function App() {
  const { user, page } = useApp();
  const label = usePageKey(user, page).label;

  useEffect(() => {
    if (!user) {
      document.title = 'WANES · Care that feels closer.';
      return;
    }
    const portal = user.role === 'patient' ? 'Homecare' : `${user.role[0].toUpperCase()}${user.role.slice(1)}`;
    document.title = `${label} · ${portal} · WANES`;
  }, [user, label]);

  if (!user) return <Login />;

  return (
    <>
      <FridgeWallpaper />
      <div className="app">
        <Nav />
        <main className="main">
          <AccountBar />
          <Page />
        </main>
      </div>
      <Sheet />
      <Toast />
      <Tour />
    </>
  );
}
