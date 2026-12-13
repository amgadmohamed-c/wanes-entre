import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const login = async (email) => {
  await p.goto("http://localhost:5173/", { waitUntil: "networkidle" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "networkidle" });
  await p.fill("#email", email);
  await p.fill("#password", "1234");
  await p.click("button[type=submit]");
  await p.waitForTimeout(900);
};
for (const [role, email] of [["admin", "admin@sunrise.clinic"], ["doctor", "dr.neblo@sunrise.clinic"], ["nurse", "nurse.hana@sunrise.clinic"]]) {
  await login(email);
  const nav = await p.locator("nav").evaluate((el) => ({
    cls: el.className,
    h: Math.round(el.getBoundingClientRect().height),
    scrollWidth: document.documentElement.scrollWidth,
    items: [...el.querySelectorAll(".nb")].map((n) => ({ t: n.textContent.trim(), w: Math.round(n.getBoundingClientRect().width), clipped: n.scrollWidth > n.clientWidth + 1 })),
  }));
  console.log(role, JSON.stringify(nav));
  await p.screenshot({ path: `shots/qa-mobile-${role}-nav.png`, fullPage: false });
}
console.log("ERRORS:", errors.length ? errors : "none");
await b.close();
