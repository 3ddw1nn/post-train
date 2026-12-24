# Design: Studio

White work area on a light grey frame, near-black buttons, pink for what is selected, and four flat colour blocks. The creator's own photos and videos carry the rest. Tokens live in [app/globals.css](app/globals.css); use the token classes, not hex values.

## Colour

| Token | Value | Use |
|---|---|---|
| `page` | #f5f5f3 | App frame, insets, inputs |
| `surface` | #ffffff | Work area, cards, menus |
| `raised` | #ebebe8 | Hover, quiet selected tab |
| `line` | #e3e3df | Borders |
| `ink` / `muted` | #141414 / #62625e | Text, secondary text |
| `primary` | #141414 | Buttons and switches |
| `text-primary`, `primary-deep` | #b81558 | Links, selected labels |
| `border-primary`, `ring-primary` | #e0246b | Selected outline, focus |
| `block-pink`, `-butter`, `-sky`, `-lilac` | #ff9cc3, #ffd042, #86c5ff, #b8a0ff | Colour blocks |

- **Colour blocks** are for formats, studio templates, text posts and marketing panels. Always flat, always `text-[#141414]`. Never behind forms, tables or settings.
- **Dark areas:** `on-dark`, `bg-stage`, `bg-well` and `bg-black` switch every token inside to its dark value. Used for the footer, code and media editors.
- No lime, neon or mint green. Green only ever means "worked" or "connected".
- Active pill in a tab or segmented control: `bg-ink text-page`.
- Status tints: `bg-X-400/10` with `text-X-300`, always with a label.
- Chart colours are validated for colour blindness against white; see [components/charts.tsx](components/charts.tsx) before changing them.

## Type

Host Grotesk everywhere. Page titles are `text-3xl font-bold`, tightly spaced. Labels are sentence case, not tracked uppercase.

## Shape

Cards 1rem (`.card`), marketing panels `rounded-3xl`. Buttons are pills: `.btn-primary` once per area, `.btn-subtle` for the rest.

## Layout

- **Desktop:** grey sidebar (pages, connected channels, more) beside one white rounded sheet.
- **Phone:** white bottom bar with Home, Calendar, Create, Studio, Menu.
- **Posts are pictures.** Home and the week calendar show each post as a card with its media; text posts show their words on a colour block ([components/post-art.tsx](components/post-art.tsx)).
- Posts and Library are picture galleries with one row of controls above them. No boxed toolbars.
- **Analytics:** the numbers are the tabs for one large chart. All line charts use `LineChart` in [components/charts.tsx](components/charts.tsx), admin included.
- **Settings:** side menu on desktop, scrolling pills on phones, grouped rows inside `.card`.
- **Admin:** same frame as the app. People pages are a list with the selected person beside it ([components/staff-ui.tsx](components/staff-ui.tsx)).
- Anything that scrolls sideways needs `relative`, or `sr-only` text inside it widens the page on phones.
- The calendar opens on the week. On a phone the week is a day-by-day list.

## Motion

Short fades only. Reduced motion is respected.
