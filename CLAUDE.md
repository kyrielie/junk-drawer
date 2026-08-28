# CLAUDE.md — Architecture Reference

> **For AI engineers (and anyone else touching this code):** this document is
> the single source of truth for how the site is built. **Update it in the
> same commit as any change that affects it** — a renamed ID, a moved file,
> a new interaction, a new page. Treat it as a living spec, not a snapshot.
>
> This file replaced an earlier version of `README.md` that had drifted out
> of sync with the code (see "How this doc stays honest" at the bottom). If
> you ever catch a mismatch between what's written here and what the code
> actually does, **fix the doc in the same commit** — don't leave the next
> person to rediscover it.

---

## What this is

**Postcard** is a static, no-build web app. A fictional pile of physical mail
sits inside a drawer. The user pulls the drawer open, drags pieces around,
opens envelopes, flips postcards, reads letters, and can "send" pieces from
the drawer's interior onto the desk (the outside of the drawer face).

There is no server, no bundler, no framework, no `package.json`, no `npm
install`. Every file runs directly in the browser via native ES modules.
GitHub Pages serves the repository root as-is. See
["Why no framework / no build step"](#why-no-framework--no-build-step)
before reaching for one.

---

## Mental model — the physical drawer

This is the most important concept in the codebase. Get this wrong and every
name will confuse you.

```
┌────────────────────────────────────┐
│        DRAWER CLOSED (on load)     │
│                                    │
│  ┌──────────────────────────────┐  │
│  │  #drawer > #drawer-face      │  │
│  │                              │  │
│  │  This is the DESK SURFACE.   │  │
│  │  It is the outside of the    │  │
│  │  drawer — what you see when  │  │
│  │  the drawer is shut.         │  │
│  │                              │  │
│  │  Contains: #desk (pieces     │  │
│  │  sent here from the interior)│  │
│  │  and the PULL tab at top.    │  │
│  │                              │  │
│  └──────────────────────────────┘  │
└────────────────────────────────────┘

┌────────────────────────────────────┐
│        DRAWER OPEN (after pull)    │
│                                    │
│  #drawer-interior ← revealed       │
│                                    │
│  This is the INSIDE of the drawer. │
│  Mail lives here on load. The      │
│  user sees this after pulling.     │
│  The drawer face has slid away     │
│  downward off-screen.              │
│                                    │
└────────────────────────────────────┘
```

The drawer *face* (`#drawer > #drawer-face`) covers the screen on load.
Pulling the PULL tab slides the entire `#drawer` element **downward**
off-screen, revealing `#drawer-interior` behind it.

---

## Key DOM IDs

| ID | What it is |
|---|---|
| `#drawer` | The full drawer element. Slides down on open, up on close. |
| `#drawer-face` | The visible front panel of the drawer (kraft-paper surface). Contains `#desk`, `#drawer-label`, and `#pull-tab-wrapper`. |
| `#drawer-interior` | The inside of the drawer. Mail lives here on load. Revealed when the drawer opens. This is the element loader.js injects `.mail-piece` elements into. |
| `#desk` | A zone inside `#drawer-face` where pieces land after "send to drawer" (see `sendToDrawer()` in `js/rustle.js`). The outside desk surface, visible when the drawer is closed. |
| `#desk-empty` | Empty-state label inside `#desk`. Hidden once a piece arrives. |
| `#pull-tab` | The button/handle at the top of `#drawer-face` that the user pulls to open the drawer. |
| `#pull-tab-wrapper` | Wrapper positioning the pull tab at the top of the drawer face. |
| `#retract-handle` | A "▲ close drawer" button injected into `<body>` after the drawer opens. Removed on close. |
| `#drawer-floor` | A decorative floor bar at the bottom of the viewport (permanent). |
| `#scroll-progress` | A scroll-position indicator bar (permanent). |

There is **no** `#letter-overlay`/modal element. An earlier version of this
app read letters in a modal overlay; that flow was replaced by the
in-place "zoom" system in `js/rustle.js` (see
[Zoom & flip](#zoom--flip-replaces-the-old-modal-overlay) below). If you see
references to a letter overlay anywhere (old comments, old assets), they
describe a flow that no longer exists.

---

## Key CSS classes

| Class | Where used | Meaning |
|---|---|---|
| `.drawer-interior--pile` | `#drawer-interior` | Pile mode: pieces are stacked centred, viewport-sized container, no scroll. This is the only layout mode currently in use. |
| `.drawer--open` | `#drawer` | Triggers the animated open transition (translateY to off-screen bottom). |
| `.drawer--open-instant` | `#drawer` | Opens without animation (e.g. on direct-link load). |
| `.drawer--closing` | `#drawer` | Applied during close transition; removed after 1.1s. |
| `.mail-piece` | Every piece | Base wrapper for all mail fragments, injected by `loader.js`. |
| `.is-dragging` | `.mail-piece` | Active drag state. |
| `.is-liftable` | `.mail-piece` | Top 10 pieces by z-index; shows hover ring in pile mode. |
| `.is-lifting` | `.mail-piece` | Brief class during z-index promotion animation. |
| `.is-arriving` | `.mail-piece` | Drop-in animation when a piece lands on `#desk`. |
| `.is-decorative-object` | `.mail-piece` | Desk props (pen, stamp, etc.); use `filter: drop-shadow`, not `box-shadow` — see the note beside this class in `main.css`. |
| `.is-zoomed` | `.mail-piece` | Piece is enlarged in place (see zoom system). Dragging a zoomed piece adjusts its zoom offset, not its pile position. |
| `.envelope`, `.envelope-front` | Inside mail fragments | Clickable envelope with flap open/close. |
| `.postcard`, `.postcard-back` | Inside mail fragments | Clickable postcard with flip-to-back. |
| `.letter-peek` | Inside mail fragments | Alternate flip trigger inside an open envelope, once mid-zoom. |
| `.pull-tab` | Injected by `rustle.js`'s `buildPullTab()` | Inline expand/collapse tab on multi-part pieces (`[data-pull-tab]`). Unrelated to `#pull-tab` (the drawer handle) — same visual language, different job. |
| `[data-flip]` | `.mail-piece` (from manifest `entry.flip`) | `'rotate'` or `'rise'` — which flip animation the zoom system uses for pieces with a back face. |

---

## File map

```
postcard/
│
├── index.html                  Root page (Chapter One). Contains:
│                                 — DOM shell (#drawer-interior, #drawer, #desk, etc.)
│                                 — <script type="module"> tags for loader, rustle, drawer
│
├── CLAUDE.md                   This file.
├── README.md                   Human-facing overview: what it is, how to run it, deploy.
├── world.config.js             Narrative config. Single source of truth for:
│                                 recipient, senders, postmarks, images, stamps,
│                                 desk surface colour, site metadata.
│                                 Imported by loader.js. Never touches the DOM.
│
├── css/
│   └── main.css                All styles. ~6100 lines. Sections numbered in block
│                                 comments (see CSS section index below). No preprocessor.
│
├── js/
│   ├── loader.js               Fetches + injects mail pieces into #drawer-interior.
│   │                             Imports WORLD from world.config.js.
│   │                             Supports window.POSTCARD_MANIFEST override for
│   │                             multi-chapter pages.
│   │                             Dispatches 'mailLoaded' when done.
│   │
│   ├── rustle.js                All user interaction with mail pieces: hover, drag,
│   │                             envelope/postcard/mailer open, zoom & flip, "send to
│   │                             drawer", barcode generation.
│   │                             Listens for 'mailLoaded' then runs init().
│   │                             Exports: setTransform(), generateBarcode()
│   │
│   ├── drawer.js                The drawer pull/retract mechanic (open, close, drag).
│   │                             Runs independently of loader.js/rustle.js — only
│   │                             needs the DOM shell, not the mail pile.
│   │                             Shared by every chapter page (see below).
│   │
│   └── sound.js                 Audio: rustle, drawer-open, drawer-close.
│                                 Exports: playRustle(), playDrawer()
│
├── mail/
│   ├── manifest.js              Array of piece descriptors for Chapter One.
│   │                             Each entry: { id, src, senderId, postmarkIndex,
│   │                               top, left, zIndex, rotation, speed, flip?,
│   │                               decorative?, ariaLabel }
│   │
│   └── <category>/*.html        Individual mail fragment files, grouped by type:
│         postcards/               postcard-*.html
│         envelopes/               envelope-*.html
│         letters/                 letter-*.html
│         cards/                   greeting-card-*.html, card-wedding-*.html
│         mailers/                 mailer-*.html
│         clippings/               clipping-*.html
│         notes/                   note-*.html
│         photos/                  photo-*.html
│         objects/                 obj-*.html (decorative desk props)
│         misc/                    one-offs that don't fit a category
│                                 (circular-grocery, menu-restaurant, summons-court)
│                                 Injected verbatim by loader.js after
│                                 {{token}} substitution. src paths in manifest.js
│                                 are fetch() URLs relative to the page, e.g.
│                                 'mail/postcards/postcard-mom-01.html'.
│
├── pages/
│   └── chapter-two/
│       ├── index.html          Chapter Two page. Same shell as root index.html.
│       │                         Sets window.POSTCARD_MANIFEST before loader import.
│       │                         Loads the same js/drawer.js, js/loader.js, js/rustle.js.
│       └── manifest.js         Chapter Two piece list (currently empty — scaffold only).
│
├── assets/
│   ├── stamps/                 Reserved for standalone stamp SVGs (currently unused —
│   │                             all stamps are inline SVG in fragments). See README there.
│   └── media/                  Photo assets referenced by fragments. See README there.
│
└── sounds/
    ├── rustle.{mp3,webm}
    ├── drawer-open.{mp3,webm}
    └── drawer-close.{mp3,webm}
```

**Why subfolders under `mail/`:** with ~50 fragment files, a flat `mail/`
directory was hard to scan. Files are grouped by mail-piece type. The
grouping is filesystem organisation only — it has no effect on behaviour.
`loader.js` doesn't care where a fragment lives; it just `fetch()`s whatever
`src` string is in the manifest entry. **When adding a new piece, put it in
the matching category folder and write the full relative `src` path
(`mail/<category>/your-piece.html`) in its manifest entry.** If no existing
category fits, use `mail/misc/`.

---

## Data flow

```
world.config.js  ──→  loader.js  ──→  #drawer-interior  ──→  rustle.js (via 'mailLoaded')
     WORLD              MANIFEST         DOM pieces              interaction layer

                                                              drawer.js
                                                        (independent — only needs
                                                         the DOM shell, not the pile)
```

1. `loader.js` imports `WORLD` statically and `MANIFEST` dynamically (default
   `mail/manifest.js`, or `window.POSTCARD_MANIFEST` if a page sets one).
2. All fragment HTML files are fetched in parallel.
3. `{{token}}` placeholders are replaced with values from `WORLD` — see
   `resolveWorldPath()` in `loader.js` for the generic dotted/bracketed
   resolver (`{{config.menu.item1name}}`, `{{images[0].file}}`, etc.), on
   top of fast-path shortcuts for `{{recipient.*}}`, `{{sender.*}}`, and
   `{{postmark}}`.
4. Each piece is positioned (top/left/zIndex/rotation) from its manifest
   entry, then appended to `#drawer-interior`.
5. The pile is centred within the viewport by `centrePile()`.
6. `'mailLoaded'` is dispatched on `#drawer-interior` → `rustle.js` binds
   hover, drag, envelope, postcard, mailer, click/zoom, pull-tab, and
   barcode behaviour on every piece.
7. `drawer.js` runs on `DOMContentLoaded` independently of the above — it
   only needs `#drawer`, `#pull-tab`, and `#drawer-interior` to exist, not
   for the mail to have finished loading.

---

## Drawer mechanic — how it works

Lives entirely in `js/drawer.js`, loaded as an ES module by every chapter
page. (It used to be an inline IIFE copy-pasted into each page's `<body>` —
see the changelog. If you're reading an old commit or an old export of this
repo and see that duplication, that's the pre-refactor state.)

### Open sequence
1. User clicks/drags the PULL tab downward (or presses Space/Enter).
2. `openDrawer()` adds `.drawer--open` to `#drawer` → CSS transition slides
   `#drawer` to `translateY(100vh + 80px)`.
3. After 1.1s, `addRetractHandle()` injects `#retract-handle` into `<body>`.

### Close sequence
1. User clicks/drags `#retract-handle` upward (or presses Space/Enter).
2. `closeDrawer()` removes `.drawer--open`, adds `.drawer--closing` →
   `#drawer` transitions back to `translateY(0)`.
3. After 1.1s, `.drawer--closing` is removed and scroll is reset.

### Drag-to-open / drag-to-close
Both the pull tab and retract handle support pointer-based drag via
Pointer Events (`setPointerCapture`), so mouse, touch, and stylus share one
code path. Dragging past an 80px threshold on release commits to
open/close; short drags spring back.

> **Note:** there is currently **no** synchronised animation of
> `#drawer-interior` during the open/close transition (an earlier draft of
> this doc described a `syncInteriorOpen()`/`syncInteriorClose()` pair that
> would move the interior in parallel with the face — that was never
> implemented; `#drawer-interior` is simply revealed underneath as the face
> slides away). If you build that, document the animation constants here
> and make sure they match `main.css`'s transition duration/easing.

---

## Adding a new mail piece

1. Pick the right category folder under `mail/` (see file map above) and
   create `mail/<category>/your-piece-id.html` using an existing fragment
   in that folder as a template.
2. Add an entry to `mail/manifest.js` with a unique `id`, the full `src`
   path (`mail/<category>/your-piece-id.html`), `senderId`, `zIndex`,
   `rotation`, `top`, `left`, and an `ariaLabel`.
3. Ensure `senderId` exists in `world.config.js`'s `senders` array, or use
   `null` for institutional/found mail.
4. `{{recipient.*}}`, `{{sender.*}}`, `{{postmark}}`, and
   `{{config.<pieceId>.*}}` tokens resolve automatically — add a `config`
   entry in `world.config.js` for any piece-specific copy.
5. Give the piece a rotation not already used by a nearby z-index (avoids
   visually stacking two pieces at the identical angle) — see the comment
   at the top of `mail/manifest.js`.

## Adding a new chapter / page

1. Create `pages/your-chapter/index.html` — copy `pages/chapter-two/index.html`
   as the scaffold (it already loads `js/loader.js`, `js/rustle.js`, and
   `js/drawer.js` correctly).
2. Create `pages/your-chapter/manifest.js` with the chapter's piece list
   (see `pages/chapter-two/manifest.js` for the schema and the relative-path
   gotcha explained in its header comment).
3. In the new `index.html`, set
   `window.POSTCARD_MANIFEST = '../pages/your-chapter/manifest.js'`
   **before** the `<script type="module" src="../../js/loader.js">` tag.
   That path is resolved relative to `js/loader.js`'s own location, not to
   the page — one `../` from `js/` reaches the project root.
4. Update `world.config.js` if the new chapter needs new senders or
   postmarks — it's shared across every chapter.

---

## Rustle.js — interaction module reference

| Function | Exported | Purpose |
|---|---|---|
| `setTransform(el)` | ✓ | Applies rotation + hover lift (or zoom transform) to a piece. Single source of truth for `.mail-piece` CSS transforms. |
| `generateBarcode(el)` | ✓ | Renders a POSTNET SVG barcode into a `.barcode[data-zip]` element. |
| `sendToDrawer(pieceEl)` | ✗ | Animates a piece out of its current container and drops it into `#desk`. Despite the name, it moves pieces *into the drawer face's desk area*, not into `#drawer-interior` — named for the "send to drawer" UI copy, not the `#drawer-interior` element. |
| `liftPiece(piece, container)` | ✗ | Promotes a piece to the top z-index within its container, refreshes the liftable set. |
| `enterZoom(piece)` / `exitZoom(piece, { toss })` | ✗ | The in-place "zoom" interaction — see below. |
| `init()` | ✗ | Called once on `'mailLoaded'`. Binds all interactions on every `.mail-piece`. |

### Zoom & flip (replaces the old modal overlay)

Tapping a piece enlarges it in place — still inside its current container
(`#drawer-interior` or `#desk`), just scaled via `setTransform()`, never
removed from the DOM. Tapping again, or its flip button, flips to the back
face for pieces that have one (`manifest entry.flip: 'rotate' | 'rise'`,
surfaced as `piece.dataset.flip` by `loader.js`). Pieces with no back still
zoom, just with no flip control.

Dragging a zoomed piece is a *toss*: `bindDrag()`'s pointer handlers detect
`.is-zoomed` and adjust the zoom offset directly rather than pile position;
releasing far enough from centre calls `exitZoom(piece, { toss: true })`,
which sends the piece to the drawer via `sendToDrawer()`. Releasing close to
centre springs it back.

An earlier version of the app used a `#letter-overlay` modal instead — that
flow was fully replaced by zoom/flip and the overlay element no longer
exists anywhere in the DOM or CSS.

---

## CSS section index (`main.css`, ~6100 lines)

Sections are numbered in block comments (`/* N. NAME */`). The numbering has
some historical gaps/duplicates from past edits (there are two "21"s, for
example) — trust the section *names*, not strict numeric order, when
searching. Rough map:

| Sections | Contents |
|---|---|
| 1–2 | Custom properties, reset/base |
| 4 | `#drawer-interior` — the inside of the open drawer |
| 5 | `.mail-piece` base wrapper |
| 6–18 | Mail piece types: image frames, tape, stamps, postmarks, postcards, envelopes, letters, appointment cards, rubber stamps, barcodes, address blocks, utility classes |
| 19–20 | Reduced-motion overrides, print styles |
| 21 | Pull tab (inline reveal strip) **and**, later in the file, the drawer shell (`#drawer`, `#drawer-face`) — duplicate section number, both present |
| 22–26 | Mailer, greeting card, invoice, nursery-postcard overrides, scroll-progress indicator |
| 27 | Canvas/pile entry animation |
| 28 | Pile mode (`.drawer-interior--pile`) |
| 30 | **Dead code** — a `#desktop-nav`/`#desktop-canvas`/`#desktop-empty` "sorting surface" UI for a chapter-two concept that was never wired up in `pages/chapter-two/index.html`. Not referenced by any HTML in the repo. Left in place rather than deleted blind — audit before removing. |
| 31 | `#desk` — pieces sent from `#drawer-interior` |
| 32–43 | Piece-specific styling for each fragment family (permit block, ad postcard, CD-ROM sleeve, kraft mailer, credit envelope, return envelope, grocery circular, juror summons, charity envelope, ValPak envelope, wedding invitation, campaign mailer) |
| 44–45 | Piece-specific ID overrides, fragment-local classes |

---

## Naming reference (canonical)

| Concept | ID / class | Notes |
|---|---|---|
| Inside of the drawer | `#drawer-interior` | Revealed on open. Mail lives here. |
| Pile mode on interior | `.drawer-interior--pile` | Class on `#drawer-interior` when in stacked pile layout (the only mode currently used). |
| Outside desk surface | `#desk` | Inside `#drawer-face`. Visible when drawer is closed. |
| Empty state on desk | `#desk-empty` | Hidden once a piece arrives on the desk. |
| Drawer shell | `#drawer` | The whole drawer element that slides. |
| Drawer front panel | `#drawer-face` | The visible kraft-paper surface of the closed drawer. |

> **Previous names (do not reintroduce):** `#canvas`, `.canvas--pile`,
> `#drawer-pile`, `#drawer-pile-empty`. A prior pass renamed these for
> clarity (the old names implied the opposite of the physical metaphor —
> "canvas" suggested a blank/desk surface, but the element was the drawer's
> *interior*) but the rename was only partially applied — CSS, JS, and HTML
> had drifted out of sync with each other and with the docs. The 2026-08-27
> pass (see changelog) finished it consistently across every file.

---

## Why no framework / no build step

This is a deliberate choice, not an oversight:

- The whole site is ~50 small HTML fragments plus a handful of JS modules
  and one large CSS file — well within what's comfortable to hand-author.
- Native ES modules (`<script type="module">`) already give real
  `import`/`export`, so there's no bundler-shaped hole to fill.
- `.github/workflows/static.yml` deploys the repository root as-is to
  GitHub Pages — zero build step means zero build-step failure modes.
- A static site generator (Eleventy, Astro, etc.) would mainly buy templated
  HTML for the ~50 mail fragments and the two chapter shells. That's real
  value if the piece count grows much further, but isn't worth the added
  tooling/dependency surface at the current size.

**If** the fragment count or chapter count grows substantially and the
hand-authored HTML becomes the bottleneck, Eleventy is the natural next
step — it can consume the existing `mail/**/*.html` fragments and
`world.config.js` almost unchanged, and its default output is still plain
static HTML/CSS/JS that GitHub Pages serves exactly as it does today. Don't
reach for a client-side framework (React/Vue/etc.) — nothing here is
stateful enough to need one, and it would fight the "fetch a fragment,
splice it into the DOM" model `loader.js` already does well.

---

## Known tech debt

- **Dead CSS**: `#desktop-nav` / `#desktop-canvas` / `#desktop-empty` /
  `#desktop-count` in `main.css` (section 30) style a "sorting surface" UI
  that isn't referenced by any HTML in the repo. Likely a discarded
  chapter-two concept. Audit and remove, or wire it up, next time you're in
  that file.
- **CSS section numbering** has a duplicate "21" and a gap where "3. SITE
  NAV" was removed but not renumbered. Cosmetic only — doesn't affect
  behaviour — but worth a cleanup pass if you're already restructuring the
  file.
- **`assets/stamps/`** is currently empty (all stamps are inline SVG in
  fragments, by design — see the README in that folder). Not a bug, just
  worth knowing before you go looking for stamp assets there.

---

## How this doc stays honest

The previous `README.md` in this repo described a codebase that didn't
match the actual files: a `#drawer-interior`/`#desk` naming scheme that the
HTML/CSS/JS hadn't fully adopted (they still used `#canvas`/`#drawer-pile`
in places), a `syncInteriorOpen()`/`syncInteriorClose()` animation that was
never written, and a `#letter-overlay` modal that had been replaced by the
zoom system without the docs catching up. None of that was caught until
this pass, because nothing forced the doc and the code to agree.

There's no automated check for this (no build step to run one in) — it's
enforced by convention only: **when you change behaviour, update this file
in the same commit.** If you're an AI engineer picking up a task here and
you notice this file describing something the code doesn't do, fix the
mismatch (pick whichever side reflects the intended, working behaviour) as
part of your change, and note it in the changelog below.

---

## Change log

| Date | Change | Files affected |
|---|---|---|
| 2026-08-27 | Finished the `#canvas → #drawer-interior`, `.canvas--pile → .drawer-interior--pile`, `#drawer-pile → #desk`, `#drawer-pile-empty → #desk-empty` rename consistently across HTML/CSS/JS (previously inconsistent — see "How this doc stays honest"). | `index.html`, `pages/chapter-two/index.html`, `css/main.css`, `js/loader.js`, `js/rustle.js` |
| 2026-08-27 | Extracted the duplicated drawer-pull IIFE out of `index.html` and `pages/chapter-two/index.html` into a shared `js/drawer.js` ES module. | `index.html`, `pages/chapter-two/index.html`, `js/drawer.js` (new) |
| 2026-08-27 | Reorganised `mail/*.html` (50 files) into category subfolders (`postcards/`, `envelopes/`, `letters/`, `cards/`, `mailers/`, `clippings/`, `notes/`, `photos/`, `objects/`, `misc/`) and updated `src` paths in `mail/manifest.js` to match. | `mail/**`, `mail/manifest.js` |
| 2026-08-27 | Replaced the previous `README.md` (which had drifted out of sync with the code — see above) with this `CLAUDE.md` as the architecture reference, and wrote a new human-facing `README.md`. | `README.md`, `CLAUDE.md` (new) |
| 2026-06-21 (prior pass, incompletely applied) | Attempted rename `#canvas` → `#drawer-interior`, `#drawer-pile` → `#desk` across the project. | `index.html`, `pages/chapter-two/index.html`, `js/loader.js`, `js/rustle.js`, `css/main.css`, `world.config.js` |
