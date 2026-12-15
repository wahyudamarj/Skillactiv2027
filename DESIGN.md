# Skillactiv: design system (Home v3 · Biru Nusantara)

Direction (chosen 2026-12-15): **Biru Nusantara**. Professional navy you can trust, lifted with sunshine yellow so it feels happy. Light pages, real photos of our own sessions, services as soft felt models, and the SA mark assembling in 3D at the very end.

Design read: studio site for people who buy training (HR, L&D, campus and school leads, BUMN and government) in Indonesia, bilingual EN/ID.
Dial: **ENERGY 2 / RHYTHM 3 / MOTION 2**.

All tokens live in `:root` at the top of `style.css`. There is one theme; pages use the token names, never raw values.

## Color

| Token | Value | Role |
|---|---|---|
| `--bg` | `#F7F9FF` | Page background |
| `--bg-alt` | `#EEF2FC` | Sessions wall background |
| `--surface` | `#FFFFFF` | Photo frames and photo labels |
| `--rule` | `rgba(20,28,61,.12)` | Hairlines: section heads, lists, header on scroll |
| `--text` | `#141C3D` | Headings and strong text |
| `--body` | `#3E4766` | Body text on light |
| `--muted` | `#5A6283` | Meta text on light |
| `--primary` | `#1E2F7A` | Buttons, active language pill, header logo, navy sections |
| `--primary-hover` / `--link` | `#2D49C4` | Button hover, text links, section-label stroke and photo-label dot on light, focus ring on light |
| `--accent` | `#FFCF3F` | Highlighter, fabric tags and ticks on navy, figures, closing button, focus ring on navy. Never as a line, dot or text on a light background |
| `--hl-2`, `--hl-3` | `#A9C0FF`, `#8FE0C0` | Second and third highlight in the Topics sentence |
| `--s-bg` | `#1E2F7A` | Services: felt models on navy, yellow fabric tags |
| `--x-bg` | `#1E2F7A` | Experience rows |
| `--c-bg` | `#141C3D` | Closing section with the 3D logo |
| `--f-bg` | `#0E1430` | Footer |

Felt models: light blue `#6F8BFF`, yellow `#FFCF3F`, white `#FFFFFF`, deep navy `#141C3D`. 3D logo: cap `#7B95FF`, side `#2D49C4`.

### Contrast (checked 2026-12-15)

Rule: text at least 4.5:1, and every line, dot, shape and 3D object at least 3:1 against what sits behind it.

| Pair | Ratio |
|---|---|
| Heading `#141C3D` on page | 15.8 |
| Body `#3E4766` on page / on sessions tint | 8.7 / 8.2 |
| Meta `#5A6283` on page / on sessions tint | 5.7 / 5.3 |
| Section number `#2D49C4` on light / yellow on navy | 7.0 / 8.2 |
| Active language underline `#2D49C4` | 7.0 |
| Link `#2D49C4` on page | 7.0 |
| White on navy button / on hover blue | 12.1 / 7.3 |
| Text on yellow / blue / mint highlight | 12.1 / 9.2 / 10.8 |
| Navy text on yellow tag or button | 11.3 |
| Body `#D2DAF7` on navy, meta `#A9B4E0` on navy | 8.7 / 5.9 |
| Yellow figures and tags on navy | 8.2 |
| Footer text / meta | 11.9 / 6.2 |
| Blue label stroke and dot on light | 7.0 / 7.3 |
| Light-blue felt `#6F8BFF` on navy services | 3.9 |
| Logo cap `#7B95FF` on closing navy (the side faces are darker on purpose, for depth) | 6.0 |

Fixed in this pass: yellow strokes and dots on light (1.4:1), white felt on light blue (1.2:1) and the blue logo on navy (2.3:1) were too faint, so services moved to navy and the logo got lighter.

## Typography

- **Plus Jakarta Sans** variable (300–800) for everything (designed in Indonesia, by Tokotype). Headings SemiBold 600 with tight tracking (−0.04 to −0.045em); the approach statement Medium 500; body 400; UI 600. Weight 800 is no longer used: large and calm reads as more senior than heavy and loud.
- Scale (desktop): 92 hero / 58 h2 / 48 statement and figures / 26 / 21 / 17 body / 14 meta. Body never below 16px, lines 56–70ch.
- Numbers use tabular figures. Apostrophes are typographic (’).
- Section labels: a two-digit index (01, 02 …) in blue (yellow on navy) and the name in 14px 600. No uppercase eyebrows, no serif, no italics.

## Spacing and layout

- 8-based scale: 8, 16, 24, 32, 48, 64, 96, 144.
- 12 columns, 24px gutter, 56px side margin (20px on phones), max content 1320px. Section padding 136px desktop, 88px phone.
- Every section opens with the same **section head**: a 1px hairline, the numbered label in columns 1–3, the heading (and lede) in columns 4–12. On tablet and phone the label sits above the heading.
- Rhythm: light hero → light statement → navy felt services → light topics → blue-tint sessions wall → navy experience → light samples → deep navy close with the 3D logo. Founder bios live on About, not Home.

## Shape and depth

- Radius: 12px photos, 8px photo labels and thumbnails, 6px fabric tags, 999px buttons.
- One shadow for photos: a 1px hairline ring plus a long, soft drop (`--shadow`). Structure comes from hairlines, not from cards or boxes.
- No tilt, no glass, no glow, no gradients on surfaces.

## Components

- **Primary button**: navy pill, white label, arrow that slides 4px on hover; hover brighter blue. On the closing navy, the button is yellow. One per view.
- **Text link**: the secondary action next to a button (hero: "See sessions we taught"). Underlined, turns blue on hover.
- **Header**: logo, nav with soft hover fill, EN/ID as text with an underline on the active one, compact navy "Book a call" pill. A hairline appears once you scroll.
- **Hero facts**: three plain facts under a hairline at the bottom of the hero (languages, format, length). No numbers that need a source.
- **Photo label**: white pill pinned to the photo corner with a blue dot. States a fact about the session. On phones it sits under the photo.
- **Highlighter**: yellow bar behind the lower half of key words, swiped in once.
- **Fabric tag**: yellow label with navy text and a dashed stitch line, names each felt model.
- **Rows** (experience, programs, service lists, topic lists): hairline-separated rows instead of cards.
- **Footer**: brand with one line about the studio, "On this page" links, contact column, then a hairline and the copyright.

## Imagery

- Only our own photos and the session videos we taught. No stock, no AI portraits, no partner logos.
- The felt models and the felt SA mark are the only illustrations.

## Motion

- Highlighter swipes once (it may wrap onto two lines on phones) on load (hero) or when it scrolls into view (topics).
- The approach statement lights up word by word with scroll (no pin).
- Felt models drop onto the table when services come into view; hovering or focusing a service lifts its model.
- At the end, the four pieces of the SA mark fly in and assemble as the page reaches the bottom; the pointer tilts the finished mark a little.
- Everything is static under `prefers-reduced-motion`.

## Copy

- Plain, specific, first person plural. Indonesian uses natural spoken forms ("nggak", "bareng", "beneran").
- No em dashes, no "not X but Y", no unsourced numbers. Every figure comes from Damar's CV.
- Check new copy with `no-ai-slop` (EN) and `humanizer-indonesia` (ID).
