import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const login = async (email) => {
  await p.goto("http://localhost:5173/", { waitUntil: "networkidle" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "networkidle" });
  await p.fill("#email", email);
  await p.fill("#password", "1234");
  await p.click("button[type=submit]");
  await p.waitForTimeout(900);
};
for (const [role, email] of [["admin", "admin@sunrise.clinic"], ["nurse", "nurse.hana@sunrise.clinic"]]) {
  await login(email);
  const bad = await p.evaluate(() => {
    const w = document.documentElement.clientWidth;
    const out = [];
    for (const el of document.querySelectorAll("main *")) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > w + 1) {
        const c = el.className;
        const cls = (c && c.baseVal !== undefined ? c.baseVal : c) || "";
        out.push({ tag: el.tagName, cls: String(cls).slice(0, 40), right: Math.round(r.right), width: Math.round(r.width), text: (el.textContent || "").trim().slice(0, 30) });
      }
    }
    return out.slice(0, 8);
  });
  console.log(role, JSON.stringify(bad, null, 1));
}
await b.close();
