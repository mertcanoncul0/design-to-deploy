# 2. Design

The aim is a site that could only belong to this subject. If you could swap the logo and use it for something else, the direction is not finished.

## Find a direction

Start from the subject's own world: its objects, print, materials, tools and places. A holiday countdown can be a wall calendar. A rent calculator can be a receipt or a ledger. Choose one idea and carry it through type, colour, lines and imagery.

When starting from scratch, build two or three directions as real pages with real content, not mood boards. Make them differ in idea, not only in colour. Say which you recommend and why, then let the user choose.

Avoid the default look: purple gradients, glass cards, a row of three rounded feature boxes, emoji as icons, and centred everything.

## Type

- Two families are usually enough: one with character for headings, one quiet for text. A third needs its own job, such as large numerals.
- Check that the fonts contain every letter of the site's language before choosing them.
- Body text 16 to 18 px, line height about 1.5 to 1.7, 45 to 75 characters per line.
- Large headings can take slightly tighter letter spacing. Beyond about -0.03em, letters start to touch.
- Use one family for all headings of the same kind. Mixing them inside one section looks like a mistake.
- Self-host fonts and use `font-display: swap`.
- Give each web font a local fallback of the same size: an `@font-face` with `src: local("Arial")` plus `size-adjust`, `ascent-override` and `descent-override`. Measure the values in the browser. Otherwise a line can wrap differently before the font loads and the page jumps, most often at 320 px.

## Colour

- One background, one text colour, one accent, and a few quiet tints. Name them by role.
- Text contrast at least 4.5:1, large text and controls at least 3:1. Calculate it.
- Never use colour as the only signal.

## Layout

- Design at 390 px first, then 1440 px, then check 320 and 768.
- Use one spacing scale. Related things sit closer together than unrelated things.
- **Columns side by side need similar lengths.** A two-row list next to a four-row list leaves a hole. Balance the content, change the order, or stack them.
- Do not leave a single word alone on the last line of a heading or intro. Use `text-wrap: balance` for headings and `pretty` for paragraphs, and shorten the text.
- If you offer a dark theme, design it as its own scene: choose its colours, swap the main illustration, and check contrast in both themes.
- In tables, put the unit in the column heading and drop words that repeat in every row. Narrow screens then keep one line per row.
- Touch targets at least 44 px.
- With `repeat(auto-fit, …)`, check wide screens for empty tracks. A fixed column count is often safer.

## Motion and states

- Motion explains a change or stays out. Honour `prefers-reduced-motion`.
- Design hover, focus, active, empty, loading and error states. Keep the focus ring visible.
- A value that updates every second must not be announced every second by a screen reader.

## Imagery

Use images that belong to the idea. Give every image its real size to prevent layout shift, serve WebP or AVIF in more than one width, and write useful alt text. Decorative images get `alt=""`. Check that you may use each image and font.

## Review

Take screenshots and look at them as a visitor would: alignment, holes, orphans, crowded type, things that compete for attention. Fix what you see before showing it. Show the user the page in a browser, ask about the direction, and apply their taste even when it differs from yours.

## When the user rejects a design

Do not repaint the same layout. Write down their exact words, name what felt wrong, and start from a different idea. If other models or agents are available and the user agrees, give two of them the same written brief, the same verified facts and separate folders. Test both results the same way, show them side by side, and recommend one with reasons. The user picks.
