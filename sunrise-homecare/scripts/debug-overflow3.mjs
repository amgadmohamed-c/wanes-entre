import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto("http://localhost:5173/", { waitUntil: "networkidle" });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: "networkidle" });
await p.fill("#email", "nurse.hana@sunrise.clinic");
await p.fill("#password", "1234");
await p.click("button[type=submit]");
await p.waitForTimeout(900);
const bad = await p.evaluate(() => {
  const out = [];
  for (const el of document.querySelectorAll("main *")) {
    if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) {
      const c = el.className;
      const cls = (c && c.baseVal !== undefined ? c.baseVal : c) || "";
      out.push({ tag: el.tagName, cls: String(cls).slice(0, 40), sw: el.scrollWidth, cw: el.clientWidth, text: (el.textContent || "").trim().slice(0, 24) });
    }
  }
  return out.slice(0, 14);
});
console.log(JSON.stringify(bad, null, 1));
await p.screenshot({ path: "shots/qa-mobile-nurse.png", fullPage: true });
await b.close();
