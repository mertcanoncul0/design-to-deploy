#!/usr/bin/env node
// Waits until the live site shows the version you have locally, then compares every page.
// Usage: node live.mjs https://example.com http://localhost:4321 [--wait 120]
// Start the production preview of the published version first. No dependencies.
// Exit code: 0 every page is the same, 1 some pages differ, 2 could not run.
const args = process.argv.slice(2);
const at = args.indexOf("--wait");
const wait = at >= 0 ? Number(args.splice(at, 2)[1]) : 120;
if (args.length !== 2 || !(wait >= 0)) {
  console.error("Usage: node live.mjs https://example.com http://localhost:4321 [--wait 120]");
  process.exit(2);
}
const [live, local] = args.map((a) => new URL(a).origin);

async function get(url) {
  try {
    const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    return { status: r.status, body: await r.text() };
  } catch (e) {
    return { status: 0, body: "", reason: e.cause?.code || e.name };
  }
}
async function sitemap(path = "/sitemap-index.xml", depth = 0) {
  const r = await get(local + path);
  if (r.status !== 200) return depth || path === "/sitemap.xml" ? [] : sitemap("/sitemap.xml");
  const found = [...r.body.matchAll(/<loc>\s*(.*?)\s*<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  if (!/<sitemapindex/.test(r.body) || depth > 1) return found;
  return (await Promise.all(found.map((p) => sitemap(p, depth + 1)))).flat();
}
// What a visitor or a search engine reads: title, description and text, without scripts and styles.
const words = (html) =>
  [html.match(/<meta[^>]+name="description"[^>]*>/i)?.[0].match(/content="([^"]*)"/i)?.[1] ?? "", html]
    .join(" ")
    .replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const paths = [...new Set(await sitemap())];
if (!paths.length) {
  console.error(`No sitemap at ${local}. Is the production preview running?`);
  process.exit(2);
}
const own = new Map();
const compare = async (path) => {
  if (!own.has(path)) own.set(path, await get(local + path));
  const [mine, theirs] = [own.get(path), await get(live + path)];
  if (mine.status !== 200) return `the local page answers ${mine.status || mine.reason}`;
  if (theirs.status !== 200) return `the live page answers ${theirs.status || theirs.reason}`;
  const [a, b] = [words(mine.body), words(theirs.body)];
  const i = a.findIndex((w, n) => w !== b[n]);
  if (i < 0 && a.length === b.length) return null;
  const n = i < 0 ? a.length : i;
  const near = (w) => w.slice(Math.max(0, n - 3), n + 6).join(" ") || "(nothing)";
  return `local "${near(a)}", live "${near(b)}"`;
};

const end = Date.now() + wait * 1000;
let left = new Map(paths.map((p) => [p, ""]));
for (;;) {
  const queue = [...left.keys()];
  const next = new Map();
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (queue.length) {
        const path = queue.shift();
        const problem = await compare(path);
        if (problem) next.set(path, problem);
      }
    }),
  );
  left = next;
  console.log(`${paths.length - left.size} of ${paths.length} live pages match the local version`);
  if (!left.size || Date.now() + 8000 > end) break;
  await new Promise((r) => setTimeout(r, 8000));
}
for (const [path, problem] of [...left].slice(0, 12)) console.log(`DIFFERENT ${path}: ${problem}`);
if (left.size) console.log("Still publishing, a failed build, or text that depends on the build day. Read the lines above.");

const [mine, theirs] = await Promise.all([get(local + "/robots.txt"), get(live + "/robots.txt")]);
if (theirs.status !== 200) console.log(`NOTE robots.txt answers ${theirs.status || theirs.reason} on the live site`);
else if (mine.status === 200 && mine.body.trim() !== theirs.body.trim()) {
  const blocked = [...theirs.body.matchAll(/^User-agent:\s*(\S+)/gim)].map((m) => m[1]).filter((n) => n !== "*" && !mine.body.includes(n));
  console.log(`NOTE the host changes robots.txt${blocked.length ? `, it adds rules for ${blocked.length} robots, for example ${blocked.slice(0, 4).join(", ")}` : ""}. Tell the user, it is their choice`);
}
process.exit(left.size ? 1 : 0);
