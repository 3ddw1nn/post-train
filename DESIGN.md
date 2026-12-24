# Design: The Green Room

Dark, visibly green surfaces; one vivid green for action. Tokens live in [app/globals.css](app/globals.css); use the token classes, not hex values.

## Colour

| Token | Value | Use |
|---|---|---|
| `page` | #0c2218 | App background |
| `well` | #07160f | Inputs, code |
| `surface` | #143024 | Cards, sidebar |
| `raised` | #1e4233 | Hover, selected secondary tab |
| `stage` | #12482d | Featured panels |
| `line` | #2c5544 | Borders |
| `ink` / `muted` | #ecf6ef / #a3c0b0 | Text |
| `primary` | #52e36a | Primary action, live state, selection |
| `primary-contrast` | #05210f | Text on `primary` |
| `primary-deep` | #84ee95 | Green text and links on dark |
| `primary-soft` | #1a4c31 | Quiet green fill, active nav item |

- Never put white text on `primary`.
- Active pill in a tab or segmented control: `bg-ink text-page`.
- Status tints: `bg-X-400/10` with `text-X-300`, always with a label.
- Chart colours are validated for colour blindness against `surface`; see [components/charts.tsx](components/charts.tsx) before changing either.

## Type

Funnel Display (`font-display`) for headings, Funnel Sans for everything else. Page titles are `text-3xl font-bold`. Labels are sentence case, not tracked uppercase.

## Shape

Cards 1.25rem (`.card`). Buttons are pills: `.btn-primary` once per area, `.btn-subtle` for the rest, `.btn-dark` for the inverted emphasis. Media keeps its real aspect ratio.

## Layout

Desktop: grouped sidebar. Phone: bottom bar with Home, Calendar, Create, Studio, Menu; the rest is in the menu drawer.

## Motion

Short fades only inside the app. The hero reframe is the one showpiece. Reduced motion is respected.
