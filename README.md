# design-to-deploy

An agent skill that takes a website from idea to a live address: planning, design, content, code, SEO, free hosting and maintenance. Works with Claude Code, Codex and Antigravity.

- **Distinctive design.** Start from Figma, from sites you like, or from scratch. Figma is optional.
- **Real checks.** Two scripts test links, titles, redirects, structured data and layout.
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

The scripts also work alone. They need Node 22 or later, and `layout.mjs` needs Playwright in the current project.

```sh
node scripts/audit.mjs https://example.com --list
node scripts/layout.mjs http://localhost:4321 / /about
```

## How it works

The skill is a set of instructions for an AI agent, not a program or a template. The agent reads `SKILL.md`, works out which stage your site is in, and opens only the guide for that stage. It asks before it publishes anything, changes DNS or spends money.

## Files

| Path | Purpose |
|---|---|
| `SKILL.md` | Entry point: stages, checks, and what needs your approval |
| `references/plan.md` | Which pages to make and which questions they answer |
| `references/design.md` | A distinctive look: type, colour, layout, motion, images |
| `references/figma.md` | Working with Figma. Optional |
| `references/content.md` | Clear writing and checked facts |
| `references/build.md` | Astro, data, time zones and tests |
| `references/seo.md` | Titles, descriptions, sitemap, structured data, speed |
| `references/deploy.md` | GitHub, Cloudflare, domain and Search Console |
| `references/maintain.md` | Handoff notes and routine checks |
| `references/turkish.md` | Spelling, dates, numbers and sources for Turkish sites. Written in Turkish and read only when the site is in Turkish |
| `scripts/audit.mjs` | Checks titles, links, anchors, structured data, 404 and redirects |
| `scripts/layout.mjs` | Checks overflow and layout shift at four widths and takes screenshots |
| `assets/astro-cloudflare/` | Starter configuration for Astro and Cloudflare Workers |
| `install.sh`, `install.ps1` | Link the skill into Claude Code, Codex and Antigravity |

Sites can be in any language. To support another one in more detail, add a file like `references/turkish.md` and mention it in `SKILL.md`.

The rules come from building and launching [bayramakacgunkaldi.com](https://bayramakacgunkaldi.com).

## License

[MIT](LICENSE)
