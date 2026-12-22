# design-to-deploy

An agent skill that takes a website from idea to a live address: planning, design, content, code, SEO, free hosting and maintenance. Works with Claude Code, Codex and Antigravity.

- **Distinctive design.** Start from Figma, from sites you like, or from scratch. Figma is optional.
- **Two designers, one winner.** If you have more than one AI agent, two models can design the same brief and you pick.
- **Checks itself.** One command tests the build, links, titles, structured data, layout, accessibility, secrets and speed. The agent runs it at every stage without being asked and says what it could not check.
- **Free hosting.** GitHub and Cloudflare free plans are enough for most small sites. A custom domain is optional and paid separately.

## Install

**macOS and Linux**

```sh
git clone https://github.com/mertcanoncul0/design-to-deploy.git
cd design-to-deploy
./install.sh
```

**Windows**, in PowerShell

```powershell
git clone https://github.com/mertcanoncul0/design-to-deploy.git
cd design-to-deploy
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

Administrator rights are not needed. Keep the folder where it is, because the agents read it from there.

This links the folder into `~/.claude/skills`, `~/.codex/skills` and `~/.gemini/config/skills`. Start a new session afterwards. Run `git pull` to update all of them. For another agent, link or copy the folder into its skills directory.

## Use

Describe what you want:

> Build a website for my ceramics studio and put it online.

> Use design-to-deploy to audit the SEO of example.com.

The scripts also work alone. They need Node 22 or later. `check.mjs` and `layout.mjs` also need `playwright` and `axe-core` in the current project.

```sh
node scripts/check.mjs http://localhost:4321
node scripts/audit.mjs https://example.com --list
node scripts/layout.mjs http://localhost:4321
node scripts/live.mjs https://example.com http://localhost:4321
```

## How it works

The skill is a set of instructions for an AI agent, not a program or a template. The agent reads `SKILL.md`, works out which stage your site is in, and opens only the guide for that stage. It asks before it publishes anything, changes DNS or spends money.

## Files

| Path | Purpose |
|---|---|
| `SKILL.md` | Entry point: stages, checks, and what needs your approval |
| `references/plan.md` | Which pages to make and which questions they answer |
| `references/design.md` | A distinctive look: type, colour, layout, motion, images |
| `references/two-designers.md` | Giving two AI models the same design brief and choosing the better result. Optional |
| `references/figma.md` | Working with Figma. Optional |
| `references/content.md` | Clear writing and checked facts |
| `references/build.md` | Astro, data, time zones and tests |
| `references/app.md` | Sites where visitors keep tasks, results or a plan: storage, lists and calendars, daily games, accounts. Optional |
| `references/seo.md` | Titles, descriptions, sitemap, structured data, speed |
| `references/deploy.md` | GitHub, Cloudflare, domain and Search Console |
| `references/maintain.md` | Handoff notes and routine checks |
| `references/checks.md` | What must be checked at the end of every stage, and how to report it |
| `references/turkish.md` | Spelling, dates, numbers and sources for Turkish sites. Written in Turkish and read only when the site is in Turkish |
| `scripts/check.mjs` | Runs every automatic check and prints one summary |
| `scripts/when.mjs` | Shows what visitors will read on future dates |
| `scripts/live.mjs` | Waits for a new version to go live and compares every page with the local one |
| `scripts/audit.mjs` | Titles, headings, links, anchors, sharing images, structured data, 404 and redirects |
| `scripts/layout.mjs` | Every page at four widths: overflow, errors, layout shift, accessibility, large text, scripts off, screenshots |
| `assets/astro-cloudflare/` | Starter configuration for Astro and Cloudflare Workers |
| `install.sh`, `install.ps1` | Link the skill into Claude Code, Codex and Antigravity |

Sites can be in any language. To support another one in more detail, add a file like `references/turkish.md` and mention it in `SKILL.md`.

The rules come from building and launching [bayramakacgunkaldi.com](https://bayramakacgunkaldi.com).

## License

[MIT](LICENSE)
