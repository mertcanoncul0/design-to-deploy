#!/usr/bin/env node
// Browser check in Chromium: overflow, errors, layout shift, accessibility, large text, scripts off.
// Usage: node layout.mjs <address> [/path ...] [--out folder]
// Without paths it reads every page of the sitemap. Run it from a project that has Playwright and axe-core.
// Exit code: 0 no problems, 1 problems found, 2 could not run, 3 no problems but a check was skipped.
import { createRequire } from "node:module";
import { mkdirSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const at = args.indexOf("--out");
const out = at >= 0 ? resolve(args.splice(at, 2)[1]) : mkdtempSync(join(tmpdir(), "layout-"));
const [address, ...rest] = args;
if (!address) {
  console.error("Usage: node layout.mjs http://localhost:4321 [/ /about] [--out folder]");
  process.exit(2);
}
const need = createRequire(join(process.cwd(), "package.json"));
let chromium;
try {
  ({ chromium } = need("playwright"));
} catch {
  console.error("Playwright was not found here. Install it with: npm i -D playwright axe-core && npx playwright install chromium");
  process.exit(2);
}
let axe;
try {
  axe = readFileSync(need.resolve("axe-core/axe.min.js"), "utf8");
} catch {}
mkdirSync(out, { recursive: true });
const base = new URL(address).origin;

async function sitemap(path = "/sitemap-index.xml", depth = 0) {
  const r = await fetch(base + path).catch(() => null);
  if (!r?.ok) return depth || path === "/sitemap.xml" ? [] : sitemap("/sitemap.xml");
  const xml = await r.text();
  const found = [...xml.matchAll(/<loc>\s*(.*?)\s*<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  if (!/<sitemapindex/.test(xml) || depth > 1) return found;
  return (await Promise.all(found.map((p) => sitemap(p, depth + 1)))).flat();
}
const paths = rest.length ? rest : await sitemap();
if (!paths.length) paths.push("/");

const widths = [320, 390, 768, 1440];
const file = (path) => path.replace(/[^\w-]+/g, "_").replace(/^_|_$/g, "") || "home";
const results = [];
const thumbs = {};
const browser = await chromium.launch();
const overflow = () => {
  const limit = document.documentElement.clientWidth;
  const extra = document.documentElement.scrollWidth - limit;
  const wide = extra > 1 ? [...document.body.querySelectorAll("*")].find((e) => e.getBoundingClientRect().right > limit + 1) : null;
  return { extra, wide: wide && wide.tagName.toLowerCase() + (wide.id ? "#" + wide.id : "") + [...wide.classList].map((c) => "." + c).join("") };
};
// A word broken in the middle without a hyphen, such as "Prayer ti|me" in a narrow table column.
const splitWords = () => {
  const found = new Set();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  // Text that only screen readers get sits in a box of about one pixel. Its line breaks do not matter.
  const hidden = (e) => {
    for (let p = e; p && p !== document.body; p = p.parentElement) {
      const c = getComputedStyle(p);
      if (c.display !== "inline" && c.overflow !== "visible" && (p.clientWidth <= 2 || p.clientHeight <= 2)) return true;
    }
    return false;
  };
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const e = n.parentElement;
    if (!n.data.trim() || e.closest("script, style, code, pre, svg, [aria-hidden=true]") || !e.checkVisibility?.({ visibilityProperty: true }) || getComputedStyle(e).hyphens === "auto") continue;
    for (const m of n.data.matchAll(/[\p{L}\p{N}]{2,}/gu)) {
      range.setStart(n, m.index);
      range.setEnd(n, m.index + m[0].length);
      const lines = new Set([...range.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top)));
      if (lines.size > 1 && !hidden(e)) found.add(m[0]);
    }
  }
  return [...found].slice(0, 6);
};
async function accessibility(page, label, found) {
  if (!axe) return;
  await page.evaluate(axe);
  const { violations } = await page.evaluate(() => {
    // Menus in the header stay closed: an open one covers the page and gives false touch target errors.
    for (const d of document.querySelectorAll("details")) if (!d.closest("header, nav")) d.open = true;
    return window.axe.run({ runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] });
  });
  for (const v of violations) found.push(`${label} ${v.id}, ${v.help}: ${v.nodes.slice(0, 3).map((n) => n.target).join(" | ")}`);
}
const look = () => ["backgroundColor", "color"].map((k) => getComputedStyle(document.body)[k]).join();

async function visit(path, width) {
  const found = [];
  const context = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : 900 }, colorScheme: "light", reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("pageerror", (e) => found.push("script error: " + e.message));
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && found.push("console error: " + m.text().slice(0, 160)));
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
    const r = { ...(await page.evaluate(overflow)), shift: await page.evaluate(() => window.__shift) };
    if (r.extra > 1) found.push(`${r.extra} px too wide, first element: ${r.wide}`);
    const split = await page.evaluate(splitWords);
    if (split.length) found.push(`words broken in the middle: ${split.join(", ")}`);
    if (r.shift > 0.1) found.push(`layout shift ${r.shift.toFixed(3)}`);
    if (width === 390 || width === 1440)
      (thumbs[width] ??= {})[path] = (await page.screenshot({ type: "jpeg", quality: 70 })).toString("base64");
    // Load lazy images before the full page picture.
    await page.evaluate(async () => {
      for (const i of document.images) i.loading = "eager";
      await Promise.race([Promise.all([...document.images].map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 4000))]);
    });
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getAttribute("src")).map((i) => i.getAttribute("src")));
    if (broken.length) found.push(`images do not load: ${broken.join(", ")}`);
    await page.screenshot({ path: join(out, `${file(path)}-${width}.png`), fullPage: true });
    if (width === 390 || width === 1440) await accessibility(page, "accessibility", found);
    if (width === 390) {
      const words = async (p) => ((await p.locator("body").innerText()).match(/\S+/g) ?? []).length;
      const full = await words(page);
      const light = await page.evaluate(look);
      await page.emulateMedia({ colorScheme: "dark" });
      await page.waitForTimeout(100);
      if ((await page.evaluate(look)) !== light) {
        await page.screenshot({ path: join(out, `${file(path)}-${width}-dark.png`), fullPage: true });
        await accessibility(page, "dark theme", found);
      }
      await page.emulateMedia({ colorScheme: "light" });
      await page.addStyleTag({ content: "html{font-size:200%!important}" });
      const big = await page.evaluate(overflow);
      if (big.extra > 1) found.push(`with 200% text ${big.extra} px too wide, first element: ${big.wide}`);
      const plain = await browser.newContext({ javaScriptEnabled: false, viewport: { width, height: 844 } });
      const still = await plain.newPage();
      await still.goto(base + path, { waitUntil: "load", timeout: 20000 });
      const without = await words(still);
      if (without < full * 0.6) found.push(`without scripts only ${without} of ${full} words can be read`);
      await plain.close();
    }
  } catch (e) {
    found.push(e.message.split("\n")[0]);
  }
  await context.close();
  results.push([path, width, found]);
}
try {
  const queue = paths.flatMap((p) => widths.map((w) => [p, w]));
  await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await visit(...queue.shift()); }));
  // One sheet per width, so that all pages can be looked at together.
  for (const [width, set] of Object.entries(thumbs)) {
    const sheet = await browser.newPage({ viewport: { width: 1500, height: 800 } });
    const cells = paths.filter((p) => set[p]).map((p) => `<figure><img src="data:image/jpeg;base64,${set[p]}"><figcaption>${p.replace(/[<&]/g, "")}</figcaption></figure>`);
    await sheet.setContent(`<style>body{margin:16px;display:grid;grid-template-columns:repeat(${width < 700 ? 6 : 3},1fr);gap:16px;font:14px sans-serif;background:#ddd}figure{margin:0}img{width:100%;display:block}</style>${cells.join("")}`);
    await sheet.screenshot({ path: join(out, `sheet-${width}.jpg`), type: "jpeg", quality: 80, fullPage: true });
  }
} finally {
  await browser.close();
}
// The same problem on many pages is one line.
const groups = new Map();
for (const [path, width, found] of results.sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]))
  for (const f of new Set(found)) {
    if (!groups.has(f)) groups.set(f, [new Set(), new Set()]);
    groups.get(f)[0].add(path);
    groups.get(f)[1].add(width);
  }
const problems = groups.size;
for (const [f, [where, at]] of groups) {
  const names = [...where];
  console.log(`PROBLEM ${f}\n        ${names.length} pages at ${[...at].sort((a, b) => a - b).join(", ")} px: ${names.slice(0, 5).join(" ")}${names.length > 5 ? " ..." : ""}`);
}
console.log(`${paths.length} pages at ${widths.join(", ")} px, ${problems} different problems`);
if (!axe) console.log("SKIPPED accessibility: npm i -D axe-core, then run again");
console.log(`Screenshots, look at them. Start with sheet-390.jpg and sheet-1440.jpg: ${out}`);
process.exit(problems ? 1 : axe ? 0 : 3);
