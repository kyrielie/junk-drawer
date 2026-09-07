# Project Status

> Part of the docs/ set — see [index.md](./index.md) for the full map.

---

## Known tech debt

- ~~**Dead CSS**: `#desktop-nav` / `#desktop-canvas` / `#desktop-empty` /
  `#desktop-count` in `main.css` (section 30)~~ — removed 2026-08-28, see
  changelog. Confirmed unreferenced by any HTML/JS in the repo before
  deletion.
- **CSS section numbering** has a duplicate "21" and a gap where "3. SITE
  NAV" was removed but not renumbered. Cosmetic only — doesn't affect
  behaviour — but worth a cleanup pass if you're already restructuring the
  file.
- **`js/rustle.js`'s `SHADOW_REST`/`SHADOW_HOVER`/`PIECE_SHADOW` constants
  duplicate values that also live in `css/main.css` as `--shadow-paper`/
  `--shadow-paper-hover` and the piece-specific `#id{box-shadow}` rules.**
  JS can't read a CSS custom property's computed value without a DOM
  round-trip, so this duplication is intentional for now, not an oversight
  — but if either value ever changes, the other needs to change too. Worth
  a single source of truth (e.g. reading via `getComputedStyle`) if this
  becomes a real maintenance pain.
- **`assets/stamps/`** is currently empty (all stamps are inline SVG in
  fragments, by design — see the README in that folder). Not a bug, just
  worth knowing before you go looking for stamp assets there.
- **`assets/og-preview.jpg`** is referenced by both pages' `og:image` meta
  tag but doesn't exist in the repo yet. Not a code bug (nothing breaks —
  it's just a 404 on link-preview crawls) but worth dropping a real image
  in before this ships anywhere it'll get shared.

---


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


---

## Change log

| Date | Change | Files affected |
|---|---|---|
| 2026-09-03 | Design-audit incorporation, pass 2 (piece-specific CSS/JS fixes; the shadow fix required deviating from the audit's proposed approach — see below). Fixed the `!important` box-shadow bug on `circular-grocery-01`/`card-wedding-01`/`mailer-campaign-01`: the audit's fix assumed a CSS `:hover`-driven shadow, but this site's hover shadow is actually set by `rustle.js` (`onPieceEnter`/`onPieceLeave`) writing an inline `style.boxShadow`, which an `!important` external rule always beats — so these three pieces' shadows never visibly changed on hover. Adapted the fix for the real architecture: added a `PIECE_SHADOW` lookup map in `rustle.js` and dropped `!important` from the three CSS rules. Fixed `#postcard-beach-01`/`#postcard-forest-01`'s size overrides, which targeted the `.mail-piece` wrapper (no intrinsic box) instead of the child `.postcard` element that actually has width/height — both overrides were silent no-ops. Found and fixed a related, wider bug while doing the planned `.mail-address--dotmatrix` class rename: 7 fragments (`card-wedding-01`, `envelope-charity-01`, `envelope-credit-01`, `mailer-aol-01`, `mailer-campaign-01`, `postcard-nursery-01`, and `mailer-valpak-01` from pass 1) used a `mail-address__name`/`__line` class naming that never matched any CSS selector — the real site-wide convention is `.address-name`/`.address-street`/`.address-cityline` — so bold names, handwritten-variant sizing, and window sizing silently never applied on those pieces. Left `mailer-columbia-01` and `summons-court-01` on the old classes since both get full markup rewrites in upcoming passes. Also found and fixed, unrelated to the audit: a stray `.gitignore` rule (`Postcards/`) was silently excluding all of `mail/postcards/` from version control (case-insensitive match) — committed separately. | `css/main.css`, `js/rustle.js`, `mail/cards/card-wedding-01.html`, `mail/envelopes/envelope-charity-01.html`, `mail/envelopes/envelope-credit-01.html`, `mail/mailers/mailer-aol-01.html`, `mail/mailers/mailer-campaign-01.html`, `mail/postcards/postcard-nursery-01.html` |
| 2026-09-03 | Design-audit incorporation, pass 1 (small/mechanical changes; see `mail-piece-design-audit-fixed.html` for the source review). Removed `obj-airmail-label`, `obj-postmark-deco`, and `obj-wax-seal` — decorative desk props that didn't hold up on review — along with their manifest entries, CSS rules, and `world.config.js` tokens. Renamed the ValPak piece from `envelope-valpak-01` to `mailer-valpak-01` (moved `mail/envelopes/` → `mail/mailers/`) since it's a flat printed mailer with no flap/fold mechanic, not a true envelope — id/path now match what it actually is. Updated fragment-count references (~50 → ~47) in `README.md` and `docs/index.md`/`architecture.md`. More passes to follow: shared flip-mechanic CSS fixes, the `mailer-columbia-01` rebuild onto `.envelope--manila`, and the new trifold mechanic for `summons-court-01`/`menu-restaurant-01`. | `mail/manifest.js`, `mail/objects/*` (3 removed), `mail/envelopes/envelope-valpak-01.html` → `mail/mailers/mailer-valpak-01.html`, `css/main.css`, `world.config.js`, `README.md`, `docs/index.md`, `docs/architecture.md` |
| 2026-08-28 | Fixed initial `aria-hidden` inversion on `#drawer`/`#drawer-interior` (the visible, interactive pull-tab was hidden from assistive tech from first paint; the covered interior wasn't). Fixed `bindDrag()` in `rustle.js` creating a second live set of pointer listeners when a piece is re-bound after `sendToDrawer()` (caused an audible duplicate un-throttled rustle sound on pickup, plus stale-container side effects) — it now tears down its previous listener set before adding a new one. Corrected `WORLD.images[].usedOn` bookkeeping (and the mirrored table in `assets/media/README.md`), which named fragments that don't actually contain an `<img>`/`{{images[N]}}` reference; updated to the real consuming fragments. Changed the root `index.html`'s `og:image` from an absolute `/assets/...` path to a relative one, matching `pages/chapter-two/index.html`'s existing (correct) handling of the GitHub Pages project-subpath issue. Removed the dead `#desktop-nav`/`#desktop-canvas`/`#desktop-empty`/`#desktop-count` CSS (main.css section 30) after confirming zero references anywhere in the repo. | `index.html`, `pages/chapter-two/index.html`, `js/rustle.js`, `world.config.js`, `assets/media/README.md`, `css/main.css`, `CLAUDE.md` |
| 2026-08-27 | Added "Aesthetic direction" (a standalone flat/playful style brief, based on indestructibletype.com's actual source — not applied to Postcard's own kraft-paper look) and "Workflow for AI engineers" (plan-then-approve, diff-file delivery) sections. | `CLAUDE.md` |
| 2026-08-27 | Finished the `#canvas → #drawer-interior`, `.canvas--pile → .drawer-interior--pile`, `#drawer-pile → #desk`, `#drawer-pile-empty → #desk-empty` rename consistently across HTML/CSS/JS (previously inconsistent — see "How this doc stays honest"). | `index.html`, `pages/chapter-two/index.html`, `css/main.css`, `js/loader.js`, `js/rustle.js` |
| 2026-08-27 | Extracted the duplicated drawer-pull IIFE out of `index.html` and `pages/chapter-two/index.html` into a shared `js/drawer.js` ES module. | `index.html`, `pages/chapter-two/index.html`, `js/drawer.js` (new) |
| 2026-08-27 | Reorganised `mail/*.html` (50 files) into category subfolders (`postcards/`, `envelopes/`, `letters/`, `cards/`, `mailers/`, `clippings/`, `notes/`, `photos/`, `objects/`, `misc/`) and updated `src` paths in `mail/manifest.js` to match. | `mail/**`, `mail/manifest.js` |
| 2026-08-27 | Replaced the previous `README.md` (which had drifted out of sync with the code — see above) with this `CLAUDE.md` as the architecture reference, and wrote a new human-facing `README.md`. | `README.md`, `CLAUDE.md` (new) |
| 2026-06-21 (prior pass, incompletely applied) | Attempted rename `#canvas` → `#drawer-interior`, `#drawer-pile` → `#desk` across the project. | `index.html`, `pages/chapter-two/index.html`, `js/loader.js`, `js/rustle.js`, `css/main.css`, `world.config.js` |
