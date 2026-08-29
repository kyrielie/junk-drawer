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
| 2026-08-28 | Fixed initial `aria-hidden` inversion on `#drawer`/`#drawer-interior` (the visible, interactive pull-tab was hidden from assistive tech from first paint; the covered interior wasn't). Fixed `bindDrag()` in `rustle.js` creating a second live set of pointer listeners when a piece is re-bound after `sendToDrawer()` (caused an audible duplicate un-throttled rustle sound on pickup, plus stale-container side effects) — it now tears down its previous listener set before adding a new one. Corrected `WORLD.images[].usedOn` bookkeeping (and the mirrored table in `assets/media/README.md`), which named fragments that don't actually contain an `<img>`/`{{images[N]}}` reference; updated to the real consuming fragments. Changed the root `index.html`'s `og:image` from an absolute `/assets/...` path to a relative one, matching `pages/chapter-two/index.html`'s existing (correct) handling of the GitHub Pages project-subpath issue. Removed the dead `#desktop-nav`/`#desktop-canvas`/`#desktop-empty`/`#desktop-count` CSS (main.css section 30) after confirming zero references anywhere in the repo. | `index.html`, `pages/chapter-two/index.html`, `js/rustle.js`, `world.config.js`, `assets/media/README.md`, `css/main.css`, `CLAUDE.md` |
| 2026-08-27 | Added "Aesthetic direction" (a standalone flat/playful style brief, based on indestructibletype.com's actual source — not applied to Postcard's own kraft-paper look) and "Workflow for AI engineers" (plan-then-approve, diff-file delivery) sections. | `CLAUDE.md` |
| 2026-08-27 | Finished the `#canvas → #drawer-interior`, `.canvas--pile → .drawer-interior--pile`, `#drawer-pile → #desk`, `#drawer-pile-empty → #desk-empty` rename consistently across HTML/CSS/JS (previously inconsistent — see "How this doc stays honest"). | `index.html`, `pages/chapter-two/index.html`, `css/main.css`, `js/loader.js`, `js/rustle.js` |
| 2026-08-27 | Extracted the duplicated drawer-pull IIFE out of `index.html` and `pages/chapter-two/index.html` into a shared `js/drawer.js` ES module. | `index.html`, `pages/chapter-two/index.html`, `js/drawer.js` (new) |
| 2026-08-27 | Reorganised `mail/*.html` (50 files) into category subfolders (`postcards/`, `envelopes/`, `letters/`, `cards/`, `mailers/`, `clippings/`, `notes/`, `photos/`, `objects/`, `misc/`) and updated `src` paths in `mail/manifest.js` to match. | `mail/**`, `mail/manifest.js` |
| 2026-08-27 | Replaced the previous `README.md` (which had drifted out of sync with the code — see above) with this `CLAUDE.md` as the architecture reference, and wrote a new human-facing `README.md`. | `README.md`, `CLAUDE.md` (new) |
| 2026-06-21 (prior pass, incompletely applied) | Attempted rename `#canvas` → `#drawer-interior`, `#drawer-pile` → `#desk` across the project. | `index.html`, `pages/chapter-two/index.html`, `js/loader.js`, `js/rustle.js`, `css/main.css`, `world.config.js` |
