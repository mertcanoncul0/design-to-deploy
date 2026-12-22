#!/usr/bin/env node
// Every automatic check in one command. Usage: node check.mjs <address> [--no-build] [--out folder]
// Run it from the website's project folder, with the production preview (or the live site) running.
// Exit code: 0 everything ran and passed, 1 something failed, 3 nothing failed but a check could not run.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const at = args.indexOf("--out");
const out = at >= 0 ? resolve(args.splice(at, 2)[1]) : mkdtempSync(join(tmpdir(), "check-"));
const address = args.find((a) => !a.startsWith("--"));
if (!address) {
  console.error("Usage: node check.mjs http://localhost:4321 [--no-build] [--out folder]");
  process.exit(2);
}
const base = new URL(address).origin;
const local = /^(localhost|127\.|\[::1\])/.test(new URL(address).host);
const here = dirname(fileURLToPath(import.meta.url));
const windows = process.platform === "win32";
const scripts = existsSync("package.json") ? (JSON.parse(readFileSync("package.json", "utf8")).scripts ?? {}) : {};
const results = [];
const add = (name, state, detail = "") => results.push({ name, state, detail: detail.trim() });
function run(command, argv, env = {}) {
  return new Promise((done) => {
    const p = spawn(command, argv, { env: { ...process.env, ...env }, shell: windows && command !== process.execPath });
    let text = "";
    p.stdout.on("data", (d) => (text += d));
    p.stderr.on("data", (d) => (text += d));
    const timer = setTimeout(() => p.kill(), 300000);
    p.on("error", (e) => (clearTimeout(timer), done({ code: -1, text: e.message })));
    p.on("close", (code) => (clearTimeout(timer), done({ code, text })));
  });
}
const tail = (s, n = 25) => s.trim().split("\n").slice(-n).join("\n");

async function script(name, label) {
  if (!scripts[name]) return add(label, "NOT RUN", `package.json has no "${name}" script`);
  const r = await run("npm", ["run", "--silent", name]);
  add(label, r.code === 0 ? "ok" : "FAILED", r.code === 0 ? "" : tail(r.text));
}
async function audit() {
  const r = await run(process.execPath, [join(here, "audit.mjs"), base, "--list"]);
  const warned = !/WARNINGS: 0/.test(r.text);
  add("Search and links", r.code === 0 ? (warned ? "REVIEW" : "ok") : "FAILED", r.text);
}
async function layout() {
  const r = await run(process.execPath, [join(here, "layout.mjs"), base, "--out", out]);
  add("Layout, errors, accessibility", { 0: "ok", 1: "FAILED" }[r.code] ?? "NOT RUN", r.text);
}
async function packages() {
  if (!existsSync("package-lock.json")) return add("Known package vulnerabilities", "NOT RUN", "no package-lock.json");
  const r = await run("npm", ["audit", "--audit-level=high"]);
  const counted = /found 0 vulnerabilities|severity/i.test(r.text);
  add("Known package vulnerabilities", r.code === 0 ? "ok" : counted ? "FAILED" : "NOT RUN", r.code === 0 ? "" : tail(r.text));
}
// Things that must not reach a repository. Values are never printed, only the file and the kind.
async function privacy() {
  const r = await run("git", ["ls-files", "-co", "--exclude-standard"]);
  if (r.code !== 0) return add("Secrets and personal data", "NOT RUN", "not a git repository");
  const bad = [];
  const mails = new Set();
  const kinds = {
    "private key": /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    "access token": /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,}|sk-[A-Za-z0-9_-]{24,}|AKIA[0-9A-Z]{16}|xox[abpr]-[\w-]{20,}|AIza[\w-]{35})/,
    "path with a user name": /(?:\/Users\/|\/home\/|C:\\Users\\)(?!you\b|user\b|name\b|runner\b)[a-z][\w.-]+[\\/]/i,
  };
  for (const f of r.text.split("\n").filter(Boolean)) {
    if (/(^|\/)\.env($|\.)(?!.*example)|(^|\/)\.dev\.vars$|(^|\/)(node_modules|dist|\.astro|\.wrangler)\//.test(f)) bad.push(`${f}: should be ignored by git`);
    if (!existsSync(f) || !statSync(f).isFile() || statSync(f).size > 2e6 || /package-lock\.json$/.test(f)) continue;
    const s = readFileSync(f, "utf8");
    if (s.includes("\0")) continue;
    for (const [kind, re] of Object.entries(kinds)) if (re.test(s)) bad.push(`${f}: ${kind}`);
    for (const m of s.match(/[\w.+-]+@[\w-]+\.(?:[a-z]{2,}\.)?[a-z]{2,}\b/gi) ?? [])
      if (!/noreply|example\.|\.(png|jpe?g|svg|webp|js|css)$/i.test(m)) mails.add(f);
  }
  const detail = [...bad, ...[...mails].map((f) => `${f}: contains an email address, confirm that it may be published`)].join("\n");
  add("Secrets and personal data", bad.length ? "FAILED" : mails.size ? "REVIEW" : "ok", detail);
}
// Lighthouse needs a browser. Playwright may have installed only its small headless one.
async function browserPath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  try {
    const { chromium } = createRequire(join(process.cwd(), "package.json"))("playwright");
    const full = chromium.executablePath();
    if (existsSync(full)) return full;
    const server = await chromium.launchServer();
    const used = server.process().spawnfile;
    await server.close();
    return used;
  } catch {}
}
async function speed() {
  const chrome = await browserPath();
  const map = await fetch(base + "/sitemap-0.xml").then((r) => (r.ok ? r.text() : "")).catch(() => "");
  const inner = [...map.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname).filter((p) => p !== "/");
  // One at a time and after everything else, so that the measurement is not disturbed.
  for (const path of ["/", inner[Math.floor(inner.length / 2)]].filter(Boolean)) {
    const r = await run("npx", ["--yes", "lighthouse", base + path, "--quiet", "--no-enable-error-reporting", "--chrome-flags=--headless=new", "--output=json"], chrome ? { CHROME_PATH: chrome } : {});
    const name = `Lighthouse ${path}`;
    try {
      const j = JSON.parse(r.text.slice(r.text.indexOf("{"), r.text.lastIndexOf("}") + 1));
      const c = Object.values(j.categories).filter((x) => x.score !== null);
      const line = `${c.map((x) => `${x.title} ${Math.round(x.score * 100)}`).join(", ")}, LCP ${j.audits["largest-contentful-paint"].displayValue}, CLS ${j.audits["cumulative-layout-shift"].displayValue}`;
      add(name, c.every((x) => x.score >= 0.9) ? "ok" : "REVIEW", line);
    } catch {
      add(name, "NOT RUN", r.text.match(/^.*(?:error|unable|must).*$/im)?.[0] ?? tail(r.text, 4));
    }
  }
}

if (local && scripts.build && !args.includes("--no-build")) await script("build", "Production build");
const up = await fetch(base).then((r) => r.ok).catch(() => false);
await Promise.all([script("check", "Types"), script("test", "Unit tests"), packages(), privacy(), ...(up ? [audit(), layout()] : [])]);
if (up && scripts.verify && local) await script("verify", "The project's own browser test");
if (up) await speed();
else add("Website", "FAILED", `${base} does not answer. Start the production preview first`);

for (const r of results) if (r.detail) console.log(`\n## ${r.name}: ${r.state}\n${r.detail}`);
console.log("\n## Summary");
for (const r of results) console.log(`${r.state.padEnd(8)} ${r.name}`);
console.log(`\nStill to do by eye and hand: sheet-390.jpg and sheet-1440.jpg in ${out}, the list of titles and
descriptions above, the manual part of references/checks.md. No command can do these.`);
process.exit(results.some((r) => r.state === "FAILED") ? 1 : results.some((r) => r.state === "NOT RUN") ? 3 : 0);
