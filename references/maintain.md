# 7. Maintain

## Handoff note

Keep one file in the project, such as `HANDOFF.md`, that lets someone continue without this conversation:

- what the site does and its live address
- decisions and the reason, including what the user rejected
- where data, pages, styles and tests are
- commands to run, test and publish
- settings that exist only in a dashboard
- what was tested, when, and what was not
- open work, with dates for data that will expire

Update it when something changes, not at the end.

## Routine

| When | What |
|---|---|
| After each deploy | Open the site, run `scripts/check.mjs https://domain` |
| After 2 to 3 days | Sitemap status in Search Console |
| After 1 week | Which pages are indexed |
| After 4 weeks, then monthly | Queries, clicks and position by page |
| Before every deploy | The full review in [checks.md](checks.md) |
| Before data expires | Add the next period, recheck every source, run the tests |

## Improve from evidence

- **Not indexed:** check access, canonical and internal links, then whether the page adds anything new.
- **Shown but not clicked:** compare the real queries with the title and the first answer.
- **Two pages for one query:** merge them or make their purposes different.
- **New query with no page:** add a page only if you have a distinct answer.

Compare whole weeks, and remember seasons. Change one thing at a time and note the date. Seven days without data on a new site is normal.

## If something breaks

Restore the last good version first, investigate second. If a published figure is wrong, hide or correct it immediately, then tell the user what was wrong, since when, and who may have seen it.
