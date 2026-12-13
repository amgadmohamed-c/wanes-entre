import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
await p.goto("http://localhost:5173/", { waitUntil: "networkidle" });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: "networkidle" });
await p.fill("#email", "ashraqat@sunrise.clinic");
await p.fill("#password", "1234");
await p.click("button[type=submit]");
await p.waitForTimeout(500);
await p.locator("nav .nb", { hasText: "Triage" }).first().click();
await p.waitForTimeout(500);
console.log(await p.locator(".hotline-call").evaluate((el) => ({
  color: getComputedStyle(el).color,
  bg: getComputedStyle(el).backgroundColor,
  cls: el.className,
  html: el.outerHTML,
})));
await b.close();
