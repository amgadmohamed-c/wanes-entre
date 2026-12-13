import { chromium } from 'playwright-core';

const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

const login = async (email) => {
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.fill('#email', email);
  await page.fill('#password', '1234');
  await page.click('button[type=submit]');
  await page.waitForTimeout(500);
};
const nav = async (label) => {
  await page.locator('nav .nb', { hasText: label }).first().click();
  await page.waitForTimeout(500);
};
const shot = async (name) => {
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `shots/${name}.png`, fullPage: true });
};

await login('ashraqat@wanes.health');
await nav('Care line');
await shot('qa-careline');
await nav('Homecare');
await shot('qa-homecare');

await page.setViewportSize({ width: 390, height: 844 });
for (const label of ['Home', 'Care line', 'Consult', 'Homecare', 'Labs & shop']) {
  await nav(label);
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  console.log(`mobile ${label}: scrollWidth=${w}`);
  await page.screenshot({ path: `shots/qa-mobile-${label.toLowerCase().replace(/[^a-z]+/g, '-')}.png`, fullPage: true });
}

await page.setViewportSize({ width: 1440, height: 1000 });
await page.locator('.roles button.rl', { hasText: 'Sign out' }).click();
await page.waitForTimeout(300);
await login('admin@wanes.health');
await nav('Operations');
for (const tab of ['Lab technicians', 'Medical delivery', 'Equipment sellers']) {
  await page.locator('.ops-tab', { hasText: tab }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `shots/qa-ops-${tab.split(' ')[0].toLowerCase()}.png`, fullPage: true });
}

console.log('ERRORS:', errors.length ? errors : 'none');
await browser.close();
