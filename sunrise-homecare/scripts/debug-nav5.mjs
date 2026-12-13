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
const info = await p.evaluate(() => {
  const el = document.querySelector("nav .nb");
  const out = { matched: [], has95: false, has70: false, total: 0, last: [] };
  const walk = (rules, media) => {
    for (const r of rules) {
      if (r.selectorText) {
        out.total++;
        if (r.cssText.includes("9.5px")) out.has95 = true;
        if (r.cssText.includes("70px")) out.has70 = true;
        let m = false;
        try { m = el.matches(r.selectorText); } catch {}
        if (m && /\.nb/.test(r.selectorText)) out.matched.push({ media: media || "all", text: r.cssText.slice(0, 200) });
      }
      if (r.cssRules && r.cssRules.length) walk(r.cssRules, r.conditionText || r.media?.mediaText || media);
    }
  };
  for (const s of document.styleSheets) { try { walk(s.cssRules, ""); } catch {} }
  return out;
});
console.log(JSON.stringify(info, null, 1));
await b.close();
