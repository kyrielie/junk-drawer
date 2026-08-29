# Postcard — Project Instructions & Current-State Index

This is the onboarding brief for an AI engineer (or human) picking up this
project cold. It's split into discrete files by concern — read this index
first, then follow the links for the area you're touching. Don't assume any
single file is complete on its own; the split exists so each file stays
focused, not so they can be read in isolation of each other.

## tl;dr

- It's a static site: HTML/CSS/JS, no build step, no framework, no npm.
- A fictional pile of physical mail sits inside a drawer. The user pulls the
  drawer open, drags pieces, opens envelopes, flips postcards, and can "send"
  pieces from the drawer's interior onto the desk. See `architecture.md` for
  the full mental model — get the drawer/desk/interior naming wrong and
  everything else in this project will confuse you.
- All mail content lives in standalone HTML fragments in `/mail/`, fetched
  at runtime by `js/loader.js`, token-substituted against `world.config.js`,
  and injected into `#drawer-interior`. `js/rustle.js` then wires up
  interaction.
- `world.config.js` is the single content/config source of truth. Don't
  hardcode narrative content into fragments if a token already exists.
- 50 fragments exist in `/mail/` today across postcards, envelopes, letters,
  junk mailers, greeting cards, circulars, clippings, notes, photos, a menu,
  and desk objects — see `architecture.md` §File map for the current
  catalog.

## Directory map (this docs/ set)

```
docs/
  index.md                 — this file: onboarding + map
  architecture.md           — mental model, DOM IDs, CSS classes, file map,
                               data flow, drawer mechanic, rustle.js
                               reference, CSS section index, naming
                               reference, why no framework/build step
  adding-content.md         — how to add a mail piece or chapter, world
                               config token list, output format, no-
                               narrative-obligation policy
  code-standards.md         — forbidden/required patterns, transform
                               architecture, image spec, visual spec
                               (palette/typography/shadow/rotation), JS
                               section-header format
  aesthetic-direction.md    — the indestructibletype.com-derived reference
                               style (Patterns 1 & 2, NOT Postcard's own
                               look) plus Pattern 3 (ad-postcard pieces,
                               which ARE part of Postcard's own system),
                               reference discipline, text-fit discipline
  working-guidelines.md     — plan-first/diff-delivery process, junk-mail
                               category research, CSS-art-not-images,
                               deployment target, desktop-only scope,
                               photos-on-request, accessibility, when to
                               ask instead of guessing
  project-status.md         — known tech debt, how this doc set stays
                               honest, full change log
```

## Where to start for a given task

| You're doing this... | Start here |
|---|---|
| Learning how the site is structured/wired | `architecture.md` |
| Adding a new mail fragment or chapter | `adding-content.md`, then `code-standards.md` |
| Writing any CSS/SVG/JS | `code-standards.md` |
| Designing a new ad-postcard/flyer-style piece | `aesthetic-direction.md` §Pattern 3, then `working-guidelines.md` §Reference discipline |
| Anything indestructibletype.com-style (unrelated future work) | `aesthetic-direction.md` §Patterns 1–2 |
| Not sure if something's in scope, or need a process reminder | `working-guidelines.md` |
| Wondering if a known bug/gap affects your change | `project-status.md` |

## The one rule that applies everywhere

**Update the relevant doc in the same commit as any change that affects
it** — a renamed ID, a moved file, a new interaction, a new page, a new
design pattern. See `project-status.md` §How this doc set stays honest for
what happens when that rule gets skipped (it has, before).
