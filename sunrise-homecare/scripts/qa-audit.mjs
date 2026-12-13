import { chromium } from 'playwright-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://localhost:5173/';
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

const log = (...a) => console.log(...a);
let failures = 0;

const login = async (email) => {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.fill('#email', email);
  await page.fill('#password', '1234');
  await page.click('button[type=submit]');
  await page.waitForTimeout(450);
};

const routesFor = async () => page.evaluate(() => [...document.querySelectorAll('nav .nb')].map((b) => b.textContent.trim()));

const auditViewport = async (label, width, height) => {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(350);
  const report = await page.evaluate(() => {
    const doc = document.documentElement;
    const vw = window.innerWidth;
    const offenders = [];
    for (const el of document.body.querySelectorAll('*')) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') continue;
      if (el.closest('.nav-scroll')) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.right > vw + 1.5 || r.left < -1.5) {
        offenders.push({
          tag: el.tagName.toLowerCase(),
          cls: String(el.className?.baseVal ?? el.className ?? '').slice(0, 70),
          left: Math.round(r.left),
          right: Math.round(r.right),
          w: Math.round(r.width),
        });
      }
    }
    const dock = document.querySelector('nav.nav');
    const dockRect = dock?.getBoundingClientRect();
    return {
      scrollWidth: doc.scrollWidth,
      innerWidth: vw,
      offenders: offenders.slice(0, 8),
      dockVisible: dockRect ? dockRect.height > 0 && dockRect.bottom <= window.innerHeight + 1 : false,
      dockHeight: dockRect ? Math.round(dockRect.height) : 0,
      paddingBottom: document.querySelector('.main') ? getComputedStyle(document.querySelector('.main')).paddingBottom : 'n/a',
    };
  });
  if (report.scrollWidth > width + 1) {
    failures += 1;
    log(`FAIL overflow ${label}: scrollWidth ${report.scrollWidth} > ${width}`, report.offenders);
  }
  if (report.offenders.length) {
    failures += 1;
    log(`FAIL elements ${label}:`, report.offenders);
  }
  log(`OK ${label}: scrollWidth=${report.scrollWidth} dock=${report.dockVisible ? report.dockHeight + 'px' : 'none'} mainPad=${report.paddingBottom}`);
};

/* login screen checks */
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle' });
log('login title:', await page.title());
log('login demo buttons:', await page.locator('.auth-demo-grid > button').count());
await page.fill('#email', 'ashraqat@wanes.health');
await page.fill('#password', '12');
await page.click('button[type=submit]');
log('login validation:', (await page.locator('.auth-error').textContent()).slice(0, 48));
await auditViewport('login-390', 390, 844);
await page.setViewportSize({ width: 1440, height: 1000 });

/* patient all routes */
await login('ashraqat@wanes.health');
await page.locator('.roles button.rl', { hasText: 'Sign out' }).waitFor();
log('sign-out button visible:', await page.locator('.roles button.rl').isVisible());
const patientRoutes = await routesFor();
log('patient routes:', patientRoutes.join(' | '));

for (const width of [1440, 1024, 900, 390]) {
  for (const label of patientRoutes) {
    await page.locator('nav .nb', { hasText: label }).first().click();
    await page.waitForTimeout(180);
    await auditViewport(`patient/${label}-${width}`, width, width === 1440 ? 1000 : width === 1024 ? 800 : width === 900 ? 900 : 844);
  }
}

/* command palette */
await page.setViewportSize({ width: 1440, height: 1000 });
await page.locator('.tb-search').click();
await page.waitForTimeout(250);
log('cmd rows initial:', await page.locator('.cmdk-row').count());
await page.locator('.cmdk-field input').fill('wheelchair');
await page.waitForTimeout(250);
log('cmd rows wheelchair:', await page.locator('.cmdk-row').count());
await page.locator('.cmdk-row').first().click();
await page.waitForTimeout(350);
log('product sheet open:', await page.locator('.pane .sheet-product').count());
log('body locked:', await page.evaluate(() => getComputedStyle(document.body).overflow));
await page.locator('.pane .x').click();
await page.waitForTimeout(250);

/* notifications */
await page.locator('.tb-notif .tb-icon').click();
await page.waitForTimeout(250);
log('notifications open:', await page.locator('.notif-item').count());
await page.locator('.notif-foot').click();
await page.waitForTimeout(300);
log('notification route title:', await page.locator('main h1').first().textContent());

/* keyboard shortcut */
await page.keyboard.press('Control+k');
await page.waitForTimeout(250);
log('ctrl+k opens:', await page.locator('.cmdk-panel').isVisible());
await page.keyboard.press('Escape');
await page.waitForTimeout(200);

/* all portals at desktop + mobile */
async function portal(email, roleLabel) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator('.roles button.rl').click();
  await page.waitForTimeout(250);
  await login(email);
  const routes = await routesFor();
  log(`${roleLabel} routes:`, routes.join(' | '));
  for (const width of [1440, 390]) {
    for (const label of routes) {
      await page.locator('nav .nb', { hasText: label }).first().click();
      await page.waitForTimeout(150);
      await auditViewport(`${roleLabel}/${label}-${width}`, width, width === 1440 ? 1000 : 844);
    }
  }
}

await portal('dr.neblo@wanes.health', 'doctor');
await portal('nurse.hana@wanes.health', 'nurse');
await portal('admin@wanes.health', 'admin');

log('\nERRORS:', errors.length ? errors : 'none');
log('FAILURES:', failures);
await browser.close();
if (errors.length || failures) process.exit(1);
