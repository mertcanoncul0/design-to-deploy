#!/usr/bin/env node
// Opens pages on other dates and prints what a visitor would read first.
// Usage: node when.mjs <address> 2027-01-02,2027-06-01 [/path ...] [--full]
// Needs Playwright in the project. The clock is changed only in the test browser. Read the output yourself.
import { createRequire } from "node:module";
import { join } from "node:path";

const args = process.argv.slice(2).filter((a) => a !== "--full");
const [address, list, ...rest] = args;
const dates = (list ?? "").split(",").filter(Boolean);
if (!address || !dates.length || dates.some((d) => Number.isNaN(Date.parse(d)))) {
  console.error("Usage: node when.mjs http://localhost:4321 2027-01-02,2027-06-01 [/ /about] [--full]");
  process.exit(2);
}
let chromium;
try {
  ({ chromium } = createRequire(join(process.cwd(), "package.json"))("playwright"));
} catch {
  console.error("Playwright was not found here. Install it with: npm i -D playwright && npx playwright install chromium");
  process.exit(2);
}
const base = new URL(address).origin;
const length = process.argv.includes("--full") ? Infinity : 260;
const browser = await chromium.launch();
const read = async (date) => {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.clock.setFixedTime(new Date(/T/.test(date) ? date : date + "T12:00:00"));
  let out = `\n=== ${date}`;
  for (const path of rest.length ? rest : ["/"]) {
    await page.goto(base + path);
    await page.waitForTimeout(150);
    const text = (await page.locator((await page.locator("main").count()) ? "main" : "body").first().innerText()).replace(/\s+/g, " ").trim();
    out += `\n${path}  [${await page.title()}]\n  ${text.slice(0, length)}`;
  }
  await page.close();
  return out + (errors.length ? `\nSCRIPT ERRORS: ${errors.join("; ")}` : "");
};
try {
  console.log((await Promise.all(dates.map(read))).join("\n"));
} finally {
  await browser.close();
}
