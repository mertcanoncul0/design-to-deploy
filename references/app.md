# Sites with a personal area

Read this when visitors keep something on the site: tasks, results, a plan, a game score. These lessons come from a student site with homework, exam results, a weekly plan, a study timer and six small games.

## Start without accounts

Keep the records in the visitor's own browser. Everything works at once, nothing has to be stored on a server, and the site stays static. Say it on the page and on the privacy page: the records live in this browser and disappear when its data is cleared.

- Offer "download as a file", "load from a file" and "delete everything". That is how records move to another device.
- Check a loaded file completely before anything is replaced. A file from an older version must still open, so give every new field a default value.
- Read the storage again just before each write. Otherwise two open tabs overwrite each other. Listen to the `storage` event and refresh the screen.
- Escape everything the visitor typed when you put it into the page. Try a name such as `<b>"x"`.
- A timer stores its start time, not its ticks. Split a session that passes midnight, and limit one that was forgotten.
- Catch the error when storage is blocked or full, and tell the visitor.

## What accounts add

Offer accounts in one sentence, as a later release. Before the user decides, explain all four:

1. **What they gain:** the same records on every device, and nothing lost when the browser is cleared.
2. **What runs:** server code only for sign-in and sync. Pages stay static and fast.
3. **What it costs:** usually nothing at first. Check the current limits of the plan.
4. **What they take on:** personal data of other people. That means a legal text, account deletion, and extra rules when visitors are under 18. This is the heavy part, not the code.

Store as little as possible, for example only the provider's account number. Merge the local records into the account and never drop one silently. Use without an account stays.

## Controls that belong to the design

The browser's own dropdown, date field, time field and `confirm()` window look foreign in a designed page. The user noticed this first. In a tool that people open every day, build one small shared set and use it on every page.

- **Keep the real field underneath.** The `<select>` or a hidden input still holds the value, so forms and scripts keep working. Update the visible button when code changes the value.
- **List:** arrow keys, Home, End, typing the first letters, Enter, Escape. Mark the current choice with a tick as well as a colour.
- **Calendar:** the site's language and first day of the week, today marked, quick choices such as "Today" and "Tomorrow", arrow keys and Page Up and Down. Block days that make no sense, such as a result in the future.
- **Phone:** the same control opens as a sheet from the bottom edge, with a title and large targets. On a wide screen it opens beside its button, upwards when there is no room below.
- **Undo beats "are you sure?"** for one deleted item. Keep the question for loading over or deleting everything, and focus the safe button.
- One height, one corner radius and one gap for all fields, buttons and lists.
- The `popover` attribute gives the top layer, Escape and closing on an outside click without extra code.

## Screens that feel finished

- The first screen answers "what do I do today?" with a real overview, not a row of equal boxes.
- **Design the empty state first.** Every new visitor sees it. Give it one clear next step, and check that no card is stretched to fill a hole.
- Group a list by what matters, such as late, today, this week, later. A plain date order makes people calculate.
- A week is seven columns on a wide screen and one day at a time on a phone.
- Draw charts at their real pixel width, so that labels stay readable on a phone. Show the value of each point on touch.
- A colour for a category always comes with its name.
- Give every subject its own picture. A calendar beside "Physics" looks careless.
- Hide an entry form behind one button once there are records. Two similar day pickers on one screen confuse people.

## Daily content and games

- Count daily items from one fixed start date in the site's time zone. After launch, only add to the end of the list. A new order changes everyone's puzzle.
- Prepare enough items for months and note the date on which they run out.
- Use your own names, colours and look. A game idea is free, another game's name and appearance are not.
- No pressure on young visitors: no "you will lose your streak", no public ranking, no invented numbers of users.

## Offline

A small service worker can keep the personal area usable without a connection. Try it with the network switched off, in a real browser. If saved files are not found, look at the `Vary` header: `ignoreVary: true` in the cache lookup solved it for us.

## Test it like a person

Fill the area with realistic records, including one very long name, and then:

- open every tab at 320, 390, 768, 1024 and 1280 px, and **open every list, calendar and clock in it**. Look for boxes that leave the screen, cut words and accessibility errors
- do the main task with the keyboard only
- delete, undo, reload, save to a file, delete everything, load the file again
- repeat the look with no records at all

`scripts/layout.mjs` sees only the closed, empty page, so put these steps into the project's own browser test.
