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
3. Ask only what you cannot find or sensibly assume. Usually that is:
   - what the site must help a visitor do, and who it is for
   - rich or quiet: many pictures and a blog, or only the tool and the facts
   - colours and sites they like, and what they do not want to see
   - where the design should come from (below)

## Where the design comes from

Offer these once, at the start. None is required.

- **Figma**: the user has a file or wants to design there first. Read [figma.md](references/figma.md).
- **Reference**: the user shares sites or screenshots they like. Take the direction, never copy the work.
- **From scratch**: show two or three clearly different directions and let the user choose.
- **Two designers**: two AI models design the same brief and the user picks the winner. This gave our best result. Read [two-designers.md](references/two-designers.md).

If Figma is not connected, or fails, continue with one of the others. Never block the project on it.

## Stages

Read a reference file only when you reach its stage.

| Stage | Read | Done when its checks pass and |
|---|---|---|
| 1. Plan | [plan.md](references/plan.md) | Every page answers one real question and has one URL |
| 2. Design | [design.md](references/design.md) | The user has seen it in a browser and agreed on the direction |
| 3. Content | [content.md](references/content.md) | Every fact has a source and every page is worth reading by itself |
| 4. Build | [build.md](references/build.md) | Clean build, type check and tests pass, layout holds from 320 px |
| 5. SEO | [seo.md](references/seo.md) | The audit has no errors and you have read every title and description |
| 6. Deploy | [deploy.md](references/deploy.md) | The full review was done first and the live domain passes the same audit |
| 7. Maintain | [maintain.md](references/maintain.md) | The next person or agent can continue from the notes |

For a site where visitors keep something, such as tasks, results or a plan, also read [app.md](references/app.md) before stages 2 and 4.

For a site in Turkish, also read [turkish.md](references/turkish.md) before writing any text.

## Check without being asked

The user should never have to say "did you check the SEO?" or "look at the design again". A stage is finished only when its list in [checks.md](references/checks.md) is done, the problems are fixed and the checks have run again. Read that file at the start of the project and return to it at the end of every stage and after every later change.

`<skill>` is the folder that contains this file. Run the command from the website's project folder, with the production preview running:

```sh
node <skill>/scripts/check.mjs http://localhost:4321
node <skill>/scripts/check.mjs https://example.com
```

It runs the build, types, tests, package vulnerabilities, a search for secrets, the SEO and link audit, every page at four widths with accessibility, large text and scripts off, and Lighthouse. It needs `playwright` and `axe-core` as development dependencies. Results:

- **FAILED**: fix it and run again.
- **REVIEW**: read it, then fix it or tell the user why it is acceptable.
- **NOT RUN**: this check did not pass. Make it run, or report it as not checked.

**Before every deploy, do the full review** in [checks.md](references/checks.md): read every text, look at every page, and open the site on future dates.

```sh
# What will visitors read the day after a holiday, or next year?
node <skill>/scripts/when.mjs http://localhost:4321 2027-01-02,2027-06-01 / /about
```

**After every deploy**, wait until the live site really shows the new version, then check it:

```sh
node <skill>/scripts/live.mjs https://example.com http://localhost:4321
node <skill>/scripts/check.mjs https://example.com
```

Use `scripts/audit.mjs` and `scripts/layout.mjs` alone for a quick look while working.

A command finds what can be counted. It cannot tell you that a page looks unbalanced or that a sentence says nothing. Open `sheet-390.jpg` and `sheet-1440.jpg`, read the list of titles and descriptions, and do the manual list.

## Ask before you act

Get a clear yes before you:

- create a remote repository, push for the first time, or make anything public
- publish a site, push to a branch that publishes by itself, attach a domain, or change DNS or account settings
- spend money or start a trial
- publish a name, email address or other personal detail
- delete or replace work you did not create
- send the project to another AI service

Name the action and the site in the question: "Shall I publish the new texts on example.com?" A yes covers that version, not the next one, unless the user says so.

Repositories start private. Never commit keys, tokens or `.env` files. Do not sign in for the user or ask for a password: tell them where to click.

## Listen to the user

- **Problems you found are yours to fix.** Do not list weak texts or broken details as "not urgent". Fix them before you report.
- **"I don't understand this" is about the page, not about the user.** Visitors will not understand it either. Make it simpler or remove it. If a second version is not understood, the idea is wrong: stop explaining it.
- **Look for the rule behind a complaint.** "Why are you giving advice?" about one page means: remove advice from every page, then write the rule in the project notes.
- **When they return to the first design, take it.** Do not make a design they already like "more mature". New parts follow the chosen design.
- **Do not add big features nobody asked for,** such as a dark theme or an account. Offer them in one sentence.

## Report honestly

End each stage with the short report described in [checks.md](references/checks.md): ready or not, checked, fixed, not checked, needed from the user.

Say what you tested, where, and what you did not test. "Works in headless Chromium at 390 px" is not "works on iPhone". Never promise a ranking, traffic, sitelinks or an indexing date: search engines decide those. Do not invent a schedule either: see [plan.md](references/plan.md).
