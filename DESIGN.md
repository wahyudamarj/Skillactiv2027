# Skillactiv: design system (Home v3 · Kobalt & Persimmon)

Direction (chosen 2026-12-15): **Kobalt & Persimmon**. A warm off-white page (in the spirit of Pantone 2026 Cloud Dancer), a confident cobalt for actions and the services section, and persimmon orange as the one warm accent. Ink black carries Experience, the close and the footer. It replaced Biru Nusantara, which the founder found too basic.

Design read: studio site for people who buy training (HR, L&D, campus and school leads, BUMN and government) in Indonesia, bilingual EN/ID.
Dial: **ENERGY 2 / RHYTHM 3 / MOTION 3**.

All tokens live in `:root` at the top of `style.css`. There is one theme; pages use the token names, never raw values.

## Color

| Token | Value | Role |
|---|---|---|
| `--bg` | `#F7F5F0` | Page background (warm white) |
| `--bg-alt` | `#EFEBE3` | Sessions wall background |
| `--surface` | `#FFFFFF` | Photo frames and photo labels |
| `--rule` | `rgba(21,22,28,.12)` | Hairlines: section heads, lists, header on scroll |
| `--text` | `#15161C` | Headings and strong text (ink) |
| `--body` | `#44464F` | Body text on light |
| `--muted` | `#62646E` | Meta text on light |
| `--primary` / `--link` | `#2B3FD6` | Buttons, links, section numbers on light |
| `--primary-hover` | `#1F2FB0` | Button hover, active language underline, focus ring on light |
| `--accent` | `#F0643C` | Persimmon: closing button and focus on dark. Not for text on light |
| `--hl-1`, `--hl-2`, `--hl-3` | `#FFB394`, `#B9C2FF`, `#F5D76E` | Highlighter bars (peach in the hero; peach, periwinkle, butter in the Topics sentence) |
| `--s-bg` | `#1C2454` | Services: felt models on deep night blue, cream fabric tags `#EDE7DC`, persimmon ticks `#FF8A5C`. Bright cobalt over a whole section was too glaring |
| `--x-bg` | `#15161C` | Experience rows, figures in `#FF8A5C` |
| `--c-bg` | `#15161C` | Closing section with the 3D logo |
| `--f-bg` | `#0F1015` | Footer |

Felt models: periwinkle `#8C9AF0`, soft persimmon `#E8714C`, cream `#EDE7DC`, ink. 3D logo: cap `#FF8A5C`, side `#D9512A`.
Hero sculpture (no panel, sits on the page): plinth and ring cobalt `#2B3FD6`, arch ink, ball `#E2532B`, capsule `#FFD45C`, cube `#D9512A`. Topic objects: ink, cobalt, `#D9512A`.

### Contrast (checked 2026-12-15)

Rule: text at least 4.5:1, and every line, dot, shape and 3D object at least 3:1 against what sits behind it.

| Pair | Ratio |
|---|---|
| Heading `#15161C` on page | 16.6 |
| Body / meta on page | 8.9 / 5.8 |
| Body / meta on sessions tint | 8.2 / 5.3 |
| Link and section number `#2B3FD6` on page | 6.9 |
| White on cobalt button / on hover | 7.3 / 9.5 |
| Ink on peach, periwinkle, butter highlight | 10.6 / 10.4 / 13.4 |
| White and `#D5D9F0` body on night-blue services | 14.7 / 10.5 |
| Ink on cream tag; persimmon ticks on night blue | 14.7 / 6.3 |
| Experience body / meta / figures on ink | 13.5 / 7.4 / 7.8 |
| Footer text / meta | 11.6 / 5.9 |
| Hero pieces on page: cobalt / ink / ball / cube | 6.9 / 16.6 / 3.5 / 3.7 |
| Capsule on cobalt plinth | 5.3 |
| Felt periwinkle / persimmon / cream on night blue | 5.6 / 4.8 / 11.9 |
| Logo cap `#FF8A5C` on ink close | 7.8 |
| Timeline tray `#EDE7DC` on ink / cobalt bars on tray / persimmon bar `#D9512A` on tray | 14.7 / 6.1 / 3.3 |
| Year labels `#A3A5AE` on ink | 7.4 |

## Typography

- **Plus Jakarta Sans** variable (300–800) for everything (designed in Indonesia, by Tokotype). Headings SemiBold 600 with tight tracking (−0.04 to −0.045em); the approach statement Medium 500; body 400; UI 600. Weight 800 is no longer used: large and calm reads as more senior than heavy and loud.
- Scale (desktop): 92 hero / 58 h2 / 48 statement and figures / 26 / 21 / 17 body / 14 meta. Body never below 16px, lines 56–70ch.
- Numbers use tabular figures. Apostrophes are typographic (’).
- Section labels: a two-digit index (01, 02 …) in cobalt (soft persimmon on the night-blue services and on ink) and the name in 14px 600. No uppercase eyebrows, no serif, no italics.

## Spacing and layout

- 8-based scale: 8, 16, 24, 32, 48, 64, 96, 144.
- 12 columns, 24px gutter, 56px side margin (20px on phones), max content 1320px. Section padding 136px desktop, 88px phone.
- Every section opens with the same **section head**: a 1px hairline, the numbered label in columns 1–3, the heading (and lede) in columns 4–12. On tablet and phone the label sits above the heading.
- Rhythm: warm-white hero → statement → night-blue felt services → topics → warm-tint sessions wall → ink experience → samples → ink close with the 3D logo. Founder bios live on About, not Home.

## Shape and depth

- Radius: 12px photos, 8px photo labels and thumbnails, 6px fabric tags, 999px buttons.
- One shadow for photos: a 1px hairline ring plus a long, soft drop (`--shadow`). Structure comes from hairlines, not from cards or boxes.
- No tilt, no glass, no glow, no gradients on surfaces.

## Components

- **Primary button**: cobalt pill, white label, arrow that slides 4px on hover; hover deeper cobalt. On the ink close, the button is persimmon with ink text. One per view.
- **Text link**: the secondary action next to a button (hero: "See sessions we taught"). Underlined, turns blue on hover.
- **Header**: logo, nav with soft hover fill, EN/ID as text with an underline on the active one, compact cobalt "Book a call" pill. A hairline appears once you scroll.
- **Hero stage**: a felt sculpture (plinth, arch, ball, capsule, cube, ring) in `--o-1`…`--o-5`, standing straight on the page with its own soft shadow. No panel (`--stage-bg: transparent`, `--stage-light: light`); the canvas edges fade out so a drifting piece never shows a hard cut. No photos in the hero.
- **Topic objects**: one small felt object above each topic title (AI chip with a spark, two speech bubbles, steps with a climbing figure), colored with `--t-1`…`--t-3` and the accent. All three share one canvas.
- **Sessions gallery**: one session at a time, photo (16:10, 20px radius) beside its caption, in a row that moves sideways as you scroll down (the section pins while it plays). A counter and a thin cobalt line show where you are. On phones and with reduced motion it is a normal swipe row with snap.
- **Experience timeline**: a felt tray with the years 2020–2026 along its front edge and one cobalt bar per workplace, sticky beside the entries. The entry in the middle of the screen gets a persimmon figure and its bar lifts and turns persimmon, with a small felt figure hopping onto it. On phones the tray sits above the entries.
- **Programs**: rows with name, organizer, our part and years. With a mouse, the program photo follows the pointer and the row opens up a little; on touch screens the photo sits in the row.
- **Highlighter**: peach (hero) or peach, periwinkle and butter (Topics) bar behind the lower half of key words, swiped in once.
- **Fabric tag**: cream label with ink text and a dashed stitch line, names each felt model.
- **Rows** (experience, programs, service lists, topic lists): hairline-separated rows instead of cards.
- **Footer**: brand with one line about the studio, "On this page" links, contact column, then a hairline and the copyright.

## Imagery

- Only our own photos and the session videos we taught. No stock, no AI portraits, no partner logos.
- The felt models, the hero sculpture, the topic objects and the felt SA mark are the only illustrations.

## Motion

- Highlighter swipes once (it may wrap onto two lines on phones) on load (hero) or when it scrolls into view (topics).
- The approach statement lights up word by word with scroll (no pin).
- Felt models drop onto the table when services come into view; hovering or focusing a service lifts its model.
- At the end, the four pieces of the SA mark fly in and assemble as the page reaches the bottom. It settles centred and facing straight ahead; the pointer only tilts it a touch.
- Hero sculpture: pieces drop in one after another, then float slowly; scrolling drifts them apart, the pointer turns the group.
- Topic objects pop in when the grid is in view and keep moving gently (spark spins, bubbles type, the figure climbs the steps); hovering a column turns its object.
- Section content rises in with a short blur-to-sharp fade, staggered per column.
- Sessions: slides turn up to 16° in 3D and shrink a little as they move away from the middle, the photo drifts the other way inside its frame and the caption trails behind, so the row reads in depth.
- Experience: bars grow in from their start year; the bar being read lifts, and the figure hops over.
- Sample photos move a few percent slower than the page (parallax), at most 3.5%.
- Figures in Experience count up once. A thin progress line under the header follows the scroll.
- Every canvas runs only while it is on screen.
- Everything is static under `prefers-reduced-motion`.

## Copy

- Plain, specific, first person plural. Indonesian uses natural spoken forms ("nggak", "bareng", "beneran").
- No em dashes, no "not X but Y", no unsourced numbers. Every figure comes from Damar's CV.
- Check new copy with `no-ai-slop` (EN) and `humanizer-indonesia` (ID).
