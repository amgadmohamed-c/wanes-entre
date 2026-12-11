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
await p.addStyleTag({ content: "main{min-width:0!important}" });
await p.waitForTimeout(300);
const bad = await p.evaluate(() => {
  const out = [];
  const w = document.documentElement.clientWidth;
  for (const el of document.querySelectorAll("main *")) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.right > w + 1) {
      const c = el.className;
      const cls = (c && c.baseVal !== undefined ? c.baseVal : c) || "";
      out.push({ tag: el.tagName, cls: String(cls).slice(0, 34), right: Math.round(r.right), width: Math.round(r.width), text: (el.textContent || "").trim().slice(0, 26) });
    }
  }
  return out.slice(0, 10);
});
console.log("scrollWidth:", await p.evaluate(() => document.documentElement.scrollWidth));
console.log(JSON.stringify(bad, null, 1));
await b.close();
