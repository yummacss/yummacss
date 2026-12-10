---
name: stylecent
description: Write Stylecent classes correctly. Use when a project depends on `stylecent`, has a `stylecent.config.mjs`, or uses classes such as `d:f`, `p:4`, `bg:indigo-7` or `h:bg:red`. Triggers on "Stylecent", "stylecent", "style this with Stylecent", "stylecent lint", and on editing `className` in a project that styles with Stylecent.
license: MIT
---

# Stylecent

Stylecent is an atomic CSS framework whose classes are property initials and value initials: `d:f` is `display: flex`.

## Read the live rules first

The rules change with each release, so fetch them before writing classes:

- `https://www.stylecentcss.com/agents.md`: the syntax, every value scale, the breakpoints and states.
- `https://www.stylecentcss.com/docs/<css-property>.md`: one utility, named after its CSS property, for example `https://www.stylecentcss.com/docs/justify-content.md`.
- `https://www.stylecentcss.com/llms.txt`: the index of every page.

If they cannot be fetched, the rules below hold for every 1.x release.

## Syntax

- A class is property initials, a colon, value initials: `d:f` is `display: flex`, `jc:sb` is `justify-content: space-between`.
- Scales keep their number: `p:4` is `padding: 1rem`, one step being 0.25rem. Sizes and weights use their names and numbers: `fs:lg`, `fw:600`. `none` and `auto` stay whole: `d:none`.
- Variants come first, each followed by a colon, and stack: `h:bg:indigo-7` on hover, `@md:d:f` from the md breakpoint, `@sm:h:bg:red`, `b::c:indigo` on `::before`.
- Opacity follows a slash: `bg:red-5/50`. A negative value takes a minus after the colon: `ml:-4`.
- There are no arbitrary values: `w:37px` is not a class. A value off the scale is a CSS function with no spaces: `max-h:calc(100dvh-5rem)`, `w:var(--width)`.
- Colors have a base and twelve shades, `1` to `6` lighter and `7` to `12` darker: `bg:indigo`, `bg:indigo-2`, `c:slate-10`.
- There is no dash between property and value: `d:f` and `p:4`, never `d-f` or `p-4`.

## The config

`stylecent.config.mjs` holds what a project adds under `theme`: colors, breakpoints, fonts, states such as `opening:`, easings for `ttf:` and `atf:`, and keyframes for `an:`. Read it before using a name the live rules do not list.

## Check

Run `npx stylecent lint` after editing classes. It lists every class Stylecent does not generate, with the closest one that does. Use the suggestion, and do not keep a class it reports.
