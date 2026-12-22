# 4. Build

## Default stack

For content sites, small tools and landing pages: **Astro, TypeScript, static output**. Pages arrive as finished HTML, so they are fast, cheap to host and readable by search engines. Keep a working existing stack unless there is a real reason to move.

Starter configuration is in `assets/astro-cloudflare/`. Copy it, then replace `example.com` and `example-com`.

Check the current documentation for versions and options before you rely on them. Do not write them from memory.

## Structure

- Data in one typed module. Pages, structured data, search and calendar files all read from it. A date typed in two places will eventually disagree.
- Guides as Markdown files named after the URL.
- One layout that owns title, description, canonical, sharing tags and footer.
- Fail the build when a page has no title, description or source. Do not substitute a generic text.

## JavaScript

Send the answer in the HTML and use JavaScript to improve it. With scripts disabled, the main fact must still be readable.

Whatever the browser recalculates on load, calculate the same way at build time. Otherwise the page jumps when the script runs. Remember that build-time values age: the browser must still correct them.

## Dates, numbers and money

- Name the time zone in the code. Test just before and after midnight, with the machine set to a different zone.
- Test the day after each date and the last day of the data with `scripts/when.mjs`. What does the page show when nothing is left? A yearly event can continue with next year's date as soon as an official source has published it.
- Use decimal-safe arithmetic for money and round in one place.
- Accept the number format of the user's country, and ask again when an input is ambiguous.

## Tests

1. **Unit tests** for rules: dates, calculations, edge cases.
2. **Type check and production build.**
3. **Browser test** on the production build: main flows, downloads, search, menu, keyboard.
4. **Everything together** with `scripts/check.mjs`: layout at four widths, accessibility, enlarged text, scripts off, links, speed.
5. **Your own eyes** on the screenshots.

Test a calculator with values that are **not** the example on the page, and work out the expected results yourself first. Typing the amount that is already there proves nothing. Change every control at least once: amount, period, own rate, wrong input.

When you fix something the tests missed, add a check for it.

Split a slow test run into independent parts and run them side by side.

Chromium is not Safari. Say so, and ask the user to open the site on their own phone.

## Git

Commit in small, working steps with messages that say what changed for the visitor. Pin the Node version in a file so the host builds with the same one. Ignore build output, tool caches and `.env*`.

## Small traps

- Astro can drop the space after an inline tag when the text continues on the next line. Write `{" "}` there, and search the built HTML for a closing `</a>` or `</strong>` followed directly by a letter.
- A click handler that replaces the icon inside its button breaks `button.contains(event.target)`, because the old icon has left the page. A menu then closes the moment it opens. Use `event.composedPath().includes(button)`.
- Two parts of a site can pick the same short class name. Give new parts specific names, and look at the older pages again after adding styles.
- A component used in both a wide and a narrow column needs container queries, not screen widths.
- Browser test tools may not send a key event for letters outside English. Send the event yourself for those keys.
- A test that reads a value directly after a click can fail only on a busy computer. Wait for the value.
- Georgia is missing on many Android phones. Gelasio has the same letter widths, so `local("Georgia Bold")` followed by a self-hosted Gelasio file keeps the layout steady and costs nothing where Georgia exists.
- Checklists and theme choices may be kept in the visitor's own browser. Say so on the privacy page and offer a way to clear them.
