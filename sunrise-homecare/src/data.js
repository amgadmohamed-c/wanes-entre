/* Shared demo data for the Wanes homecare prototype. */

export const TAGLINE = 'Care that feels closer.';

/* Arabic first names for the demo accounts, for the greeting. */
export const AR_NAMES = { Ashraqat: 'أشرقت', Neblo: 'نبلو', Mona: 'منى', Nour: 'نور', Hana: 'هنا', Dina: 'دينا' };
const TITLES = /^(dr\.?|nurse|mr\.?|mrs\.?|ms\.?)$/i;
/* First real name in a display name, skipping titles like "Dr." or "Nurse". */
export const firstName = (name = '') => name.split(/\s+/).find((w) => w && !TITLES.test(w)) || '';
export const arabicName = (name) => AR_NAMES[firstName(name)] || '';

export const MP = { id: 'u', bg: '#EFE9FF', skin: '#E3B08C', hair: '#C9C4D9', style: 'bun', scrub: '#FF6A3D' };

export const P = [
  { id: 'n', k: 'Doctor', n: 'Dr. Neblo', s: 'Internal medicine', p: 250, r: 4.9, t: ['6:30 pm', '7:15 pm', '8:00 pm'], bg: '#FFD9C7', skin: '#EBB68F', hair: '#3A2A2A', style: 'bun', scrub: '#00A88F', steth: 1 },
  { id: 'o', k: 'Doctor', n: 'Dr. Omar Samy', s: 'Family medicine', p: 200, r: 4.8, t: ['7:00 pm', '7:45 pm', '9:00 pm'], bg: '#DCD3FF', skin: '#C98F6B', hair: '#241B1B', style: 'short', scrub: 'var(--accent)', glasses: 1, steth: 1 },
  { id: 's', k: 'Doctor', n: 'Dr. Salma Hany', s: 'Geriatrics', p: 300, r: 4.9, t: ['8:15 pm', '9:00 pm', '9:30 pm'], bg: '#FFE9A8', skin: '#E3A97F', hair: '#FF6A3D', style: 'hijab', scrub: '#fff', steth: 1 },
  { id: 'h', k: 'Nurse', n: 'Nurse Hana', s: 'Wound care · home visits', p: 150, r: 4.9, t: ['5:00 pm', '6:00 pm', '7:00 pm'], bg: '#D8F5EF', skin: '#F0C4A0', hair: '#6B3A1E', style: 'cap', cap: 'var(--accent)', scrub: 'var(--accent)', mask: 1 },
  { id: 'k', k: 'Nurse', n: 'Nurse Karim', s: 'Elderly care', p: 120, r: 4.7, t: ['Today 6 pm', 'Tomorrow 9 am'], bg: '#FFD9C7', skin: '#A9714F', hair: '#1D1A3A', style: 'curly', scrub: '#00A88F' },
  { id: 'l', k: 'Lab', n: 'Care Lab', s: 'Blood test at home', p: 180, r: 4.8, t: ['Tomorrow 8 am', 'Tomorrow 10 am'], bg: '#DCD3FF', skin: '#F2C9A7', hair: '#8A4B2A', style: 'bun', scrub: '#FF6A3D', mask: 1 },
  { id: 'm', k: 'Doctor', n: 'Dr. Yara Nabil', s: 'Cardiology', p: 220, r: 4.9, t: ['6:00 pm', '7:30 pm'], bg: '#FFE9A8', skin: '#D9A07A', hair: '#2B1F1F', style: 'hijab', scrub: 'var(--accent)', steth: 1 },
  { id: 'z', k: 'Nurse', n: 'Nurse Adel', s: 'Catheter & injections', p: 140, r: 4.6, t: ['7:00 pm', '8:00 pm'], bg: '#D8F5EF', skin: '#E8B18B', hair: '#3A2A2A', style: 'cap', cap: '#FF6A3D', scrub: '#FF6A3D', glasses: 1 },
];

/* Extra, presentation-only provider details. */
export const PROVIDER_META = {
  n: { exp: 14, langs: 'Arabic · English', reviews: 214, next: 'Today, 6:30 pm', quals: 'MD, Internal medicine · Cairo University', bio: 'Neblo focuses on complex adult care, wound recovery and long-term condition management. Known for clear explanations and calm follow-ups.' },
  o: { exp: 9, langs: 'Arabic · English · French', reviews: 168, next: 'Today, 7:00 pm', quals: 'MD, Family medicine · Ain Shams University', bio: 'Omar cares for the whole family, from everyday illness to preventive check-ups and coordinating specialist referrals.' },
  s: { exp: 16, langs: 'Arabic · English', reviews: 301, next: 'Today, 8:15 pm', quals: 'MD, Geriatrics · Cairo University', bio: 'Salma specialises in memory care, frailty and medication reviews for older adults, with a gentle, family-first approach.' },
  h: { exp: 11, langs: 'Arabic · English', reviews: 189, next: 'Today, 5:00 pm', quals: 'Registered nurse · Wound care certified', bio: 'Hana handles wound dressings, injections and post-operative checks at home. Families describe her as punctual, gentle and thorough.' },
  k: { exp: 7, langs: 'Arabic', reviews: 94, next: 'Today, 6:00 pm', quals: 'Registered nurse · Elderly care', bio: 'Karim supports older adults with mobility, medication routines and companionship, with a steady and patient manner.' },
  l: { exp: 6, langs: 'Arabic · English', reviews: 122, next: 'Tomorrow, 8:00 am', quals: 'Licensed laboratory · Home collection', bio: 'Care Lab brings sample collection, ECG and routine panels to your door with same-day courier pickup.' },
  m: { exp: 12, langs: 'Arabic · English', reviews: 176, next: 'Today, 6:00 pm', quals: 'MD, Cardiology · Cairo University', bio: 'Yara supports blood pressure, rhythm and heart-failure care, and works closely with home nursing teams.' },
  z: { exp: 8, langs: 'Arabic', reviews: 71, next: 'Today, 7:00 pm', quals: 'Registered nurse · Catheter care', bio: 'Adel specialises in catheter care, injections and home recovery checks for adults and older patients.' },
};

export const SERVICE_CATALOG = [
  { id: 'homecare', route: 'visits', icon: 'nurse', title: 'Homecare & nursing', kicker: 'At home', desc: 'Wound care, injections and recovery support from verified nurses.', price: 'From EGP 150 / visit', tone: 'violet', size: 'wide' },
  { id: 'elderly', route: 'visits', icon: 'hands', title: 'Elderly care', kicker: 'Human-first', desc: 'Companionship, daily routines and sitting by the hour.', price: 'From EGP 120 / hr', tone: 'coral', size: 'tall' },
  { id: 'consult', route: 'care', icon: 'stethoscope', title: 'Online consultations', kicker: 'Same day', desc: 'Video or chat with a licensed doctor, without the trip.', price: 'From EGP 200', tone: 'mint', size: '' },
  { id: 'lab', route: 'orders', icon: 'flask', title: 'Home laboratory', kicker: 'At your door', desc: 'Tests and panels collected at home, results in your record.', price: 'From EGP 90', tone: 'lavender', size: '' },
  { id: 'equipment', route: 'orders', icon: 'wheelchair', title: 'Equipment marketplace', kicker: 'Buy or rent', desc: 'Vetted new and used equipment from trusted sellers.', price: '6 listings near you', tone: 'cream', size: 'wide' },
  { id: 'records', route: 'rec', icon: 'folder', title: 'Family health record', kicker: 'One story', desc: 'Prescriptions, results, documents and appointments together.', price: '4 family members', tone: 'white', size: '' },
];

export const CARE_TYPES = [
  { id: 'elderly', label: 'Elderly sitting', desc: 'Companionship, routines and daily support.' },
  { id: 'postop', label: 'Post-surgery care', desc: 'Recovery support after a procedure.' },
  { id: 'nursing', label: 'Home nursing', desc: 'Clinical visits by registered nurses.' },
];

export const LAB_PACKAGES = [
  { id: 'essential', name: 'Essential health check', tests: ['CBC', 'HbA1c'], price: 180, duration: '15 min', fasting: false, desc: 'A clear baseline for energy, blood sugar and general health.', popular: true, prep: 'No fasting needed. Drink water normally.' },
  { id: 'heart', name: 'Heart & cholesterol panel', tests: ['Lipid profile', 'CBC'], price: 210, duration: '15 min', fasting: true, desc: 'Cholesterol, triglycerides and a full blood count in one visit.', popular: false, prep: 'Fast for 9 hours. Water is fine.' },
  { id: 'vitamin', name: 'Vitamin & wellness panel', tests: ['Vitamin D', 'CBC'], price: 230, duration: '15 min', fasting: false, desc: 'A focused check for fatigue, bone health and low vitamin D.', popular: false, prep: 'No fasting needed.' },
  { id: 'family', name: 'Family basics', tests: ['CBC', 'HbA1c', 'Lipid profile'], price: 300, duration: '20 min', fasting: true, desc: 'A shared panel for two adults, collected in one home visit.', popular: true, prep: 'Fast for 9 hours. Water is fine.' },
];

export const EQUIPMENT = [
  { id: 'wheelchair', name: 'Lightweight wheelchair', cat: 'Mobility', condition: 'Used', mode: 'Rent', price: 150, priceLabel: 'EGP 150 / week', seller: 'MediRent', rating: 4.8, orders: 126, verified: true, art: 'wheelchair', badge: 'Best seller', stock: '2 available', desc: 'A foldable, serviced wheelchair for everyday indoor and outdoor use. Delivered clean with a safety check.', specs: ['Folds flat for transport', 'Seat width 46 cm', 'Serviced before every rental'] },
  { id: 'oxygen', name: 'Oxygen concentrator', cat: 'Respiratory', condition: 'New', mode: 'Buy', price: 14500, priceLabel: 'EGP 14,500', seller: 'Cairo Medical Supply', rating: 4.7, orders: 84, verified: true, art: 'oxygen', badge: 'New arrival', stock: 'In stock', desc: 'Quiet 5 L/min concentrator with a two-year warranty and a home set-up visit.', specs: ['5 L/min continuous flow', 'Includes humidifier bottle', 'Two-year warranty'] },
  { id: 'bed', name: 'Adjustable hospital bed', cat: 'Home care', condition: 'Used', mode: 'Rent', price: 600, priceLabel: 'EGP 600 / month', seller: 'MediRent', rating: 4.8, orders: 126, verified: true, art: 'bed', badge: '', stock: '1 available', desc: 'A three-function bed with side rails and a pressure-relief mattress for safer home recovery.', specs: ['Three adjustable positions', 'Side rails included', 'Pressure-relief mattress'] },
  { id: 'glucometer', name: 'Smart glucometer kit', cat: 'Monitoring', condition: 'New', mode: 'Buy', price: 450, priceLabel: 'EGP 450', seller: 'HomeCare Equipment', rating: 4.6, orders: 57, verified: false, art: 'glucometer', badge: '', stock: 'In stock', desc: 'A compact blood glucose meter with 50 strips and a companion app for family sharing.', specs: ['50 test strips included', 'Results in 5 seconds', 'Bluetooth family sharing'] },
  { id: 'walker', name: 'Foldable walking frame', cat: 'Mobility', condition: 'New', mode: 'Buy', price: 900, priceLabel: 'EGP 900', seller: 'MediRent', rating: 4.8, orders: 126, verified: true, art: 'walker', badge: '', stock: 'In stock', desc: 'A lightweight walking frame with a padded grip and height adjustment for confident daily movement.', specs: ['Aluminium frame', 'Height adjustable', 'Folds for storage'] },
  { id: 'bp', name: 'Upper-arm BP monitor', cat: 'Monitoring', condition: 'Used', mode: 'Buy', price: 350, priceLabel: 'EGP 350', seller: 'HomeCare Equipment', rating: 4.6, orders: 57, verified: false, art: 'bp', badge: '', stock: '3 available', desc: 'A clinically validated upper-arm monitor with a large display and memory for two users.', specs: ['Clinically validated cuff', 'Two-user memory', 'Large backlit display'] },
];

export const mk = (id, bg, skin, hair, style, scrub) => ({ ...MP, id, bg, skin, hair, style, scrub });

export const OUT = [
  ['Urgent', '🚑', 'var(--urgent-soft)', 'Call 123 now'],
  ['Nurse', '💉', 'var(--accent-soft)', 'Home visit today'],
  ['Doctor now', '🩺', 'var(--accent-soft)', 'Online consult'],
  ['Advice', '💬', 'var(--accent-soft)', 'Self-care tips'],
];

export const SV = [
  ['🩺', 'Online doctor', 'Video or chat', 'var(--accent-soft)', 'care'],
  ['🤝', 'Caretaker', 'Elderly care & sitting', 'var(--accent-soft)', 'visits'],
  ['🧪', 'Lab test', 'At your door', 'var(--accent-soft)', 'orders'],
  ['💊', 'Medicine', 'Fast delivery', 'var(--accent-soft)', 'orders'],
  ['🩻', 'Radiology', 'With request', 'var(--accent-soft)', 'orders'],
  ['🦽', 'Equipment', 'Buy or rent', 'var(--accent-soft)', 'orders'],
];

export const TD = [
  ['💗', 'Not feeling well?', 'Answer 3 questions and we guide you', 'var(--urgent-soft)', 'triage'],
  ['💊', 'Medicine refill due', 'Confirm before Tuesday', 'var(--accent-soft)', 'records'],
  ['🧪', 'Blood test result ready', 'Care Lab · tap to view', 'var(--accent-soft)', 'records'],
];

export const NT = [
  ['6 Apr', 'BP 130/80 · wound clean', 'var(--accent-soft)', '🩹'],
  ['3 Apr', 'Sugar 126 · medicine taken', 'var(--accent-soft)', '🩸'],
  ['30 Mar', 'Walk 10 min · good mood', 'var(--accent-soft)', '🚶'],
];

export const REM = [
  ['✅', 'Insurance remark', 'Signed by Dr. Neblo · today', 'var(--accent-soft)'],
  ['✅', 'Sick leave paper', 'Signed by Dr. Omar · 2 Apr', 'var(--accent-soft)'],
  ['⏳', 'Referral form', 'Waiting for signature', 'var(--accent-soft)'],
];

export const EQ = [
  ['🦽', 'Wheelchair', 'Used', 'Rent', 'EGP 150 / week'],
  ['🫧', 'Oxygen concentrator', 'New', 'Buy', 'EGP 14,500'],
  ['🛏️', 'Hospital bed', 'Used', 'Rent', 'EGP 600 / month'],
  ['🩸', 'Glucometer', 'New', 'Buy', 'EGP 450'],
  ['🚶', 'Walker', 'New', 'Buy', 'EGP 900'],
  ['🫀', 'BP monitor', 'Used', 'Buy', 'EGP 350'],
];

export const TP = { CBC: 90, HbA1c: 110, 'Lipid profile': 130, 'Vitamin D': 150 };
export const DRG = { 'Amoxicillin 500 mg': 85, 'Paracetamol 1 g': 40, 'Vitamin D3': 60, 'Metformin 500 mg': 70 };
export const PRC = { 'Nurse visit': 150, 'Doctor consult': 250, 'Home lab': 180, 'Delivery fee': 30 };

export const TPL = {
  'Wound infection': { d: ['Amoxicillin 500 mg', 'Paracetamol 1 g'], t: ['CBC'] },
  'Diabetes check': { d: ['Metformin 500 mg'], t: ['HbA1c'] },
  'Low vitamin D': { d: ['Vitamin D3'], t: ['Vitamin D'] },
};

export const PLP = { Solo: 299, Family: 749, 'Care Plus': 1290 };
export const SUBS = { Solo: 120, Family: 150, 'Care Plus': 42 };
export const PLAN_BG = { Solo: '', Family: '', 'Care Plus': '' };
export const PLAN_FEATURES = {
  Solo: ['2 caretaker hours', 'Online doctor chat', '24/7 care line'],
  Family: ['12 caretaker hours for 4 people', 'Unlimited online chat', 'Elderly sitting included', 'One family bill'],
  'Care Plus': ['Unlimited caretaker hours', 'Labs included', 'Equipment discounts', '24/7 doctor'],
};

/* ---------- Caretakers: a separate core service from nursing ---------- */
export const CARETAKERS = [
  {
    id: 'a1', n: 'Amina Fathy', s: 'Elderly sitting · dementia care', exp: 8, r: 4.9, rate: 120,
    tags: ['Elderly sitting', 'Medication reminders', 'Mobility support'],
    bio: 'Amina creates a calm, predictable day for older adults, especially families living with dementia. She is known for gentle routines and clear family updates.',
    quals: 'Certified caregiver · Dementia care · First aid', langs: 'Arabic · English', reviews: 96, avail: 'Today', care: ['elderly'],
    o: mk('ca1', '#E4DBFF', '#D9A07A', '#2B1F1F', 'bun', 'var(--accent)'),
  },
  {
    id: 'a2', n: 'Mariam Saleh', s: 'Post-surgery care · companionship', exp: 11, r: 4.8, rate: 140,
    tags: ['Post-surgery care', 'Meal preparation', 'Companionship'],
    bio: 'Mariam helps families settle back into a safe routine after surgery, from meal preparation to mobility and wound-care reminders.',
    quals: 'Certified caregiver · Post-operative support · Nutrition basics', langs: 'Arabic · English · French', reviews: 142, avail: 'Tomorrow', care: ['postop', 'elderly'],
    o: mk('ca2', '#FFE9A8', '#E3A97F', '#C9C4D9', 'hijab', '#00A88F'),
  },
  {
    id: 'a3', n: 'Hassan Ali', s: 'Mobility support · transfers', exp: 5, r: 4.7, rate: 110,
    tags: ['Mobility support', 'Transfers', 'Light housekeeping'],
    bio: 'Hassan focuses on safe movement at home: transfers, walking support and confidence-building after a fall or hospital stay.',
    quals: 'Certified caregiver · Safe transfers · First aid', langs: 'Arabic', reviews: 58, avail: 'Today', care: ['elderly', 'postop'],
    o: mk('ca3', '#D8F5EF', '#C98F6B', '#241B1B', 'short', 'var(--accent)'),
  },
];

export const CARE_REVIEWS = [
  { n: 'Omar Said', rel: 'Son of Ashraqat', r: 5, d: '2 days ago', t: 'Amina arrived early, explained everything and stayed the full four hours. Ashraqat felt safe and comfortable.' },
  { n: 'Layla Hassan', rel: 'Patient', r: 5, d: '6 days ago', t: 'Kind, patient and very professional. The same caretaker came twice, which made a real difference.' },
  { n: 'Hoda Mahmoud', rel: 'Patient', r: 4, d: '2 weeks ago', t: 'Very good care. We asked for the same caretaker next time and the team arranged it.' },
];

/* ---------- Field operations ---------- */
export const LAB_TECHS = [
  { n: 'Yara Mostafa', area: 'Giza · Dokki', service: 'Home blood draw', next: 'Today, 11:30 am', st: 'On the way', o: mk('lt1', '#FFE9A8', '#E3A97F', '#2B1F1F', 'bun', 'var(--accent)') },
  { n: 'Mahmoud Adel', area: 'Agouza', service: 'Sample pickup', next: 'Today, 1:00 pm', st: 'Assigned', o: mk('lt2', '#DCD3FF', '#C98F6B', '#241B1B', 'short', '#00A88F') },
  { n: 'Nourhan Samir', area: 'Zamalek', service: 'Home ECG', next: 'Tomorrow, 9:00 am', st: 'Available', o: mk('lt3', '#D8F5EF', '#F0C4A0', '#6B3A1E', 'hijab', 'var(--accent)') },
];

export const DELIVERY_STAFF = [
  { n: 'Omar Khaled', zone: 'Giza · Dokki', order: '#2041 · Nile Pharmacy', eta: '12 min', st: 'Delivering', o: mk('dl1', '#FFD9C7', '#A9714F', '#1D1A3A', 'short', 'var(--accent)') },
  { n: 'Tamer Nabil', zone: 'Agouza', order: '#2044 · Nile Pharmacy', eta: '28 min', st: 'Preparing', o: mk('dl2', '#DDEBFF', '#E8B18B', '#3A2A2A', 'curly', '#00A88F') },
  { n: 'Salma Hany', zone: 'Mohandessin', order: '#2043 · MediRent', eta: '45 min', st: 'Assigned', o: mk('dl3', '#E4DBFF', '#C98F6B', '#241B1B', 'bun', '#FF6A3D') },
];

export const EQUIP_SELLERS = [
  { n: 'MediRent', area: 'Giza · Dokki', items: 'Wheelchairs, hospital beds, walkers', rating: 4.8, orders: 126, verified: 1, icon: '🦽' },
  { n: 'Cairo Medical Supply', area: 'Mohandessin', items: 'Oxygen concentrators, BP monitors', rating: 4.7, orders: 84, verified: 1, icon: '🫁' },
  { n: 'HomeCare Equipment', area: 'Zamalek', items: 'Glucometers, mobility aids', rating: 4.6, orders: 57, verified: 0, icon: '🩺' },
];

export const SAF = { ai: 1, age: 65, idle: 15, ws: [1, 1, 1, 1, 1], qa: [1, 1, 0], pd: [1, 1, 1, 1] };

export const TQ = [
  ['Who needs care?', ['Ashraqat, 72', 'Someone else']],
  ['What is happening?', ['Chest pain or trouble breathing', 'Fainting or heavy bleeding', 'Wound, injection or dressing', 'Fever, cough or pain', 'Mild cold or a question']],
  ['How long has it lasted?', ['Since this morning', 'A few days', 'More than a week']],
  ['Any long-term condition?', ['Diabetes', 'Heart or blood pressure', 'None']],
];

export const TR = {
  CBC: [['Hemoglobin', 12.9, 12, 16, 'g/dL'], ['WBC', 9.8, 4, 11, 'k/µL']],
  HbA1c: [['HbA1c', 6.4, 4, 5.7, '%']],
  'Lipid profile': [['LDL', 142, 0, 130, 'mg/dL']],
  'Vitamin D': [['Vitamin D', 24, 30, 100, 'ng/mL']],
};

export const SN = ['Placed', 'Preparing', 'On the way', 'Delivered', 'Disputed', 'Refunded'];
export const AGN = ['Dina (agent)', 'Yusuf (agent)', 'Hala (agent)'];
export const JS_ = [['📝', 'New'], ['🧭', 'Triaged'], ['👩‍⚕️', 'Assigned'], ['🏠', 'In progress'], ['✅', 'Completed']];
export const NURSE_ST = ['Start route', 'Check in', 'Complete visit', '✓ Done'];
export const NURSE_SB = ['Assigned', 'On the way', 'Checked in', 'Done'];
export const NURSE_SC = ['var(--accent-soft)', 'var(--warn-soft)', 'var(--ok-soft)', 'var(--bg-2)'];
export const DS_SEEN = [['Layla S.', 'Blood pressure follow-up'], ['Youssef A.', 'Skin rash']];
export const D_RX_SEED = [
  ['Sara Ali', 'Paracetamol · CBC', 'Delivered', 0],
  ['Karim Adel', 'Cough syrup', 'Preparing', 0],
];
export const MSG = [
  ['p', 'Fever since this morning and the wound looks red.'],
  ['d', 'Thanks Ashraqat. I saw your triage answers. Any pain when you walk?'],
  ['p', 'A little, around the stitches.'],
  ['d', 'Okay. Here is your summary 👇'],
];
export const TIPS = ["Hi! I'm Pilly 💊", 'Drink water, Ashraqat 💧', 'Nurse Hana arrives at 5!', 'Tap “I don’t feel well” 💗'];

export const EV_SEED = [
  ['🧪', 'Blood test result ready · Care Lab', '9:30 am', 'Lab', 1],
  ['💊', 'Prescription issued · 3 items', '9:10 am', 'Doctor', 1],
  ['👩‍⚕️', 'Dr. Neblo reviewed your case', '8:55 am', 'Doctor', 1],
  ['🧭', 'Triage: caretaker visit suggested', '8:40 am', 'AI', 1],
  ['✅', 'Caretaker visit completed · Hoda M.', '2:10 pm', 'Care team', 0],
  ['🛡️', 'Admin verified Care Lab', 'Yesterday', 'Admin', 0],
];

export const CS_SEED = [
  ['Ashraqat', 72, 'Wound care · blood pressure', 1, 2, MP, 1],
  ['Hoda Mahmoud', 78, 'Heart condition', 1, 0, mk('q1', '#FFD9C7', '#C98F6B', '#C9C4D9', 'hijab', 'var(--accent)')],
  ['Ibrahim Fawzy', 81, 'Diabetes', 1, 1, mk('q2', '#DCD3FF', '#E3B08C', '#C9C4D9', 'short', '#00A88F')],
  ['Sara Ali', 34, 'Fever 2 days', 0, 2, mk('q3', '#FFE9A8', '#E8B18B', '#3A2A2A', 'bun', '#FF6A3D')],
  ['Karim Adel', 27, 'Mild cough', 0, 3, mk('q4', '#D8F5EF', '#A9714F', '#1D1A3A', 'curly', 'var(--accent)')],
  ['Mariam Tarek', 66, 'Blood pressure', 1, 2, mk('q5', '#FFD9E0', '#E3A97F', '#C9C4D9', 'hijab', '#FF6A3D')],
  ['Tamer Nabil', 45, 'Back pain', 0, 2, mk('q6', '#DDEBFF', '#C98F6B', '#241B1B', 'short', '#00A88F')],
  ['Dalia Ahmed', 58, 'Dizziness', 1, 1, mk('q7', '#FFE9A8', '#F0C4A0', '#6B3A1E', 'bun', 'var(--accent)')],
];

export const VIS_SEED = [
  { n: 'Hoda Mahmoud', a: 78, s: 'Wound dressing', t: '3:00 pm', ad: 'Dokki', st: 3, o: CS_SEED[1][5] },
  { n: 'Ashraqat', a: 72, s: 'Caretaker · elderly sitting', t: '9 am – 3 pm', ad: 'Giza (home)', st: 2, me: 1, ct: 1, same: 1, o: CARETAKERS[0].o },
  { n: 'Ibrahim Fawzy', a: 81, s: 'Insulin injection', t: '4:00 pm', ad: 'Agouza', st: 1, o: CS_SEED[2][5] },
  { n: 'Sara Ali', a: 34, s: 'Blood pressure check', t: '5:30 pm', ad: 'Giza', st: 0, o: CS_SEED[3][5] },
];

export const PT_SEED = [
  { n: 'Ashraqat', a: 72, c: 'Wound care · blood pressure', al: 'None known', m: [['Amlodipine 5 mg', '8 am'], ['Paracetamol 1 g', '2 pm']], v: [37.6, 38.0, 38.4, 38.1, 37.8], g: [119, 121, 126, 124, 118], o: MP },
  { n: 'Hoda Mahmoud', a: 78, c: 'Heart condition', al: 'Penicillin', m: [['Bisoprolol 5 mg', '8 am'], ['Aspirin 75 mg', '9 pm']], v: [36.8, 36.9, 37.0, 36.8, 36.9], g: [110, 115, 112, 118, 114], o: CS_SEED[1][5] },
  { n: 'Ibrahim Fawzy', a: 81, c: 'Diabetes', al: 'None known', m: [['Insulin', '7 am'], ['Metformin 500 mg', '8 pm']], v: [36.9, 37.1, 36.8, 37.0, 36.9], g: [180, 165, 150, 142, 138], o: CS_SEED[2][5] },
  { n: 'Sara Ali', a: 34, c: 'Fever 2 days', al: 'None known', m: [['Paracetamol 1 g', '8 am']], v: [38.6, 38.9, 38.2, 37.9, 37.5], g: [95, 92, 98, 94, 96], o: CS_SEED[3][5] },
  { n: 'Karim Adel', a: 27, c: 'Mild cough', al: 'Dust', m: [['Cough syrup', '9 pm']], v: [36.7, 36.8, 36.9, 36.7, 36.8], g: [90, 92, 91, 93, 90], o: CS_SEED[4][5] },
  { n: 'Mariam Tarek', a: 66, c: 'Blood pressure', al: 'None known', m: [['Amlodipine 5 mg', '8 am']], v: [36.8, 36.9, 36.8, 37.0, 36.9], g: [104, 108, 110, 106, 109], o: CS_SEED[5][5] },
];

export const REQ_SEED = [
  { n: 'Layla Hassan', a: 69, s: 'Insulin injection', d: '2.1 km', t: 'Tomorrow 9 am', p: 140, hi: 1, o: mk('r1', '#FFE9A8', '#E3A97F', '#C9C4D9', 'hijab', 'var(--accent)') },
  { n: 'Mahmoud Gad', a: 74, s: 'Catheter care', d: '3.4 km', t: 'Today 8 pm', p: 160, hi: 1, o: mk('r2', '#DCD3FF', '#C98F6B', '#C9C4D9', 'short', '#00A88F') },
  { n: 'Nada Samy', a: 29, s: 'Blood pressure check', d: '1.2 km', t: 'Tomorrow 11 am', p: 120, hi: 0, o: mk('r3', '#D8F5EF', '#F0C4A0', '#6B3A1E', 'bun', '#FF6A3D') },
  { n: 'Fatma Osman', a: 81, s: 'Wound dressing', d: '4.8 km', t: 'Tomorrow 1 pm', p: 150, hi: 1, o: mk('r4', '#FFD9C7', '#E8B18B', '#C9C4D9', 'hijab', '#00A88F') },
];

export const APP_SEED = [
  { t: '6:30 pm', n: 'Ashraqat (you)', k: 'Online', d: 'Sat', st: 0, me: 1 },
  { t: '6:30 pm', n: 'Layla S.', k: 'Online', st: 0 },
  { t: '7:15 pm', n: 'Youssef A.', k: 'Online', st: 0 },
  { t: '8:00 pm', n: 'Fatma Osman', k: 'Online', st: 0 },
];

export const RESU_SEED = [
  { pt: 'Layla S.', test: 'HbA1c', rows: [['HbA1c', 8.1, 4, 5.7, '%']], st: 0 },
  { pt: 'Ashraqat (you)', test: 'CBC', rows: TR.CBC, st: 0, me: 1 },
  { pt: 'Hoda Mahmoud', test: 'Lipid profile', rows: [['LDL', 162, 0, 130, 'mg/dL'], ['HDL', 48, 40, 100, 'mg/dL']], st: 0 },
  { pt: 'Youssef A.', test: 'CBC', rows: [['Hemoglobin', 14.2, 12, 16, 'g/dL'], ['WBC', 6.8, 4, 11, 'k/µL']], st: 1 },
];

export const PAP_SEED = [
  { pt: 'Layla S.', ty: 'Insurance claim form', st: 0 },
  { pt: 'Youssef A.', ty: 'Sick leave paper', st: 0 },
  { pt: 'Fatma Osman', ty: 'Referral form', st: 0 },
];

export const ORD_SEED = [
  { id: '#2046', ic: '💊', pt: 'Ashraqat (you)', vendor: 'Nile Pharmacy', price: 125, st: 3, me: 1 },
  { id: '#2047', ic: '🧪', pt: 'Ashraqat (you)', vendor: 'Care Lab', price: 90, st: 1, me: 1 },
  { id: '#2048', ic: '🦽', pt: 'Ashraqat (you)', vendor: 'MediRent', price: 150, st: 3, me: 1 },
  { id: '#2041', ic: '💊', pt: 'Sara Ali', vendor: 'Nile Pharmacy', price: 165, st: 1 },
  { id: '#2042', ic: '🧪', pt: 'Hoda Mahmoud', vendor: 'Care Lab', price: 200, st: 2 },
  { id: '#2043', ic: '🦽', pt: 'Fatma Osman', vendor: 'MediRent', price: 600, st: 0 },
  { id: '#2044', ic: '💊', pt: 'Karim Adel', vendor: 'Nile Pharmacy', price: 95, st: 3 },
  { id: '#2045', ic: '💊', pt: 'Youssef A.', vendor: 'Nile Pharmacy', price: 120, st: 4 },
];

export const USR_SEED = [
  { name: 'Ashraqat', role: 'Patient', active: 1 },
  { name: 'Hoda Mahmoud', role: 'Patient', active: 1 },
  { name: 'Nurse Hana', role: 'Nurse', active: 1 },
  { name: 'Nurse Karim', role: 'Nurse', active: 1 },
  { name: 'Dr. Neblo', role: 'Doctor', active: 1 },
  { name: 'Dr. Omar Samy', role: 'Doctor', active: 1 },
  { name: 'Nile Pharmacy', role: 'Vendor', active: 1 },
  { name: 'Care Lab', role: 'Vendor', active: 1 },
  { name: 'Dina Fouad', role: 'Agent', active: 1 },
  { name: 'Yusuf Amr', role: 'Agent', active: 1 },
  { name: 'Test Account', role: 'Patient', active: 0 },
];

export const PAYO_SEED = [
  { name: 'Nurse Hana', amount: 1640, paid: 0 },
  { name: 'Dr. Neblo', amount: 3250, paid: 0 },
  { name: 'Care Lab', amount: 4120, paid: 0 },
  { name: 'Nile Pharmacy', amount: 2890, paid: 0 },
];

export const PV_SEED = [
  ['Dr. Layla Samir', 'Doctor · Cardiology', 'License and ID uploaded', mk('p1', '#FFE9A8', '#E3A97F', '#FF6A3D', 'hijab', '#fff')],
  ['Nurse Mahmoud', 'Nurse · Elderly care', 'Syndicate card uploaded', mk('p2', '#D8F5EF', '#A9714F', '#1D1A3A', 'short', '#00A88F')],
  ['Nile Pharmacy', 'Pharmacy', 'Licence and tax card', null, '💊'],
  ['Giza Imaging', 'Radiology', 'Equipment inspection', null, '🩻'],
];

export const VF_SEED = [
  ['Care Lab', 'Lab', '✓ 2 Apr'],
  ['Dr. Neblo', 'Doctor', '✓ 28 Mar'],
  ['Nurse Hana', 'Nurse', '✓ 20 Mar'],
];

export const NAVS = {
  patient: [
    ['home', 'Home', 'M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10'],
    ['tri', 'Care line', 'M22 12h-4l-3 9L9 3l-3 9H2'],
    ['care', 'Consult', 'M12 5v14M5 12h14'],
    ['visits', 'Homecare', 'M3 4h18v18H3zM16 2v4M8 2v4M3 10h18'],
    ['orders', 'Labs & shop', 'M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0'],
    ['rec', 'Records', 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v5h6'],
    ['plans', 'Plans', 'M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z'],
  ],
  nurse: [
    ['nurse1', 'Visits', 'M3 4h18v18H3zM16 2v4M8 2v4M3 10h18'],
    ['nreq', 'Requests', 'M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z'],
    ['npat', 'Patients', 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
    ['nurse2', 'Notes', 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v5h6'],
    ['nsch', 'Schedule', 'M12 6v6l4 2M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z'],
    ['nearn', 'Earnings', 'M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'],
  ],
  doctor: [
    ['doc1', 'Queue', 'M12 6v6l4 2M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z'],
    ['doc2', 'Prescribe', 'M12 5v14M5 12h14'],
    ['dpat', 'Patients', 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
    ['dapp', 'Calendar', 'M3 4h18v18H3zM16 2v4M8 2v4M3 10h18'],
    ['dres', 'Results', 'M9 2h6M10 2v6L4 20a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2l-6-12V2'],
    ['dpap', 'Papers', 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8'],
    ['dins', 'Insights', 'M18 20V10M12 20V4M6 20v-6'],
  ],
  admin: [
    ['adm1', 'Overview', 'M3 3v18h18M7 15l4-4 3 3 5-6'],
    ['acas', 'Cases', 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'],
    ['aord', 'Orders', 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z'],
    ['aops', 'Operations', 'M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z'],
    ['adm2', 'Providers', 'M20 6L9 17l-5-5'],
    ['ausr', 'Users', 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
    ['afin', 'Finance', 'M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'],
    ['asaf', 'Safety', 'M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z'],
  ],
};

/* ---------- Patient guided demo ---------- */
export const TOUR_STEPS = [
  {
    route: 'home',
    icon: 'home',
    title: 'Welcome to your care home',
    text: 'Everything about your care lives on this page and joins one case, HC-1042.',
    points: [
      'Call the 24/7 care line from the hero at any time',
      'See today\'s caretaker, your plan and the live case timeline',
    ],
  },
  {
    route: 'tri',
    icon: 'pulse',
    title: 'Care line and symptom check',
    text: 'Answer four short questions and the AI care agent checks for warning signs before a clinician decides the next step.',
    points: [
      'Tell it who needs care and what is happening',
      'If a warning sign appears, call 123 immediately',
    ],
  },
  {
    route: 'care',
    icon: 'stethoscope',
    title: 'Talk to a doctor online',
    text: 'Start a chat or video consultation with a licensed doctor. The summary, prescription and test requests are saved to your record.',
    points: [
      'Your next consultation is Sat at 6:30 pm',
      'Online only · no home visit needed for a consult',
    ],
  },
  {
    route: 'visits',
    icon: 'hands',
    title: 'Book a caretaker at home',
    text: 'Choose a trained caretaker, pick the hours, and request the same person for every visit if you prefer.',
    points: [
      'Caretakers from EGP 120 per hour',
      'Follow the visit: confirmed, assigned, with you',
    ],
  },
  {
    route: 'orders',
    icon: 'bag',
    title: 'Labs, medicine and equipment',
    text: 'Order medicine delivery, book a home lab test, rent equipment or request radiology from one place.',
    points: [
      'Home lab visits and medical couriers',
      'Your recent orders and their status are listed here',
    ],
  },
  {
    route: 'rec',
    icon: 'folder',
    title: 'Your health record',
    text: 'Live vitals, prescriptions, lab results, insurance papers and signed remarks stay together in one record your care team can see.',
    points: [
      'Upload insurance papers here',
      'No need to repeat your story to every provider',
    ],
  },
  {
    route: 'plans',
    icon: 'sparkle',
    title: 'One plan for the whole family',
    text: 'Solo, Family and Care Plus plans bundle caretaker hours, doctor chats and labs into one monthly bill.',
    points: [
      'Your Family plan is active',
      '12 caretaker hours are left this month',
    ],
  },
  {
    route: 'home',
    icon: 'check',
    title: 'You are all set',
    text: 'That is the whole demo. Use the sidebar to move around, or start with the symptom check when you need care.',
    points: [
      'Press "Demo tour" in the top bar to replay it',
      'Call 123 for anything urgent, day or night',
    ],
  },
];

export const PTS = [[40, 160], [120, 80], [200, 140], [270, 60], [300, 150]];
export const SLOTS = ['6:30 pm', '7:15 pm', '8:00 pm', '8:45 pm'];
export const WEEK = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
export const WARN_SIGNS = ['Chest pain', 'Trouble breathing', 'Fainting', 'Heavy bleeding', 'Stroke signs'];
export const QA_ITEMS = ['Symptom questions', 'Warning-sign list', 'Outcome wording'];
export const PRIVACY = ['Consent before health data', 'No health data in URLs or logs', 'Session in HttpOnly cookies', 'Idle timeout for staff'];
