# Aesthetic Direction

> Part of the docs/ set — see [index.md](./index.md) for the full map.

This is Postcard's own visual identity — not a moodboard for hypothetical
future work. Every mail piece in the drawer is designed against this brief.
For the literal token values (hex colors, font stacks, shadow values), see
`docs/code-standards.md` §Visual spec — that table is the non-negotiable
source of truth; this doc explains what those tokens are *for* and why the
site looks the way it does.

## The mental model: a real drawer of mail, not a webpage

Postcard isn't a website with a mail theme — it's a physical pile of found
mail that happens to be rendered in a browser. Every visual decision follows
from that one fact:

- **Light source is fixed, top-left**, and every shadow is offset
  bottom-right to match — real light doesn't move depending on which
  element you're looking at.
- **Shadows are always warm brown** (`rgba(80,55,30, ...)`), never black.
  Black shadows read as UI chrome; warm-brown shadows read as paper
  sitting on a wooden desk.
- **Nothing is perfectly aligned.** Every piece carries its own small
  rotation (`data-rot`, roughly −14° to +16°), and no two nearby pieces
  share an angle. A stack of real mail was never squared up by hand — a
  page that looks too tidy reads as designed, which breaks the illusion.
- **Interaction is physical, not chrome-driven.** Hovering lifts a piece
  off the pile (deeper shadow, small translateY) the way picking something
  up would; there's no separate "UI" layer of buttons and menus sitting on
  top of the scene. Dragging repositions pieces directly. Opening an
  envelope swings a flap and lets a letter rise out of it, the way opening
  a real one would, instead of cutting to a different screen.

## Material language

- **Surface & palette**: warm oak desk underneath, kraft/aged-paper/manila
  tones for the pieces themselves — never a neutral white-page background.
  The full palette is muted and earth-toned on purpose (see the token
  table in `code-standards.md`); nothing in the base system uses a bright
  or saturated color — see the one deliberate exception below.
- **Typography is a cast of three-ish voices, not one font doing
  everything**: a typewriter face for body copy and labels (the site's
  "default voice" — most mail is typed or printed), a handwritten script
  reserved for actually-handwritten content (personal notes, signatures,
  margin notes — never used for anything the recipient needs that isn't
  also available in a non-cursive form nearby), a letterpress/stencil-ish
  display face for logos and headers, and a serif print face for
  professionally-printed mail copy (clippings, official notices). Which
  voice a piece uses is a description of who supposedly produced that
  piece of mail, not a free styling choice.
- **Texture is hand-built CSS/SVG, never imagery.** Tape, stamps,
  postmarks, rubber stamps, barcodes, paper grain — all of it is
  hand-authored CSS/SVG, the same way a prop department would build a
  physical mail pile rather than photograph one. Raster images, icon
  fonts, and icon libraries are off the table as a shortcut for anything
  CSS/SVG can render (see `code-standards.md` §Forbidden). Photographs are
  the one explicit exception, and only ever on direct request — the
  default `[ photo ]` placeholder fallback is the intended resting state,
  not a bug.

## The one deliberate exception: mail-order advertisement postcards

`.ad-postcard` pieces (retail/mail-order flyers like `postcard-nursery-01`)
are the single place the base palette and type system don't apply, and
that's intentional: they're meant to read as a real period piece of
commercial print translated into the drawer, the way a personal letter
reads as a real period letter. Real mail-order catalog flyers (Burpee,
Gurney's, Sheridan Nurseries, etc.) never used a typewriter/handwritten
voice — they were commercial print, and should look like it:

- **Typography**: a rounded, friendly display sans for headlines/pricing
  paired with a plain rounded sans for body copy (`--font-ad-display` /
  `--font-ad-body`, chosen fresh per piece — see `code-standards.md`). No
  monospace, no typewriter face, no handwriting font anywhere on an
  `.ad-postcard`.
- **Color**: bright, saturated, even garish — real retail flyers sell with
  color. Each advertiser gets its own 1–2 loud brand colors chosen for
  what it's selling, not a shared muted palette, not earth tones. Flat
  fills, no gradients.
- **Imagery**: one large illustrated hero graphic dominating the layout
  the way it would on a real flyer, not a small corner icon or quiet
  watermark.
- **Physical behavior stays Postcard's, unchanged.** These are still
  physical objects in the drawer pile — hover/rest use the same
  `--shadow-paper` / `--shadow-paper-hover` + `--transition-lift` system
  as every other piece. An `.ad-postcard` is a physical object being
  picked up, not a web tile revealing itself on hover; the bright colors
  and big image are visible at rest, same as a real flyer sitting in the
  pile.

## Reference discipline (required before drawing any ad-postcard object icon)

Product icons/illustrations on `.ad-postcard` and grid-catalog pieces must
be based on an actual looked-up reference image, not drawn from general
memory of "what a thing looks like." Memory defaults to the most generic
or first-guess shape (e.g. a mulch bag drawn as a sack instead of the flat
rectangular poly bag with a printed label band that real mulch bags use)
and it's wrong often enough that it isn't a shortcut worth taking. Before
drawing a new product icon:

1. Image-search the real product/package (e.g. "mulch bag retail
   package," "perennial nursery pot tag," "patio stone pallet").
2. Base the icon's silhouette, proportions, and any printed
   text/branding on what the reference actually shows — not on the
   nearest cliché shape.
3. Show the reference alongside the first draft of the icon so it can be
   confirmed before it's reused elsewhere in the piece or copied to other
   pieces.

This applies per-icon, not just once per piece — a garden center flyer's
tree, shrub, mulch, and stone icons each need their own reference check.

## Text-fit discipline (required for any text placed inside a shape)

Any label, price, or brand name placed inside an icon, sticker, or badge
must actually fit the shape's available width/height at the font size
used — don't eyeball it. Before finalizing:

1. Know the container's real pixel width at the text's baseline (e.g. a
   label band inside an SVG icon, not the icon's full bounding box).
2. Check the text against that width — estimate glyph width conservatively
   (bold condensed sans averages ~0.6× font-size per character; wider
   faces run higher) and leave real margin, not a pixel-perfect fit.
3. When in doubt, drop to a smaller size, abbreviate, wrap to a second
   line, or shrink letter-spacing — don't let text visually overrun its
   shape's edges.

### Reusable prompt

> Design this piece as a physical object in a real pile of mail, not a web
> component: warm-brown shadows offset bottom-right, a fixed top-left light
> source, a small unique rotation, and hand-built CSS/SVG texture — never
> raster images or icon fonts. Pick the typewriter, handwritten, letterpress,
> or print voice based on who supposedly produced this piece of mail, not
> by preference. Unless this is an `.ad-postcard`, stay inside the muted
> kraft/earth-tone palette — no bright or saturated color, no gradients.

---
