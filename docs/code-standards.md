# Code Standards

> Part of the docs/ set — see [index.md](./index.md) for the full map.
> These rules are non-negotiable — never violate them regardless of what a
> specific task seems to call for.

---

## Forbidden

If you write any of these, stop and rewrite:

- `document.write()`
- `alert()`, `confirm()`, `prompt()`
- External image URLs (Unsplash, placeholder.com, via.placeholder, etc.)
- Emoji inside SVG elements — use paths only
- Hardcoded names or addresses in HTML — use `{{template.variables}}`
- Inline `<script>` tags inside mail fragment files
- CSS that sets `transform` directly from more than one system — all
  transforms compose through `setTransform(el)`
- Black drop shadows — always use warm brown: `rgba(80,55,30,0.35)`
- Centered, symmetrical headers — the indie web aesthetic is asymmetric

## Required in every response that includes code

- Images always use the `onerror` fallback pattern (see Image spec below)
- Barcodes generated via `generateBarcode(el)` after fragment injection —
  never inline (already exported from `rustle.js`; import/call it, don't
  reimplement it)
- Stamps are inline SVG with perforated border paths — no emoji, no raster
- Names/addresses are `{{template.variables}}` resolved by `loader.js` at
  runtime
- Every mail piece's **content root** (not a redundant extra wrapper — see
  `docs/tech-debt.md`) ends up, after injection, with: `class="mail-piece"`,
  `data-rot`, `data-id`/`id` — but these are supplied by
  `loader.js`, not hand-authored in the fragment itself

## Transform architecture — one function rules all movement

All movement systems write through this single function. Never set
`el.style.transform` anywhere else. Current live version, in `js/rustle.js`:

```js
function setTransform(el) {
  const rot    = parseFloat(el.dataset.rot || '0');
  const liftPx = el.dataset.hover === 'true' ? -4 : 0;
  el.style.transform = `rotate(${rot}deg) translateY(${liftPx}px)`;
}
```

(Internal-only — not exported. Everything that needs it lives in `rustle.js`.)

Zoom/flip interactions (see `docs/architecture.md`) also compose through
this same function rather than setting a competing transform directly.

## Image spec — use this exact pattern, no exceptions

```html
<div class="img-frame">
  <img src="./assets/media/IMAGEID.jpg"
       alt="DESCRIPTION"
       onerror="this.closest('.img-frame').classList.add('img-missing')">
</div>
```

Missing images show a warm tan placeholder with "[ photo ]" label. Never use
a real URL. Never use a colored div without the `onerror` pattern. Currently
true for every image reference in the project — there are no real photo
files checked in (`assets/media/README.md` documents five expected
filenames that don't exist yet).

## Visual spec — non-negotiable

- Surface: warm oak/kraft desk, not a neutral background.
- Light source: top-left. Shadows always offset bottom-right.
- Paper shadow (current live value, `--shadow-paper` in `main.css`):
  ```css
  box-shadow: 3px 5px 8px rgba(80,55,30,0.35),
              1px 2px 3px rgba(80,55,30,0.20),
              inset 0 0 0 1px rgba(255,255,255,0.40);
  ```
  Hover/lift state uses `--shadow-paper-hover` (deeper, same warm-brown
  family) — see `docs/aesthetic-direction.md` §The one deliberate
  exception for how this applies to ad-postcard pieces specifically.
- Tape: semi-transparent yellow div, never an image, always rotated ±5–25°.
- Stamps: inline SVG with scalloped perforation border, denomination, simple
  path illustration — 5 designs in active use: flora / mountain(landscape) /
  bird / geometric / firstclass.
- Rotations: stored in `data-rot`, range −14° to +16°, unique per nearby
  piece (avoid stacking two pieces at the identical angle).

### Color palette (custom properties — never use a literal if a variable exists)

| Token | Value |
|---|---|
| `--color-paper-white` | `#FAFAF5` |
| `--color-aged-paper` | `#F2ECD8` |
| `--color-manila` | `#D4B896` |
| `--color-ink-black` | `#1A1A1A` |
| `--color-stamp-red` | `#C0392B` |
| `--color-stamp-blue` | `#2471A3` |
| `--color-usps-blue` | `#004B87` |
| `--color-cancellation-purple` | `#6C3483` |

### Typography

| Token | Font | Use |
|---|---|---|
| `--font-body` | Courier Prime | Body/labels |
| `--font-handwritten` | Caveat | Handwritten notes |
| `--font-logo` | Special Elite | Headers/logo |
| `--font-print` | IM Fell English | Printed mail copy |

Ad-postcard pieces (see `docs/aesthetic-direction.md`) use a separate
`--font-ad-display`/`--font-ad-body` pair instead, chosen fresh per piece
— see that doc before reusing a font pairing across two ad pieces.

## Output format

When producing JS, always group into labeled sections:

```
// ── WORLD LOADER ──
// ── TRANSFORM ENGINE ──
// ── PARALLAX ──
// ── RUSTLE & HOVER ──
// ── ENVELOPE FLAP ──
// ── BARCODE GENERATOR ──
```

Keep the `PARALLAX` section header even though the system is currently
empty/removed — don't silently delete documented dead-system markers, note
removal explicitly instead (see `docs/tech-debt.md`).

See `docs/adding-content.md` for the mail-fragment header comment format.
