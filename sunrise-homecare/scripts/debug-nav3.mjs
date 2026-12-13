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
  const out = { sheets: [], matched: [] };
  const walk = (rules, media) => {
    for (const r of rules) {
      if (r.cssRules) walk(r.cssRules, r.conditionText || r.media?.mediaText || media);
      else if (r.selectorText && r.selectorText.includes(".nb")) {
        const w = r.style.width, f = r.style.flex, fs = r.style.fontSize;
        if (w || f || fs) out.matched.push({ media: media || "all", sel: r.selectorText, w, f, fs, matches: el.matches(r.selectorText) });
      }
    }
  };
  for (const s of document.styleSheets) {
    let n = -1;
    try { n = s.cssRules.length; walk(s.cssRules, ""); } catch (e) { n = "BLOCKED"; }
    out.sheets.push({ href: s.href, rules: n });
  }
  out.computed = { w: getComputedStyle(el).width, flex: getComputedStyle(el).flex, fs: getComputedStyle(el).fontSize };
  return out;
});
console.log(JSON.stringify(info, null, 1));
await b.close();
