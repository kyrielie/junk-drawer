# Aesthetic Direction

> Part of the docs/ set — see [index.md](./index.md) for the full map.

This is a **standalone style brief**, kept separate from Postcard's own
visual identity (kraft paper, muted earth tones, typewriter/handwritten
fonts — see the mental model at the top of this doc). It exists for
**future, unrelated** visual work in this workspace where a different,
flatter, more playful aesthetic is wanted. Don't apply it to Postcard's
existing pages without an explicit instruction to restyle Postcard itself.

It's modelled on [indestructibletype.com](https://indestructibletype.com), a
type foundry's site, based on its actual homepage source
(`home.css`/`home.html` for the type-specimen grid) and one of its
specimen pages (the `Marauder` font essay). Two distinct but related
patterns are worth separating:

### Pattern 1 — reveal-on-hover color identity (homepage grid)

The homepage is a stack of full-width tiles, one per typeface. **Each tile
is nearly blank at rest** — a transparent block with no visible fill, no
label, no image. On hover, three things happen at once, on *different*
timings:

- The tile's background floods with **one saturated, unique flat color**
  (a different hue per tile — sampled from the real site: `#355635` dark
  green, `#214478` navy, `#ffaacc` pink, `#F4E3D7` tan, `#f2ecd9` cream,
  `#d4d4d4` grey). No gradients, no photographic texture — one flat hue is
  the entire visual identity of that item.
- A large (`2em`), high-contrast label (black background, white text)
  slides in from the left and fades in.
- A preview image, invisible until now, fades in on top.

The **timing asymmetry is the trick**: the container's `width`/reveal
transition is slow (`0.4–0.5s`), while the color and opacity transitions
underneath it are fast (`0.1–0.3s`, sometimes as fast as `0.05s`). The
color and label seem to *snap* into a shape that's still expanding — it
reads as energetic and immediate rather than a uniform fade. Nothing is
crossfaded or eased uniformly; every property gets its own speed.

**The underlying principle, generalized:** don't design a page that looks
"finished" and then bolt hover states onto it. Design toward *absence* —
a plain, low-contrast rest state — and treat interaction as the moment the
page's actual personality (color, voice, image) is revealed. The interface
rewards curiosity instead of presenting everything up front.

### Pattern 2 — illustrated editorial specimen page (Marauder-style)

Individual content pages (the `Marauder` font essay is the concrete
example) pair a warm, first-person, slightly wistful essay voice — this
one is literally about mid-century children's-book typography and
nostalgia — with:

- **Hand-illustrated, warm, mid-century-style artwork** placed inline in
  the text flow at specific points (a bed, a snake, a box, a pirate — each
  image has its own id and hand-placed position), not a rigid image grid
  and not flat vector iconography. Illustration and text interleave the
  way the essay itself describes: *"text spills into the empty spaces
  between characters and buildings... text is part of the composition."*
- **Typography that performs its own content**: a paragraph about a
  character feeling "small and shy" is itself styled small; a paragraph
  about being "BOLD and LOUD" wraps those words in spans styled bold and
  loud. The type doesn't just describe the idea, it demonstrates it.
- **Real interactive tools embedded in the prose**, not marketing
  chrome around it — range sliders that live-adjust the variable font's
  weight and optical size with visible before/after text, toggle switches
  for stylistic alternates, and a `contenteditable` block so the visitor
  can type their own text into the specimen. The interactivity is
  functional (it demonstrates the product), not decorative.
- Large `.big`-class pull-quote paragraphs breaking up smaller body
  copy, and a subtle scroll-driven parallax on the page header.

### When to reach for which pattern

- A **landing/index page listing several items** (fonts, projects, pieces)
  → Pattern 1: minimal at rest, one saturated color + big label per item,
  asymmetric hover timing.
- **A single item's detail page** → Pattern 2: illustrated, warm,
  first-person voice, functional interactive demos woven into the prose,
  type that visually enacts what it's saying.

### Pattern 3 — mail-order advertisement postcards (part of Postcard's own system, not this reference brief)

Unlike Patterns 1 and 2 above, this pattern is **not** borrowed from
indestructibletype.com and **is** part of Postcard's own visual identity —
it governs `.ad-postcard` pieces specifically (retail/mail-order ads like
`postcard-nursery-01`), which are meant to read as a real period piece of
advertising mail translated into the drawer, the way a personal letter
reads as a real period letter. Real mail-order catalog flyers (Burpee,
Gurney's, Sheridan Nurseries, etc.) do **not** use the typewriter/kraft
voice the rest of Postcard uses for personal mail — they're commercial
print, and should look like it:

- **Typography:** a rounded, friendly display sans for headlines/pricing
  (e.g. `Fredoka`) paired with a plain rounded sans for body copy (e.g.
  `Nunito`) — `--font-ad-display` / `--font-ad-body`. No monospace, no
  typewriter face, no handwriting font anywhere on an `.ad-postcard`.
- **Color:** bright, saturated, even garish — real retail flyers sell with
  color. Each advertiser gets its own 1–2 loud brand colors chosen for
  what it's selling (not a shared palette, not muted/earth-toned). Flat
  fills, no gradients.
- **Imagery:** one large illustrated or photo-style hero image/graphic,
  not a small corner icon — imagery should dominate the layout the way it
  does on a real flyer, not sit as a quiet watermark.
- **Physical behavior stays Postcard's, unchanged:** these are still
  physical objects in the drawer pile. Rest/hover uses the existing
  `--shadow-paper` / `--shadow-paper-hover` + `--transition-lift` system
  exactly like every other piece — hover lifts the card off the pile
  (deeper shadow), nothing more. Do **not** borrow Pattern 1's reveal-on-
  hover color wash or hidden-at-rest treatment here — an `.ad-postcard` is
  a physical object being picked up, not a web tile revealing itself; the
  bright colors and big image are visible at rest, same as a real flyer
  sitting in the pile.

### Reference discipline (required before drawing any Pattern 3 object icon)

Product icons/illustrations on `.ad-postcard` and grid-catalog pieces must
be based on an actual looked-up reference image, not drawn from general
memory of "what a thing looks like." Memory defaults to the most generic
or first-guess shape (e.g. a mulch bag drawn as a sack instead of the
flat rectangular poly bag with a printed label band that real mulch bags
use) and it's wrong often enough that it isn't a shortcut worth taking.
Before drawing a new product icon:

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

### Text-fit discipline (required for any text placed inside a shape)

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

> Design a page that's nearly blank at rest and reveals its personality on
> interaction: flat, single saturated hue per item (no gradients), a bold
> high-contrast label, hover transitions where the container's motion is
> slow and everything inside it (color, opacity, image) snaps in fast —
> asymmetric timing, never one uniform fade. For content/detail pages,
> pair this with warm, hand-illustrated artwork placed inline with the
> text (not a grid), a first-person essay voice, typography that performs
> what it describes, and real interactive controls (sliders, toggles,
> editable text) embedded directly in the copy rather than as separate UI
> chrome.

---
