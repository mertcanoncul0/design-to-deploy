---
name: design-to-deploy
description: Design, write, build, optimise and publish a complete website, from first idea to a live domain, using free hosting. Use when the user wants to create a new website, landing page, blog, calculator or content site, redesign one, improve its SEO, or put it online. Covers planning, distinctive visual design (Figma optional), content, Astro code, testing, technical SEO, GitHub, Cloudflare, custom domains and Search Console. Can also be used for a single stage, such as only an SEO audit or only a deployment.
---

# Design to deploy

Take a website from an idea to a live, tested, findable page. Hosting costs nothing on typical free plans. A custom domain is optional and is the only thing the user normally pays for.

Talk to the user in their language. Many users are not developers: explain a decision by what it changes for them, and give exact click paths for anything they must do in a dashboard.

## Start here

1. Look before asking. Read the project folder, handoff notes, plans, git status and any live version.
2. Decide which stage the work is in. For an existing site, start at the stage that is actually needed. Do not rebuild what works.
3. Ask only what you cannot find or sensibly assume. Usually that is: what the site must help a visitor do, who it is for, and where the design should come from (below).

## Where the design comes from

Offer these once, at the start. None is required.

- **Figma**: the user has a file or wants to design there first. Read [figma.md](references/figma.md).
- **Reference**: the user shares sites or screenshots they like. Take the direction, never copy the work.
- **From scratch**: show two or three clearly different directions and let the user choose.

If Figma is not connected, or fails, continue with one of the other two. Never block the project on it.

## Stages

Read a reference file only when you reach its stage.

| Stage | Read | Done when |
|---|---|---|
| 1. Plan | [plan.md](references/plan.md) | Every page answers one real question and has one URL |
| 2. Design | [design.md](references/design.md) | The user has seen it in a browser and agreed on the direction |
| 3. Content | [content.md](references/content.md) | Every fact has a source and every page is worth reading by itself |
| 4. Build | [build.md](references/build.md) | Clean build, type check and tests pass, layout holds from 320 px |
| 5. SEO | [seo.md](references/seo.md) | The audit has no errors and you have read every title and description |
| 6. Deploy | [deploy.md](references/deploy.md) | The live domain passes the same audit |
| 7. Maintain | [maintain.md](references/maintain.md) | The next person or agent can continue from the notes |

For a site in Turkish, also read [turkish.md](references/turkish.md) before writing any text.

## Checks you can run

`<skill>` is the folder that contains this file. Run the commands from the website's project folder.

```sh
# Pages, titles, descriptions, headings, links, anchors, structured data, 404.
# With an https address it also checks redirects, www and old TLS versions.
node <skill>/scripts/audit.mjs https://example.com
node <skill>/scripts/audit.mjs http://localhost:4321

# Overflow, browser errors and layout shift at several widths, plus screenshots.
# Needs Playwright in the project.
node <skill>/scripts/layout.mjs http://localhost:4321 / /about
```

A script finds what can be counted. It cannot tell you that a page looks unbalanced or that a sentence says nothing. Open the screenshots and read the text.

## Ask before you act

Get a clear yes before you:

- create a remote repository, push for the first time, or make anything public
- publish a site, attach a domain, or change DNS or account settings
- spend money or start a trial
- publish a name, email address or other personal detail
- delete or replace work you did not create

Repositories start private. Never commit keys, tokens or `.env` files. Do not sign in for the user or ask for a password: tell them where to click.

## Report honestly

Say what you tested, where, and what you did not test. "Works in headless Chromium at 390 px" is not "works on iPhone". Never promise a ranking, traffic, sitelinks or an indexing date: search engines decide those.
