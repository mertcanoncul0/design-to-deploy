# Figma, optional

Use this only when the user wants Figma. Everything here can be done without it.

## Connect

Check whether Figma tools are already available in this agent. If not, tell the user that Figma has an official MCP server and point them to its current setup page for their agent. They approve the connection themselves. Plans have different limits, so check the current ones if a call is refused.

No connection? Ask for exported PNG or SVG frames, or a screenshot plus the font names and colour values.

## From Figma to code

1. Ask for a link to the exact frame, not only the file.
2. Read variables and text styles first: colours, type sizes, spacing, radii. Turn them into CSS custom properties.
3. Read the frame structure and take a screenshot to compare against.
4. Write semantic, responsive HTML and CSS. Treat generated code as a description, not as the result. Fixed widths and absolute positions do not survive a phone.
5. Export real assets. Do not redraw a logo by eye.
6. If there is only a desktop frame, propose a mobile layout and show it.
7. Compare the browser with the frame at the frame's width, then check the other widths.

Point out problems in the design, such as weak contrast or a missing error state, and suggest a fix. Do not change it silently.

## Designing in Figma first

Useful when several people need to comment. Keep it to the key screens: home and one inner page, on mobile and desktop. Move to the browser as soon as the direction is agreed, because real text, real data and real widths show problems a frame hides.

After that, decide which one is the source of truth and write it in the project notes.
