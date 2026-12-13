import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto("http://localhost:5173/", { waitUntil: "networkidle" });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: "networkidle" });
await p.fill("#email", "ashraqat@sunrise.clinic");
await p.fill("#password", "1234");
await p.click("button[type=submit]");
await p.waitForTimeout(600);
const nav = async (label) => { await p.locator("nav .nb", { hasText: label }).first().click(); await p.waitForTimeout(500); };
for (const label of ["Home", "Visits"]) {
  if (label === "Visits") await nav(label);
  const bad = await p.evaluate(() => {
    const out = [];
    const w = document.documentElement.clientWidth;
    for (const el of document.querySelectorAll("main *")) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > w + 1) out.push({ tag: el.tagName, cls: el.className?.baseVal ?? el.className, right: Math.round(r.right), width: Math.round(r.width), text: (el.textContent || "").trim().slice(0, 40) });
    }
    return out.slice(0, 12);
  });
  console.log(label, JSON.stringify(bad, null, 1));
}
await b.close();
