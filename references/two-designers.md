# Let two designers compete

Two models that get the same brief give the user a real choice, and a stronger site than one model repainting its own idea. Use this when the user wants something special, dislikes a design, or asks for it. It needs a second agent on the computer, such as Codex or Antigravity. Without one, build two different directions yourself.

It uses the user's other subscriptions and sends the brief to another company. Say so and ask first. Leave names, email addresses, keys and private plans out of the brief.

## What we have seen

For a rent calculator with a blog, Astra (GPT-6.3) and Neon (Gemini 4) got the same brief at the same reasoning level. Astra won clearly and the user agreed. If both are available, include Astra. On a second project, a student site, Astra worked alone and the user kept its first draft, even after seeing a calmer second one made to look "less childish". Two projects are a hint, not a ranking: models change, so judge the pages and not the names.

What made the winner better is worth copying, whoever designs:

- **A place, not an object.** Its idea was a seaside neighbourhood: houses, a ferry, tea, a cat in a window. A place gives a picture for every page. The rejected idea was a single receipt. It was clever, but it stayed cold and looked like a form.
- **Pictures by one hand.** The same palette, light, shapes and grain in every drawing.
- **The tool was usable on the first phone screen.** The other design pushed it below a coloured box.
- **Finished pages.** All six articles existed. The other design wrote one and summarised five.

## The brief

Write one file and give both an identical copy, in the user's language:

1. The job of the site in one sentence, and who visits.
2. **The user's own words** about what they want and dislike. Describe a rejected design and say "do not resemble this".
3. The exact pages and files to deliver. Real pages: home, a list, one full article, one page with data.
4. What the home page contains, in order.
5. **Checked facts, with the rule: no other number, date or legal claim.** No invented reviews, users, logos or awards.
6. Ready code for the calculation, marked "do not change". The contest is about design, not arithmetic.
7. Quality rules from [design.md](design.md): one idea, contrast, four widths, keyboard, no template look.
8. "Do not ask questions, decide yourself. Write only in this folder. Reread your files before you finish."

## Run it

- One folder each, with write access to that folder only. Neither sees the other's work.
- Same reasoning level, started at the same time, in the background.
- Read the current `--help` first, because options change. This form worked for Codex:

```sh
codex exec -m <model> -s workspace-write --skip-git-repo-check -C <folder> "Read BRIEF.md and complete the task."
```

For Antigravity, use its sandbox and a settings file that allows reading and writing in that folder only. Try it with a tiny file task before the real one.

## Judge

1. Test both the same way: `scripts/layout.mjs`, the same inputs in both tools, a wrong input, and every number against the brief.
2. Look at the same pages at 390 and 1440 px.
3. Open both for the user. Give a short table: idea, pictures, first phone screen, content, weak points. Recommend one with the reason. **The user picks.**

## After the choice

- Keep both drafts in the project and note who won and why.
- Move the design into the real site by hand: tested calculation, checked data, structure, accessibility. A draft is not production code.
- Ask the winner for the remaining pictures, so that they match. Give it its own earlier files, the exact list, the size of each and the rules: no text in pictures, valid files, small size, nothing floating. Look at every picture.
- Take a good idea from the loser if the user liked it.
