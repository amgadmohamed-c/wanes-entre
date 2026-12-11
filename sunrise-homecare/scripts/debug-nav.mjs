import { chromium } from 'playwright-core';

const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle' });
await page.fill('#email', 'admin@sunrise.clinic');
await page.fill('#password', '1234');
await page.click('button[type=submit]');
await page.waitForTimeout(800);
console.log('nav items:', await page.locator('nav .nb').allTextContents());
console.log('nav count:', await page.locator('nav .nb').count());
console.log('body nav html length:', (await page.locator('nav').innerHTML()).length);
await browser.close();
