# Design tokens (public site)

Read from the Figma file on 2026-12-01. The file has **no published colour
or text styles**; the values below were counted from the frames themselves
(Landing page `1227:4846`, Courses `1227:8148`, Course single page
`1227:8209`). The code keeps them as CSS variables in
`client/src/features/landing/landing.css` (`--l-*`).

## Colour

| Role                 | Figma value                                     | In code (light / dark)              |
| -------------------- | ----------------------------------------------- | ----------------------------------- |
| Brand blue           | `#3b81f4`                                       | `--l-blue` `#3b82f6` / `#4c8df8`    |
| Dark page background | `#0d1017`                                       | `--l-bg` dark `#0b111d`             |
| Dark surface (cards) | `#1c232c`                                       | `--l-surface` dark `#121a29`        |
| Dark line            | `#2f3641`                                       | `--l-line` dark `#1f2a3c`           |
| Light line / text    | `#e0e3e6`                                       | `--l-line` light `#eaecf0`          |
| Rating star          | `#fcb823`                                       | not used (no ratings data)          |
| Category chips       | green, orange, violet `#5022d6`, pink `#c14ef3` | `chipColor()` in `course-format.ts` |

## Type

All Inter (a few Poppins labels in illustrations). In code:
`@fontsource-variable/inter`.

| Use                 | Figma                        |
| ------------------- | ---------------------------- |
| Page title          | Inter Bold 48/60             |
| Card title, price   | Inter Bold 20                |
| Nav, buttons, chips | Inter Medium 15–16           |
| Body, card text     | Inter Medium / Regular 14/20 |

## Spacing

- Frame width 1920, content container **1280** wide (x = 320 … 1600).
  Code: `max-w-[1280px]` with `px-5 md:px-8`.
- Header 105 px tall in the frame (76 px in code).
- Variables in the file: radius 8 and 12, spacing scale 4, 8, 12, 16, 20,
  24, 32.
- Mobile frames are 430 wide.
