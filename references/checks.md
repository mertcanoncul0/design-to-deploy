# Checks for every stage

These are your job, not the user's. Run them without being asked, fix what you find, run them again, and only then show the work. If the user has to ask "did you check the SEO?", this file was not followed.

## The loop

1. Finish the stage.
2. Run the automatic checks that apply. From stage 4 on, that is `scripts/check.mjs`.
3. Do the manual list of the stage below.
4. Fix everything that is yours to fix. Ask only about facts, taste, money and publishing.
5. Run the checks again. A fix can break something else.
6. Report as described at the end.

A change after the last check makes that check out of date. Even a colour or one sentence means another run.

## 1. Plan

- Every page has one question, one address and one source. No two pages answer the same question.
- Someone will update everything that can go stale, and the site has an answer for the day they are late.
- The top search results were opened, and there is a written reason to choose this site.

## 2. Design

- The name could not be swapped for another subject's. If it could, the idea is too general.
- The user was asked how rich the site should be and which colours they like, before the first draft.
- The main tool is on the first phone screen. All pictures look drawn by one hand.
- Real text and numbers are in place, including the longest title and the largest amount.
- 320, 390, 768 and 1440 px were looked at. No holes beside short columns, no lonely words, no heading touching a picture, no doubled lines, no label wrapping in a button.
- Every state exists: empty, wrong input, loading, nothing found, success.
- Contrast is calculated. The font contains every letter of the language and has a fallback of the same width.
- Print looks sensible if a visitor may print the page.

## 3. Content

- Read every page from top to bottom, as a visitor. The answer is in the first sentence.
- Every number, date and rule was compared with its source again, after the text was finished. Examples were recalculated.
- Say which source could not be opened and which text needs an expert.
- Titles, buttons, error messages and alt texts use the same voice as the pages.
- No advice or planning on an information page. No total or comparison that needs explaining.
- For legal and money topics: is a duty, a deadline or a penalty missing?
- No sentence that would fit any website. No invented people, reviews or experience.
- The about page says who is behind the site and how to report a mistake. The privacy page matches what the code really stores and sends.

## 4. Build

- `scripts/check.mjs` passes.
- Go through the main task as a visitor: normal value, empty, zero, very large, wrong format, last available date, the day after it.
- Values in tests differ from the example on the page, and the expected results were worked out separately.
- Use the keyboard only: everything can be reached, the focus is visible, the order makes sense, menus and dialogs close with Escape.
- If visitors keep records on the site, test it full and empty, with every list and calendar opened. See the last section of [app.md](app.md).
- Every button does what it says. Test copy, share, download, print and calendar files by looking at the result.
- Each bug found by eye gets an automatic test.

## 5. SEO

- `scripts/check.mjs` passes. Warnings are fixed or explained, never ignored.
- Read all titles, descriptions and h1 headings in one list. Each says something only that page can say, and nothing sounds like a template. A one-word h1 such as "Blog" is a missed chance.
- Search for the three most important questions and compare your title and first answer with the current results.
- Every important page is linked from the text of another page, not only from the footer.
- Open two sharing images and look at them.
- Generated values in titles, such as a month or a rate, will change by themselves with the data.

## Full review before every deploy

Required before the first deploy and before every later one that touches content, data, design or code. A site that is already live gets the same review the first time you work on it. Passing scripts are the start of this review, not the end.

1. **Run** `scripts/check.mjs` on the production build.
2. **Read all of it.** Every page's text, title, description, error message, table and small print, in one go. Reading page by page over several days hides contradictions. Look for:
   - filler: sentences that say nothing about this subject. The most visited pages must be the best ones, so check those first
   - two ways of addressing the reader on one site
   - facts, names and numbers that differ between pages
   - instructions about how to use the page where the visitor wanted an answer
   - advice and plans where the visitor wanted a fact

   Fix what you find now, on every page that has it. Do not hand the user a list of weak pages.
3. **Move the clock.** Run `scripts/when.mjs` for tomorrow, the day after each important date, the last day of the data and the first day of the next year. A page that answers "how long until" must never end at "this date has passed". Check titles and descriptions too: they change only when the site is built again.
4. **Look** at both contact sheets and open the home page, the most important inner page and the last changed page in full size.
5. **Do** the main task once by hand on a narrow screen.
6. **Check sources again** for anything that was "not published yet" the last time. It may be available now.
7. **Fix, then repeat step 1.** For a very small change, such as one corrected word, step 1 and a look at that page are enough.
8. **Tell the user what changed** since the live version, mark the text they should read themselves, and then ask for permission to publish.

## 6. Deploy

- The full review above is done for exactly this version.
- Before the first push: no secrets, no personal paths, no build output, an email address the user agreed to publish.
- The host uses the same Node version, the project name matches the configuration, and the test address is off.
- After each deploy, run `scripts/live.mjs`, then `scripts/check.mjs https://domain`. A green build is not a check.
- The main tool was used on the live address with new values.
- After the first deploy, the user got the domain settings and Search Console steps, and the audit ran again when they were done.
- http, `www`, a trailing slash and a missing page were tried on the live domain. On a domain that had a site before, so was every old address.

## 7. Maintain

- The handoff note matches what is live now.
- Dates on which data expires are written down, with the steps for that day, and the user was told the next date.
- What the user rejected is written down with the reason, so that nobody brings it back.

## Report

Short, in the user's language, in this order:

1. **Ready or not**, in one sentence.
2. **Checked:** what was run, on how many pages.
3. **Found and fixed.**
4. **Not checked,** and why. Real phones, Safari, a screen reader and expert review usually belong here.
5. **Needed from the user,** each as one exact step.

Never write "perfect" or "everything is checked". List what was done. If a check could not run, it did not pass.
