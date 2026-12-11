import { MP, P } from './data';

export const ROLE_META = {
  patient: {
    label: 'Patient portal',
    short: 'Patient',
    emoji: '🧑',
    who: 'Mona Said',
    note: 'Homecare, triage, visits, orders and records',
    nav: 'home',
    avatar: MP,
  },
  doctor: {
    label: 'Doctor portal',
    short: 'Doctor',
    emoji: '🩺',
    who: 'Dr. Nour Adel',
    note: 'Consult queue, prescriptions, results and paperwork',
    nav: 'doc1',
    avatar: P[0],
  },
  nurse: {
    label: 'Nurse portal',
    short: 'Nurse',
    emoji: '💉',
    who: 'Nurse Hana',
    note: 'Today\u2019s visits, requests, charts and schedule',
    nav: 'nurse1',
    avatar: P[3],
  },
  admin: {
    label: 'Admin portal',
    short: 'Admin',
    emoji: '🛡️',
    who: 'Dina Fouad',
    note: 'Whole platform: cases, providers, users and finance',
    nav: 'adm1',
    avatar: null,
  },
};

export const ROLES = ['patient', 'nurse', 'doctor', 'admin'];

export const DEMO_ACCOUNTS = [
  { email: 'mona@sunrise.clinic', password: '1234', role: 'patient' },
  { email: 'dr.nour@sunrise.clinic', password: '1234', role: 'doctor' },
  { email: 'nurse.hana@sunrise.clinic', password: '1234', role: 'nurse' },
  { email: 'admin@sunrise.clinic', password: '1234', role: 'admin' },
];

/**
 * Rule-based routing: the email address picks the portal.
 * admin* -> admin, nurse* -> nurse, dr* or doctor* -> doctor, everything else -> patient.
 */
export function detectRole(email = '') {
  const local = String(email).split('@')[0].toLowerCase().trim();
  if (!local) return null;
  if (local.includes('admin')) return 'admin';
  if (local.includes('nurse')) return 'nurse';
  if (local.startsWith('dr') || local.includes('doctor')) return 'doctor';
  return 'patient';
}

export function userFromEmail(email) {
  const role = detectRole(email) || 'patient';
  return { email, role, name: ROLE_META[role].who };
}

const KEY = 'sunrise.session.v1';

export function loadSession() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const u = JSON.parse(raw);
    if (u && u.email && ROLE_META[u.role]) return u;
  } catch {
    /* ignore corrupt demo session */
  }
  return null;
}

export function saveSession(user) {
  try {
    if (user) localStorage.setItem(KEY, JSON.stringify(user));
    else localStorage.removeItem(KEY);
  } catch {
    /* storage may be unavailable in private mode */
  }
}
