# Redesign plan: adamdurrant.co.uk

**Goal:** a cleaner, bolder, more modern site that feels like a native app on a phone. Keep the structure and layout you have now. Influenced by madebyshape.co.uk, not copied from it.

**Date:** 13 December 2026 · **Status:** plan, waiting for your go-ahead

---

## What stays the same

- **Layout:** sidebar on desktop, bar at the bottom on mobile, and the content on a big rounded panel.
- **Pages:** Home, About, Projects, Kind Words, Writing (and articles), Reading List, Tools, Podcasts, Contact.
- **Features:** keyboard shortcuts 1–0, the time-of-day greeting, the tips, the moving colour wash, and Light/Dark/Auto.
- **Stack:** Next.js (pages router), CSS Modules, DatoCMS and Notion. No rewrite and no new framework.

## What holds it back today

From screenshots of the live site at desktop and phone sizes:

- **Small text:** body text is 12–15px, so pages look grey and hard to scan.
- **Tips on Home:** seven text-only blocks in a grid. They're the first thing you see after the greeting, and they read as clutter.
- **Flat cards:** grey boxes with weak contrast, and corners that vary from one card type to another.
- **Mobile bar:** eight icons with no labels, and the last one is cut off at the screen edge. It doesn't feel like an app.
- **Fonts:** two families (Aktiv Grotesk and Inter). Inter loads from another site through a CSS `@import`, which delays the first paint.
- **Hierarchy:** the greeting is big, but everything under it is the same small size, so nothing guides the eye.

## What we take from the reference, and what we don't

**Take (the qualities):**
- **Confident type:** a big grotesk with tight letter spacing and tight line height.
- **Lots of white space**, with one strong idea per section.
- **A label rail:** a small "• Section" label on the left and the content on the right on wide screens. This is a common editorial pattern.
- **Large rounded media cards** with a simple meta line ("2026 • Side project") above a short title.
- **One accent colour, used sparingly.**

**Don't copy (their signatures):** the lime green, the notched hero panel cut around the headline, the pill button with a separate round arrow blob, the outlined scrolling text, the googly-eyes sticker, and their wording.

---

## The new look

**Type**
- One family: your Aktiv Grotesk variable font, self-hosted. Inter goes.
- Display sizes scale smoothly with the screen (`clamp()`): the greeting goes from about 56px on a phone to about 136px on desktop, at weight 600 with −0.045em tracking.
- Body text is 16px on desktop and 17px on mobile (up from about 14px), with line height 1.55.
- Headings balance their lines (`text-wrap: balance`). Paragraphs avoid single-word last lines (`text-wrap: pretty`).
- Numbers line up (tabular figures) in dates and keyboard hints.

**Colour**
- Tokens in OKLCH, so light and dark come from the same numbers; one `light-dark()` value per token instead of two blocks.
- Warm off-white and near-black neutrals. Card borders are hairlines mixed from the text colour (`color-mix()`) rather than grey fills.
- One accent (see Decisions). It's for links, the active tab and focus rings only.

**Shape and surfaces**
- **Radius:** 28px on the content panel and 20px on the cards inside it. The inner radius matches the outer one, so the corners nest.
- **Squircle corners** (`corner-shape: squircle`) on cards and app icons in browsers that support them; everyone else gets normal rounded corners.
- **Cards:** picture first, hairline border, no grey fill. On hover they lift slightly and the picture zooms in. On tap they press in slightly.
- **Glass:** keep your liquid-glass sidebar and bar, but stronger: more blur, a fine top highlight and a solid fallback for "reduce transparency".

**Your own signatures (so it's yours, not Shape's)**
- **Time of day, everywhere:** the greeting already changes through the day; the colour wash will too. Peach at dawn, clear blue in the day, violet at dusk, deep navy at night. It's one CSS variable (`@property --hue`) set from the hour.
- **The handwritten logo writes itself** on first visit, as an SVG stroke animation. This needs an SVG of your signature (see Decisions).
- **Keyboard shortcuts as keycaps:** the 1–0 numbers in the sidebar become small keycap shapes and light up when pressed.
- **A "Now" chip** under the greeting: your local time plus one line ("Building Micro Edition"). `localTime.js` already exists.

---

## Native app feel on phones

- **Tab bar:** 4 tabs with labels (Home, About, Projects, Writing) plus a **More** tab, all in thumb reach. More opens a bottom sheet with a drag handle: Kind Words, Reading List, Tools, Podcasts, Contact, LinkedIn and the theme switch.
- **Large titles:** each page starts with a big title, which shrinks into a small glass bar at the top as you scroll, as in iOS apps. It's done in CSS (scroll-driven animation), with a plain header as the fallback.
- **Swipeable rows:** Personal updates and Writing on Home become rows that snap into place as you swipe, with the next card peeking in.
- **Page transitions:** pages slide and fade into each other (View Transitions API). Switching theme is a circular reveal from the switch.
- **Details:**
  - full use of the screen around the notch and home bar (`viewport-fit=cover`, `env(safe-area-inset-*)`);
  - full-height pages that suit mobile browsers (`100dvh`);
  - no grey tap flash;
  - every tap target at least 44px;
  - no scroll chaining from sheets (`overscroll-behavior`);
  - the status bar coloured to match the theme (`theme-color`).
- **Add to Home Screen:** a web app manifest and icons, so it opens full-screen like an app. No offline mode for now.
- **Reduced motion:** everything that moves has a calm version for people who switch motion off.

## Desktop

- **Sidebar:** the same items and order. Keycap shortcuts, quieter section labels, the active item as a glass pill (refined, not new), and a Light/Dark/Auto switch with a sliding thumb.
- **Section headings:** on wide screens, a small "• Personal updates" label sits in a left rail with the content to its right, aligned on a shared grid (subgrid).

---

## Page by page

- **Home**
  - Greeting at display size, with your intro line underneath at a readable 20–24px; its links become small chips (Brainlabs ↗).
  - The Now chip.
  - Tips become a short swipeable row of compact, dismissible cards. Dismissing one closes the gap smoothly.
  - Personal updates: cards with the app icon, a meta line ("Jul 2026 • Launch") and the title.
  - Recent writing: a clean list with dates and reading times.
  - Reading list and Tools: "shelves" of covers and icons.
- **About**
  - The opening paragraph as a large lead statement.
  - Personal updates as a timeline with a vertical line and dots.
  - Experience, skills and "how this site is made" restyled to the new cards.
- **Projects**
  - The newest project as a full-width featured card; the rest in a two-column grid of large media cards.
  - A meta line (year • type) and stack chips under each.
- **Kind Words:** quote cards in a masonry layout (CSS columns), with a large quote mark, photo, name and company.
- **Writing:** a list with date, reading time and tags.
- **Articles**
  - Comfortable reading width (about 68 characters a line) and larger text.
  - A thin reading-progress line at the top, in CSS.
  - Restyled code blocks.
  - A sticky contents list on wide screens.
- **Reading List, Tools, Podcasts:** cover grids. Filters become a segmented control, and the grids adapt to their column (container queries).
- **404:** one big line and a way home.

## The modern CSS we'll use

All of it is progressive: browsers without a feature get a clean, static version.

| Feature | What it's for | Without it |
| --- | --- | --- |
| OKLCH, `color-mix()`, `light-dark()` | Theme colours from one set of tokens | (supported everywhere) |
| `clamp()` fluid type, `text-wrap` | Type that scales and lines that break well | Normal wrapping |
| Container queries | Cards that fit whatever column they're in | (supported everywhere) |
| Subgrid | Label rail alignment | Simple stacked headings |
| Scroll-driven animations | Reveals, collapsing titles, reading progress | Static |
| View Transitions | Page changes, theme switch | Instant change |
| `@starting-style`, `transition-behavior` | Sheets, dialogs and toasts animate in and out | Appear instantly |
| `@property` | The time-of-day colour wash | Fixed colour |
| `corner-shape: squircle` | App-like corners | Normal rounded corners |
| `interpolate-size` | Smooth open/close to automatic heights | Instant |
| `:has()` | Hover and active states without JavaScript | (supported everywhere) |

**Note:** the pages router has no built-in page transitions. A small hook in `_app.js` starts a View Transition when a route change begins and finishes it when the new page is in. Framer Motion stays where it's already used, unless you'd rather swap it for CSS (see Decisions).

---

## Build order

Each phase works on its own. You review it locally (or on a Vercel preview) and commit it yourself.

1. **Foundations:** tokens (colour, type scale, spacing, radius, motion), one self-hosted font, base type. The site looks calmer and more readable straight away, with no layout change.
2. **App shell:**
   - the refined sidebar;
   - the mobile tab bar with the More sheet;
   - large collapsing titles;
   - page transitions;
   - safe areas, theme colour and the web app manifest.
3. **Home:** greeting, Now chip, tips row, updates, writing, shelves.
4. **The other pages:** Projects, About, Kind Words, Writing and articles, then Reading List, Tools and Podcasts.
5. **Motion and polish:**
   - the time-of-day wash;
   - the logo animation;
   - scroll reveals, press states and the theme-switch reveal;
   - a final accessibility and speed pass.

## How we'll check it

- **Screenshots:** every page at 360, 390, 768, 1280 and 1440px wide, in light and dark, before and after each phase.
- **Lighthouse on mobile:** 95+ for performance and accessibility. No layout jumps when the font loads.
- **Behaviour:**
  - keyboard shortcuts still work;
  - focus is always visible;
  - everything works with motion reduced;
  - text contrast passes WCAG AA in both themes.
- **Real phones:** iPhone Safari and Android Chrome, including Add to Home Screen.

---

## Decisions for you (my suggestion first)

1. **Accent colour:**
   - **(a) Your current blue, made more vivid.** It keeps continuity with the nav highlight.
   - (b) A warmer colour of your own.
   - (c) An accent that shifts with the time of day.
2. **Fonts:**
   - **(a) Aktiv Grotesk for everything.**
   - (b) Keep Inter for body text.
3. **Mobile nav:**
   - **(a) 4 tabs + More sheet.**
   - (b) Keep all 8 icons in a scrollable bar.
4. **Logo animation:** do you have your signature as an SVG? If not, **skip it**, or I can trace one from the PNG for you to approve.
5. **Framer Motion:**
   - **(a) Keep it where it is.**
   - (b) Replace it with CSS and remove the dependency.
