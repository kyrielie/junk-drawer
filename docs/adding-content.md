# Adding Content

> Part of the docs/ set — see [index.md](./index.md) for the full map.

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


---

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


---

## World config — single source of truth

Names, addresses, postmarks, and per-piece copy come from `world.config.js`,
never hardcoded into a fragment. In mail fragment HTML files, use only these
token forms:

- `{{recipient.name}} {{recipient.address}} {{recipient.city}} {{recipient.state}} {{recipient.zip}}`
- `{{sender.name}} {{sender.address}} {{sender.city}} {{sender.state}}`
- `{{postmark}}`
- The generic path-walk form for anything else: `{{config.<pieceKey>.<field>}}`,
  `{{images[n].<field>}}` — `loader.js` resolves dotted/bracketed paths
  generically on top of the `recipient.*`/`sender.*`/`postmark` fast path.

## Output format

When producing a new mail fragment, always open with this header comment:

```
<!-- [TYPE] | id:[data-id] | sender:[sender-id] | z:[z-index] | speed:[speed] -->
```

Every fragment's root element should be the content wrapper appropriate to
its type (`.postcard`, `.envelope`, `.mailer-*`, etc.) — never
`class="mail-piece"`, never its own `id` matching the manifest id, never its
own `data-rot`/`data-speed`. `loader.js` supplies all of that at injection
time. See `docs/tech-debt.md` for the list of existing fragments that still
violate this and need fixing.

## No narrative obligation — copy is placeholder

Don't invent or extend whatever fictional storyline currently lives in
`world.config.js`. Treat existing names/relationships/message copy as
explicitly placeholder — filler for the user to rewrite later. When a new
fragment needs copy, write plain, generic, low-stakes placeholder text in
the same spirit and put it in `world.config.js` under `config.<pieceKey>`,
not inline in the fragment. Don't advance a plot, resolve a relationship, or
add emotional stakes — that's the user's job, later, in the config file.
