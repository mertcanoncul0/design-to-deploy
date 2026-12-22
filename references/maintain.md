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

## Lock a finished version

When the user calls the site finished, run the full check on the live address, then tag that commit, for example `v1.0`, and push the tag. Protect `main` against deletion and force pushes if the GitHub plan allows it. Write in the handoff note that nothing changes without a clear request, and list the few planned updates that are still expected.

## Routine

| When | What |
|---|---|
| After each deploy | `scripts/live.mjs`, then `scripts/check.mjs https://domain`, then use the main tool once |
| After 2 to 3 days | Sitemap status in Search Console |
| After 1 week | Which pages are indexed |
| After 4 weeks, then monthly | Queries, clicks and position by page |
| Before every deploy | The full review in [checks.md](checks.md) |
| Before data expires | Add the next period, recheck every source, run the tests |

## Data that changes on a known day

A monthly rate or a yearly calendar needs a recipe in the handoff note: the exact date and time of the next release, the official page, **which** figure to take when the source lists several, the file to change, how to recalculate it, the tests, and the pages that mention the old value as an example. Name the next date in your final message, and offer to do it that day.

Until the new value is entered, the site says that it is waiting. It never shows the old value as current.

## Improve from evidence

- **Not indexed:** check access, canonical and internal links, then whether the page adds anything new.
- **Shown but not clicked:** compare the real queries with the title and the first answer.
- **Two pages for one query:** merge them or make their purposes different.
- **New query with no page:** add a page only if you have a distinct answer.

Compare whole weeks, and remember seasons. Change one thing at a time and note the date. Seven days without data on a new site is normal.

## If something breaks

Restore the last good version first, investigate second. If a published figure is wrong, hide or correct it immediately, then tell the user what was wrong, since when, and who may have seen it.
