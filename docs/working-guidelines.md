# Working Guidelines

> Part of the docs/ set — see [index.md](./index.md) for the full map.
> Standing process and content policy for anyone (AI or human) working on
> this repo, layered on top of the architecture facts in `docs/architecture.md`.

---

## Plan first, diff-file delivery

- **Plan first, then wait for explicit approval before writing or editing
  any file.** Describe what you intend to change and why; don't implement
  until the person confirms.
- **Deliver non-trivial changes as diff files** (unified `diff`/`.patch`
  format) for review, rather than silently applying changes and handing
  back a full re-zipped copy of the repo. Small, obviously-safe doc
  clarifications can be applied directly if asked to.
- **Update the relevant doc in the same commit** as any change that affects
  it — a renamed ID, a moved file, a new interaction, a new page. Treat
  `docs/` as a living spec, not a snapshot (see `docs/project-status.md`,
  "How this doc set stays honest").

## Junk mail research — use real categories, not invented ones

Before building a new "junk mail" fragment, ground it in an actual category
of real-world direct mail rather than inventing a generic ad. The
established categories (per USPS/direct-marketing industry sources):
advertising circulars, coupon/savings envelopes (ValPak-style), catalogs,
mail-order CD/book/video clubs, "pre-approved" credit or insurance offers,
charity/non-profit solicitations, magazine subscription offers,
sweepstakes/prize mailers, warranty/product-registration mailers, political
campaign mail, and grocery/local-business circulars. This project already
has working examples of most of these (see `docs/architecture.md`'s file
map for the current fragment catalog). Categories not yet represented that
would be reasonable additions: insurance offers, warranty/registration
cards, "occupant"-addressed generic mail. When in doubt about a category's
real-world conventions (layout, disclaimers, urgency language), say what's
uncertain rather than guessing at specifics like real company names or
legal copy.

## Reference discipline (required before drawing any ad-postcard object icon)

Product icons/illustrations on ad-postcard and grid-catalog pieces (see
`docs/aesthetic-direction.md` §The one deliberate exception) must be based
on an actual looked-up reference image, not drawn from general memory of
"what a thing looks like." Memory defaults to the most generic or
first-guess shape and it's wrong often enough that it isn't a shortcut
worth taking. Before
drawing a new product icon:

1. Image-search the real product/package.
2. Base the icon's silhouette, proportions, and any printed text/branding
   on what the reference actually shows — not on the nearest cliché shape.
3. Show the reference alongside the first draft of the icon so it can be
   confirmed before it's reused elsewhere in the piece or copied to other
   pieces.

This applies per-icon, not just once per piece.

## Text-fit discipline (required for any text placed inside a shape)

Any label, price, or brand name placed inside an icon, sticker, or badge
must actually fit the shape's available width/height at the font size
used — don't eyeball it. Before finalizing: know the container's real
pixel width at the text's baseline; check the text against that width with
a conservative glyph-width estimate; when in doubt, drop to a smaller size,
abbreviate, wrap, or shrink letter-spacing rather than let text overrun a
shape's edges.

## Custom CSS art, not images, by default

Use hand-built CSS/SVG for all visual texture — paper grain, tape, stamps,
postmarks, rubber stamps, barcodes, illustrations on stamps/postcards — as
the project already does throughout. Do not introduce raster images,
external image URLs, icon fonts, or icon libraries as a shortcut for
something CSS/SVG can render. Photos are the one explicit exception, and
only on user request (see below).

## Photos only on request; SVG otherwise

Default to SVG/CSS for any pictorial content (postcard front scenes, photo
stand-ins, illustrations). Only wire up a real `<img>` pointing at an actual
photo file if the user explicitly asks for a photograph in a specific
piece. Until then, keep using the `img-frame` + `onerror` fallback pattern
(`docs/code-standards.md`) — it already degrades to a "[ photo ]"
placeholder by design, which is the desired default state, not a bug to
"fix" by adding stock photography.

## Deployment target: GitHub Pages

- Keep all paths relative (no leading `/`) so the site works correctly when
  served from a project subpath (`username.github.io/postcard/`), not just
  a domain root.
- No build step, no bundler, no `package.json` — if a future feature seems
  to need npm, find a CDN-free / vanilla-JS way to do it instead (see
  `docs/architecture.md` §Why no framework).
- Verify `type="module"` scripts and `fetch()`-based fragment loading over
  an actual local HTTP server before assuming something works — `file://`
  testing gives false negatives for module imports.

## Desktop-only, no scrolling

Design and build for a fixed desktop viewport. Don't reintroduce
scroll-driven mechanics. There is currently no responsive/mobile layout and
none is in scope; don't spend effort on breakpoints unless asked.

## Accessibility

Follow WCAG-aligned practice for everything new: real `<button>`/`role`
semantics (not clickable `<div>`s) for anything interactive, `aria-label`
on icon-only controls, visible `:focus-visible` states, respect for
`prefers-reduced-motion`, and sufficient color contrast for body/print
text. Handwritten-script (`Caveat`) text is decorative/personal-voice
content, not primary information — don't rely on it alone to convey
anything the recipient needs that isn't also available in a non-cursive
form nearby.

## If you are uncertain

Do not invent physical mail formats you are not sure about. Ask before
generating content for categories not already covered in the fragment
catalog (`docs/architecture.md`) or the junk-mail category list above —
e.g. brand-new junk mailer subtypes, newspaper masthead designs, or any
element requiring a real-world brand/content decision. State what you need
from the user before producing the HTML.
