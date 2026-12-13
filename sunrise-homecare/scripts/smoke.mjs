import { chromium } from 'playwright-core';
import fs from 'node:fs';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://localhost:5173/';
fs.mkdirSync('shots', { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

const shot = async (name) => {
  await page.waitForTimeout(2300);
  await page.screenshot({ path: `shots/${name}.png`, fullPage: true });
};
const log = (...a) => console.log(...a);

async function login(email, role) {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.fill('#email', email);
  await page.fill('#password', '1234');
  await page.waitForTimeout(150);
  const preview = await page.locator('.auth-role b').textContent();
  log(`login preview for ${email}: ${preview}`);
  await page.click('button[type=submit]');
  await page.waitForTimeout(500);
  const h1 = await page.locator('main h1').first().textContent();
  log(`  -> landed on: ${h1}`);
  if (!h1) errors.push(`no h1 after login as ${role}`);
}

async function nav(label) {
  await page.locator('nav .nb', { hasText: label }).first().click();
  await page.waitForTimeout(380);
}

async function signOut() {
  await page.locator('.roles button.rl', { hasText: 'Sign out' }).click();
  await page.waitForTimeout(300);
}

/* ---------- login screen ---------- */
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle' });
await shot('01-login');
log('login card present:', await page.locator('.auth-form').count());

/* invalid password error */
await page.fill('#email', 'ashraqat@wanes.health');
await page.fill('#password', '12');
await page.click('button[type=submit]');
await page.waitForTimeout(200);
log('validation error:', await page.locator('.auth-error').textContent().catch(() => 'NONE'));
await page.fill('#password', '1234');

/* ---------- patient ---------- */
await login('ashraqat@wanes.health', 'patient');
await shot('02-patient-home');

// triage emergency branch
await nav('Care line');
await page.getByRole('button', { name: /Start the symptom check|Start symptom check/ }).click();
await page.waitForTimeout(250);
await page.locator('.pane .op').first().click(); // Ashraqat, 72
await page.waitForTimeout(250);
await page.locator('.pane .op').first().click(); // chest pain -> emergency
await page.waitForTimeout(300);
log('triage emergency title:', await page.locator('.pane h3').first().textContent().catch(() => 'NONE'));
await shot('03-patient-triage-emergency');
await page.locator('.pane .x').click();

// normal triage branch
await page.getByRole('button', { name: /Start the symptom check|Start symptom check/ }).click();
await page.waitForTimeout(200);
await page.locator('.pane .op').first().click();
await page.waitForTimeout(200);
await page.locator('.pane .op').nth(3).click(); // fever
await page.waitForTimeout(200);
await page.locator('.pane .op').first().click();
await page.waitForTimeout(200);
await page.locator('.pane .op').nth(2).click(); // none
await page.waitForTimeout(350);
log('triage result title:', await page.locator('.pane h3').first().textContent().catch(() => 'NONE'));
await shot('04-patient-triage-result');
await page.locator('.pane .x').click();

// booking
await nav('Consult');
await page.waitForTimeout(1800);
await shot('05-patient-care');
await page.locator('.grid3 .doc .btn').first().click();
await page.waitForTimeout(300);
await page.locator('.pane .ch').nth(1).click();
await page.locator('.pane .btn.b-vi').click();
await page.waitForTimeout(500);
log('booking title:', await page.locator('.pane h3').first().textContent().catch(() => 'NONE'));
await shot('06-patient-booked');
await page.locator('.pane .x').click();

// caretaker booking flow (core service)
await nav('Homecare');
await page.locator('.caretaker-card').nth(1).click();
await page.locator('.time-range select').first().selectOption('10 am');
await page.locator('.time-range select').last().selectOption('4 pm');
await page.locator('.switch-row input').check();
await page.getByRole('button', { name: /Book 6 hours/ }).click();
await page.waitForTimeout(400);
log('caretaker title:', await page.locator('.pane h3').first().textContent().catch(() => 'NONE'));
await page.locator('.pane .x').click().catch(() => {});
await shot('07a-patient-caretaker-booked');

for (const label of ['Home', 'Homecare', 'Labs & shop', 'Records', 'Plans']) {
  await nav(label);
  await shot(`07-patient-${label.toLowerCase().replace(/[^a-z]+/g, '-')}`);
}

// records upload
await nav('Records');
await page.locator('.drop').click();
await page.waitForTimeout(1600);
log('uploaded stamp:', await page.locator('.drop .stamp').textContent().catch(() => 'NONE'));

// orders medicine + radiology
await nav('Labs & shop');
await page.getByRole('button', { name: /Order delivery/ }).click().catch(() => {});
await page.waitForTimeout(400);
await page.locator('.order-pick', { hasText: 'Radiology' }).click();
await page.getByRole('button', { name: /Ask Dr. Neblo/ }).click().catch(() => {});
await page.getByRole('button', { name: /Book home X-ray/ }).click().catch(() => {});
await page.waitForTimeout(400);
await page.locator('.pane .x').click().catch(() => {});
await shot('08-patient-orders-actions');

/* ---------- doctor ---------- */
await signOut();
await login('dr.neblo@wanes.health', 'doctor');
await shot('09-doctor-queue');
await page.locator('.qr .ob', { hasText: 'Accept' }).first().click();
await page.waitForTimeout(400);
await page.locator('.pane .x').count();
const quick = page.locator('.ch', { hasText: 'Any allergies?' }).first();
await quick.click().catch(() => {});
await page.waitForTimeout(250);
await shot('10-doctor-consult');
await page.getByRole('button', { name: /Write prescription/ }).click();
await page.waitForTimeout(400);
await page.locator('.ch', { hasText: 'Paracetamol 1 g' }).first().click();
await page.locator('.ch', { hasText: 'CBC' }).first().click();
await page.getByRole('button', { name: /Sign and send/ }).click();
await page.waitForTimeout(500);
log('doctor send toast:', await page.locator('.tst').textContent().catch(() => 'NONE'));
await shot('11-doctor-prescribe');

for (const label of ['Patients', 'Calendar', 'Results', 'Papers', 'Insights']) {
  await nav(label);
  await shot(`12-doctor-${label.toLowerCase()}`);
}

// sign a paper
await nav('Papers');
const signBtn = page.getByRole('button', { name: 'Sign', exact: true });
if (await signBtn.count()) {
  await signBtn.click();
  await page.waitForTimeout(300);
  log('paper signed stamp:', await page.locator('.pp .stamp').textContent().catch(() => 'NONE'));
}

/* ---------- nurse ---------- */
await signOut();
await login('nurse.hana@wanes.health', 'nurse');
await shot('13-nurse-visits');
// advance a visit
const startBtn = page.getByRole('button', { name: /Start route|Check in|Complete visit/ }).first();
if (await startBtn.count()) {
  await startBtn.click();
  await page.waitForTimeout(300);
  log('visit advanced:', await page.locator('.tst').textContent().catch(() => 'no toast'));
}
for (const label of ['Requests', 'Patients', 'Notes', 'Schedule', 'Earnings']) {
  await nav(label);
  await shot(`14-nurse-${label.toLowerCase()}`);
}
// save vitals + escalate
await nav('Notes');
await page.getByRole('button', { name: /Save to case/ }).click();
await page.waitForTimeout(300);
log('save vitals toast:', await page.locator('.tst').textContent().catch(() => 'NONE'));
await page.getByRole('button', { name: /Escalate/ }).click();
await page.waitForTimeout(300);

/* ---------- admin ---------- */
await signOut();
await login('admin@wanes.health', 'admin');
await shot('15-admin-overview');
for (const label of ['Cases', 'Orders', 'Operations', 'Providers', 'Users', 'Finance', 'Safety']) {
  await nav(label);
  await shot(`16-admin-${label.toLowerCase()}`);
}
// verify a provider
await nav('Providers');
const verifyBtn = page.getByRole('button', { name: '✓' }).first();
if (await verifyBtn.count()) {
  await verifyBtn.click();
  await page.waitForTimeout(300);
  log('provider verified, remaining:', await page.locator('#adm2 .qr').count());
}

/* ---------- mobile screenshot ---------- */
await page.setViewportSize({ width: 390, height: 844 });
await nav('Overview');
await shot('17-admin-mobile');

log('\nERRORS:', errors.length ? errors : 'none');
await browser.close();
if (errors.length) process.exit(1);
