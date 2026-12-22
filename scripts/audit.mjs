#!/usr/bin/env node
// Site audit without dependencies. Usage: node audit.mjs <address> [--list]
// Exit code: 0 no errors, 1 errors found, 2 could not run.
import tls from "node:tls";

const args = process.argv.slice(2);
const input = args.find((a) => !a.startsWith("--"));
if (!input) {
  console.error("Usage: node audit.mjs https://example.com [--list]");
  process.exit(2);
}
const base = new URL(input).origin;
const live = base.startsWith("https:");
const errors = [];
const warnings = [];
const where = (url) => new URL(url).pathname;

async function get(url, redirect = "follow") {
  try {
    const r = await fetch(url, { redirect, signal: AbortSignal.timeout(15000) });
    return { status: r.status, headers: r.headers, body: await r.text(), url: r.url };
  } catch (e) {
    return { status: 0, headers: new Headers(), body: "", reason: e.cause?.code || e.name };
  }
}
async function pool(items, fn, size = 6) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (queue.length) await fn(queue.shift());
    }),
  );
}
const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s = "") =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&(\w+);/g, (m, n) => entities[n] ?? m);
const text = (s = "") => decode(s.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}(?=[\\s>/])((?:"[^"]*"|'[^']*'|[^>"'])*)>`, "gi"))].map((m) =>
    Object.fromEntries(
      [...m[1].matchAll(/([^\s=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)].map((a) => [
        a[1].toLowerCase(),
        decode(a[2] ?? a[3] ?? a[4] ?? ""),
      ]),
    ),
  );
}

// Pages come from the sitemap. Its addresses are mapped to the audited origin.
let site;
const pages = new Map();
async function readSitemap(url, depth = 0) {
  const r = await get(url);
  if (r.status !== 200) return false;
  const locs = [...r.body.matchAll(/<loc>\s*(.*?)\s*<\/loc>/g)].map((m) => decode(m[1]));
  if (/<sitemapindex/.test(r.body) && depth < 2) {
    for (const loc of locs) await readSitemap(base + new URL(loc).pathname, depth + 1);
  } else
    for (const loc of locs) {
      const u = new URL(loc);
      site ??= u.origin;
      if (u.origin !== site) errors.push(`sitemap: mixed origins, ${loc}`);
      pages.set(base + u.pathname + u.search, loc);
    }
  return true;
}
const robots = await get(base + "/robots.txt");
const declared = robots.body.match(/^\s*sitemap:\s*(\S+)/im)?.[1];
if (robots.status !== 200) warnings.push("robots.txt is missing");
else if (!declared) warnings.push("robots.txt does not name a sitemap");
let found = false;
for (const path of [declared && new URL(declared, base).pathname, "/sitemap-index.xml", "/sitemap.xml"])
  if (path && !found) found = await readSitemap(base + path);
if (!found) errors.push("no sitemap found, only the home page was checked");
if (!pages.size) pages.set(base + "/", base + "/");
site ??= base;
if (live && site !== base) errors.push(`sitemap uses ${site}, but the audited site is ${base}`);

const titles = new Map();
const descriptions = new Map();
const ids = new Map();
const h1s = new Map();
const links = new Map();
const inbound = new Map();
const images = new Map();
const list = [];
const schema = {};
const unique = (map, value, page, label) => {
  if (map.has(value)) errors.push(`${page}: same ${label} as ${map.get(value)}`);
  else map.set(value, page);
};

await pool([...pages], async ([url, expected]) => {
  const page = where(url);
  const r = await get(url, "manual");
  if (r.status !== 200) return errors.push(`${page}: status ${r.status || r.reason}, but it is in the sitemap`);
  const raw = r.body.replace(/<!--[\s\S]*?-->/g, "");
  const html = raw.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, "");
  const metas = tags(html, "meta");
  const meta = (key) => metas.find((m) => (m.name || m.property || "").toLowerCase() === key)?.content?.trim();

  const title = text(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]);
  const description = meta("description");
  if (!title) errors.push(`${page}: no title`);
  else {
    unique(titles, title, page, "title");
    if ([...title].length > 65) warnings.push(`${page}: title has ${[...title].length} characters`);
  }
  if (!description) errors.push(`${page}: no description`);
  else {
    unique(descriptions, description, page, "description");
    const n = [...description].length;
    if (n < 70 || n > 165) warnings.push(`${page}: description has ${n} characters`);
  }
  const canonical = tags(html, "link").find((l) => l.rel === "canonical")?.href;
  if (!canonical) errors.push(`${page}: no canonical`);
  else if (canonical.replace(/\/$/, "") !== expected.replace(/\/$/, ""))
    errors.push(`${page}: canonical is ${canonical}`);
  if (/noindex/i.test(`${meta("robots") ?? ""} ${r.headers.get("x-robots-tag") ?? ""}`))
    errors.push(`${page}: noindex, but it is in the sitemap`);
  if (!tags(html, "html")[0]?.lang) errors.push(`${page}: no lang on <html>`);
  if (!meta("viewport")) errors.push(`${page}: no viewport`);
  if (!meta("og:title") || !meta("og:image")) warnings.push(`${page}: no og:title or og:image`);

  const headings = [...html.matchAll(/<h([1-6])[\s>][\s\S]*?<\/h\1>/gi)].map((m) => [+m[1], text(m[0])]);
  const h1 = headings.filter(([level]) => level === 1);
  if (h1.length !== 1) errors.push(`${page}: ${h1.length} h1 headings`);
  if (h1[0]) {
    if (h1s.has(h1[0][1])) warnings.push(`${page}: same h1 as ${h1s.get(h1[0][1])}`);
    else h1s.set(h1[0][1], page);
    // Compared by word beginnings, so that suffixes do not matter.
    const words = (s) => (s.toLocaleLowerCase(tags(html, "html")[0]?.lang || "en").match(/[\p{L}\p{N}]{3,}/gu) ?? []).map((w) => w.slice(0, 4));
    const inTitle = new Set(words(title));
    if (title && !words(h1[0][1]).some((w) => inTitle.has(w))) warnings.push(`${page}: h1 "${h1[0][1]}" shares no word with the title`);
  }
  const skip = headings.findIndex(([level], i) => i && level - headings[i - 1][0] > 1);
  if (skip > 0) warnings.push(`${page}: heading level skipped at "${headings[skip][1]}"`);
  const body = html.match(/<main[\s>][\s\S]*?<\/main>/i)?.[0] ?? html;
  for (const m of body.matchAll(/[\p{L}\p{N}]*<\/(?:a|strong|b|em)>\p{L}{2,}|\p{L}{2,}[.,:;]?<(?:a|strong|b|em)(?=[\s>])[^>]*>[\p{L}\p{N}]+/gu))
    warnings.push(`${page}: missing space at "${m[0].replace(/<[^>]+>/g, "|")}"`);
  const icons = tags(html, "link").filter((l) => /icon/i.test(l.rel ?? ""));
  if (page === "/" && !icons.some((l) => /(^|\s)icon(\s|$)/i.test(l.rel))) warnings.push("/: no favicon");
  if (page === "/" && !icons.some((l) => /apple-touch-icon/i.test(l.rel))) warnings.push("/: no apple-touch-icon");
  const noAlt = tags(html, "img").filter((i) => !("alt" in i));
  if (noAlt.length) errors.push(`${page}: ${noAlt.length} images without alt`);

  for (const m of raw.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi))
    try {
      const data = JSON.parse(m[1]);
      for (const item of [data["@graph"] ?? data].flat())
        for (const type of [item["@type"] ?? "no @type"].flat()) schema[type] = (schema[type] || 0) + 1;
    } catch {
      errors.push(`${page}: structured data is not valid JSON`);
    }
  if (live) {
    const leak = raw.match(/https?:\/\/(?:localhost|127\.0\.0\.1|[\w.-]+\.(?:workers|pages)\.dev)/i)?.[0];
    if (leak && !leak.startsWith(base)) errors.push(`${page}: contains a test address, ${leak}`);
  }

  ids.set(page.replace(/(.)\/$/, "$1"), new Set([...html.matchAll(/\s(?:id|name)\s*=\s*["']([^"']+)["']/g)].map((m) => decode(m[1]))));
  const refs = [
    ...["a", "link"].flatMap((t) => tags(html, t).map((x) => x.href)),
    ...["img", "source"].flatMap((t) => tags(html, t).map((x) => x.src)),
    ...tags(raw, "script").map((x) => x.src),
    meta("og:image"),
  ];
  for (const ref of refs) {
    if (!ref || /^(mailto|tel|data|javascript|blob):/i.test(ref)) continue;
    let u;
    try {
      u = new URL(ref, url);
    } catch {
      errors.push(`${page}: invalid address, ${ref}`);
      continue;
    }
    const target = u.origin === site ? base + u.pathname + u.search + u.hash : u.href;
    if (!links.has(target)) links.set(target, page);
  }
  if (meta("og:image")) {
    const u = new URL(meta("og:image"), url);
    if (!/^https?:/i.test(meta("og:image"))) errors.push(`${page}: og:image must be a full address`);
    images.set(u.origin === site ? base + u.pathname + u.search : u.href, page);
  }
  for (const a of tags(html, "a")) {
    if (!a.href || !URL.canParse(a.href, url)) continue;
    const u = new URL(a.href, url);
    const to = u.pathname.replace(/(.)\/$/, "$1");
    if ([site, base].includes(u.origin) && to !== page.replace(/(.)\/$/, "$1")) inbound.set(to, page);
  }
  list.push([page, title, h1[0]?.[1], description]);
});

const targets = new Map();
const external = new Map();
for (const [link, page] of links) {
  const u = new URL(link);
  if (u.origin !== base) /^https?:$/.test(u.protocol) && external.set(u.origin + u.pathname + u.search, page);
  else {
    targets.set(base + u.pathname + u.search, page);
    const known = ids.get(u.pathname.replace(/(.)\/$/, "$1"));
    const anchor = decodeURIComponent(u.hash.slice(1));
    if (known && anchor && anchor !== "top" && !known.has(anchor))
      errors.push(`${page}: link to missing anchor ${u.pathname}${u.hash}`);
  }
}
await pool(targets, async ([url, page]) => {
  const r = await get(url, "manual");
  if (r.status >= 300 && r.status < 400) warnings.push(`${page}: links to a redirect, ${where(url)}`);
  else if (r.status !== 200) errors.push(`${page}: broken link ${where(url)} (${r.status || r.reason})`);
  else if (inbound.has(where(url)) && !pages.has(url) && /text\/html/.test(r.headers.get("content-type") ?? "")) {
    const robotsMeta = tags(r.body, "meta").find((m) => m.name?.toLowerCase() === "robots")?.content ?? "";
    if (!/noindex/i.test(robotsMeta + (r.headers.get("x-robots-tag") ?? ""))) warnings.push(`${where(url)}: linked and indexable, but not in the sitemap`);
  }
});
for (const url of pages.keys()) {
  const page = where(url).replace(/(.)\/$/, "$1");
  if (page !== "/" && !inbound.has(page)) warnings.push(`${page}: no other page links to it`);
}

// Sharing images: real files, large enough for a big preview.
await pool(images, async ([url, page]) => {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
    const b = Buffer.from(await r.arrayBuffer());
    if (!r.ok) return errors.push(`${page}: sharing image returns ${r.status}`);
    let size;
    if (b.subarray(1, 4).toString() === "PNG") size = [b.readUInt32BE(16), b.readUInt32BE(20)];
    else if (b[0] === 0xff && b[1] === 0xd8)
      for (let i = 2; i + 9 < b.length && b[i] === 0xff; i += 2 + b.readUInt16BE(i + 2))
        if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1])) {
          size = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
          break;
        }
    if (/svg/.test(r.headers.get("content-type") ?? "")) warnings.push(`${page}: sharing image is SVG, most apps do not show it`);
    if (size && (size[0] < 1200 || size[1] < 600)) warnings.push(`${page}: sharing image is only ${size.join(" x ")}`);
  } catch (e) {
    errors.push(`${page}: sharing image could not be read (${e.cause?.code || e.name})`);
  }
});

// Many official sites refuse automatic requests, so only clear failures count as broken.
const unread = [];
await pool(external, async ([url, page]) => {
  const r = await get(url);
  if ([404, 410].includes(r.status) || r.reason === "ENOTFOUND") warnings.push(`${page}: external link looks broken, ${url} (${r.status || r.reason})`);
  else if (r.status !== 200) unread.push(`${url} (${r.status || r.reason})`);
});

const missing = await get(base + "/design-to-deploy-missing-page", "manual");
if (missing.status !== 404) errors.push(`missing pages return ${missing.status}, not 404`);

if (live) {
  const host = new URL(base).host;
  const plain = await get(`http://${host}/`, "manual");
  if (!(plain.status >= 300 && plain.status < 400 && plain.headers.get("location")?.startsWith("https:")))
    errors.push(`http does not redirect to https (${plain.status || plain.reason})`);
  if (host.split(".").length === 2) {
    const www = await get(`https://www.${host}/`);
    if (www.status !== 200 || new URL(www.url).origin !== base)
      warnings.push(`www does not lead to the main address (${www.status || www.reason})`);
  }
  const home = await get(base + "/");
  for (const h of ["x-content-type-options", "referrer-policy"])
    if (!home.headers.get(h)) warnings.push(`header missing: ${h}`);
  // A new version reaches the servers one by one. A 404 given in those seconds must not stay in browsers.
  const file = [...tags(home.body, "script").map((t) => t.src), ...tags(home.body, "link").map((t) => t.href)].find((u) => /^\/[^/].*\.(m?js|css)$/.test(u || ""));
  if (file) {
    const gone = await get(base + file.replace(/[^/]+$/, `missing-${Date.now()}.js`));
    const age = Number(/max-age=(\d+)/.exec(gone.headers.get("cache-control") || "")?.[1] || 0);
    if (gone.status === 404 && age > 3600) errors.push(`browsers keep a missing script or style as missing for ${age} seconds. Remove the long Cache-Control rule`);
  }
  const oldTls = await new Promise((done) => {
    const s = tls.connect(
      { host, port: 443, servername: host, minVersion: "TLSv1", maxVersion: "TLSv1.1", ciphers: "DEFAULT@SECLEVEL=0", timeout: 8000 },
      () => (s.destroy(), done(true)),
    );
    s.on("error", () => done(false));
    s.on("timeout", () => (s.destroy(), done(false)));
  });
  if (oldTls) warnings.push("TLS 1.0 or 1.1 is still accepted");
}

if (args.includes("--list"))
  for (const [page, title, h1, description] of list.sort((a, b) => a[0].localeCompare(b[0])))
    console.log(`${page}\n  title: ${title}\n  h1:    ${h1}\n  desc:  ${description}\n`);
console.log(`${base}: ${list.length} of ${pages.size} pages read, ${targets.size} internal addresses checked`);
console.log(`${external.size} external links tried${unread.length ? `, ${unread.length} could not be read. Open these in a browser:` : ""}`);
for (const u of unread) console.log("  " + u);
console.log("Structured data:", Object.entries(schema).map(([k, v]) => `${k} ${v}`).join(", ") || "none");
for (const [label, items] of [["ERRORS", errors], ["WARNINGS", warnings]]) {
  console.log(`\n${label}: ${items.length}`);
  for (const item of items.sort()) console.log("  " + item);
}
process.exit(errors.length ? 1 : 0);
