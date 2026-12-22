#!/usr/bin/env node
// Layout check in Chromium. Usage: node layout.mjs <address> [/path ...] [--out folder]
// Run it from a project that has Playwright installed.
import { createRequire } from "node:module";
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const at = args.indexOf("--out");
const out = at >= 0 ? resolve(args.splice(at, 2)[1]) : mkdtempSync(join(tmpdir(), "layout-"));
const [address, ...rest] = args;
if (!address) {
  console.error("Usage: node layout.mjs http://localhost:4321 / /about [--out folder]");
  process.exit(2);
}
let chromium;
try {
  ({ chromium } = createRequire(join(process.cwd(), "package.json"))("playwright"));
} catch {
  console.error("Playwright was not found here. Install it with: npm i -D playwright && npx playwright install chromium");
  process.exit(2);
}
mkdirSync(out, { recursive: true });
const base = new URL(address).origin;
const paths = rest.length ? rest : ["/"];
let problems = 0;
const browser = await chromium.launch();
try {
  for (const path of paths)
    for (const width of [320, 390, 768, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: width < 700 ? 844 : 900 } });
      const found = [];
      page.on("pageerror", (e) => found.push("script error: " + e.message));
      page.on("response", (r) => r.status() >= 400 && found.push(`${r.status()} ${r.url()}`));
      await page.addInitScript(() => {
        window.__shift = 0;
        new PerformanceObserver((l) => {
          for (const e of l.getEntries()) if (!e.hadRecentInput) window.__shift += e.value;
        }).observe({ type: "layout-shift", buffered: true });
      });
      try {
        await page.goto(base + path, { waitUntil: "load", timeout: 20000 });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(400);
        const r = await page.evaluate(() => {
          const limit = document.documentElement.clientWidth;
          const extra = document.documentElement.scrollWidth - limit;
          const wide = extra > 1 ? [...document.body.querySelectorAll("*")].find((e) => e.getBoundingClientRect().right > limit + 1) : null;
          return { extra, wide: wide && wide.tagName.toLowerCase() + (wide.id ? "#" + wide.id : "") + [...wide.classList].map((c) => "." + c).join(""), shift: window.__shift };
        });
        if (r.extra > 1) found.push(`${r.extra} px too wide, first element: ${r.wide}`);
        if (r.shift > 0.1) found.push(`layout shift ${r.shift.toFixed(3)}`);
        const name = (path.replace(/[^\w-]+/g, "_").replace(/^_|_$/g, "") || "home") + `-${width}.png`;
        await page.screenshot({ path: join(out, name), fullPage: true });
      } catch (e) {
        found.push(e.message.split("\n")[0]);
      }
      problems += found.length;
      console.log(`${found.length ? "PROBLEM" : "ok     "} ${width} ${path} ${found.join("; ")}`);
      await page.close();
    }
} finally {
  await browser.close();
}
console.log(`\nScreenshots, look at them: ${out}`);
process.exit(problems ? 1 : 0);
