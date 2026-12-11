import React from 'react';
import { NAVS } from './data';
import { useApp } from './store';
import Login from './pages/Login';
import Nav from './components/Nav';
import AccountBar from './components/AccountBar';
import Sheet from './components/Sheet';
import Toast from './components/Toast';
import { Blobs } from './components/art';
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

function Page() {
  const { user, page } = useApp();
  const nav = NAVS[user.role] || NAVS.patient;
  const key = nav.some((n) => n[0] === page) ? page : nav[0][0];
  const Comp = MAP[key];
  return <Comp />;
}

export default function App() {
  const { user } = useApp();
  if (!user) return <Login />;

  return (
    <>
      <Blobs />
      <div className="app">
        <Nav />
        <main>
          <AccountBar />
          <Page />
        </main>
      </div>
      <Sheet />
      <Toast />
    </>
  );
}
