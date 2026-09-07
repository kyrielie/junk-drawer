# Postcard

A scattered pile of found mail, in a drawer on your screen.

Pull the drawer open, drag pieces around, open envelopes, flip postcards,
read letters, and send the ones you want to keep out onto the desk. It's a
small, quiet, interactive scene — no accounts, no backend, nothing to
install. Just a static site.

---

## What's in the drawer

- **~47 hand-built mail fragments** — postcards, letters, junk mailers,
  newspaper clippings, greeting cards, and small desk objects (a pen, a
  letter opener, a strip of stamps), each its own small HTML file.
- **A shared narrative config** (`world.config.js`) — one recipient, a
  handful of senders, and a timeline of postmarks that every fragment draws
  from, so the story stays consistent across pieces.
- **Physical interactions** — drag-and-drop, envelope flaps that open,
  postcards that flip to their back, an in-place "zoom" to read a piece up
  close, and a drawer you pull open and push shut, all built with plain
  Pointer Events and CSS transitions.

## Tech stack

Plain HTML, CSS, and vanilla JavaScript (ES modules). No framework, no
bundler, no build step, no dependencies to install. This is deliberate — see
[`CLAUDE.md` → "Why no framework / no build step"](./CLAUDE.md#why-no-framework--no-build-step)
for the reasoning and for when that might change.

## Running it locally

Because `js/loader.js` fetches mail fragments with `fetch()`, the site needs
to be served over `http://`, not opened directly as a `file://` URL (browsers
block `fetch()` against `file://`). Any static file server works:

```bash
# Python (usually already installed)
python3 -m http.server 8000

# or, with Node
npx serve .
```

Then open `http://localhost:8000`.

## Project structure

```
index.html              Chapter One — the main page
pages/chapter-two/       A second chapter (scaffolded, currently empty)
world.config.js          Shared narrative data (senders, postmarks, recipient…)
css/main.css             All styles
js/                       loader.js, rustle.js, drawer.js, sound.js
mail/                     ~47 mail-piece fragments, grouped by type
assets/                   Images and (currently unused) standalone stamp SVGs
sounds/                   Rustle and drawer sound effects
```

For the full architecture — DOM structure, data flow, how the drawer
mechanic works, how to add a new mail piece or a new chapter, naming
conventions, and known tech debt — see **[`CLAUDE.md`](./CLAUDE.md)**. Read
it before making structural changes; it's kept up to date as the source of
truth for how this codebase fits together.

## Adding your own mail

The short version (full details in `CLAUDE.md`):

1. Drop a new fragment into the matching `mail/<category>/` folder.
2. Add an entry for it in `mail/manifest.js` (id, `src` path, sender,
   position, rotation).
3. If it needs a sender that doesn't exist yet, add one to
   `world.config.js`.

## Deployment

Pushing to `main` triggers `.github/workflows/static.yml`, which deploys the
repository root straight to GitHub Pages — no build step, nothing to
configure.

## Credits

Sound effects (see `licence.txt`):
- *Filling and organising a box.wav* by StudentTanita — [freesound.org/s/327151](https://freesound.org/s/327151/) — CC BY-NC 3.0
- *Furniture - Drawers open & close* by Vrymaa — [freesound.org/s/802695](https://freesound.org/s/802695/) — CC0

## License

MIT — see [`LICENSE`](./LICENSE).
