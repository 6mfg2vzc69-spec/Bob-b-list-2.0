# Bob’s List — Split Data PWA (v2026.12.30-5)

## Structure
- `index.html` — Fetches `./data/grocery.json` and `./data/seasonality.json` in parallel, builds `window.BOBS_DATA`, then loads `./app.js`.
- `sw.js` — Precaches core assets under `bobs-list-v2026.12.30-5`. Network-first for HTML/JS/CSS; stale-while-revalidate for data + icons.
- `manifest.json` — PWA manifest.
- `data/grocery.json` — Aisles (with icon + colours), months, staples, catalogue, subcategory order, organic labels, metadata.
- `data/seasonality.json` — Produce catalog (with `group`, `kind`, `emoji`, `hue`, `subcategory`, month entries including `ukSeason`) and research sources.
- `app.js` — UI, state, and list behaviour. Presentation and taxonomy come from the JSON files.
- `icons/emoji/` — Self-hosted Twemoji SVG subset (produce, aisles, nav). Unicode stays in data; UI renders SVGs with text fallback.

## Data fields (produce)
Each item in `seasonality.json` → `produce[]` should include:
- `group`: `"fruit"` | `"vegetable"` | `"herb"`
- `kind`: `"fruit"` | `"veg"` | `"citrus"` | `"leaf"` (display tint helper)
- `emoji`, `hue`: `[h, s]` for card colour
- `subcategory`: e.g. Fruit, Berries, Vegetables, Herbs
- `months[n].ukSeason`: boolean when the origin is UK seasonal
- Unique `id` per item (required)

## Deploy notes
1. Bump `CACHE_NAME` in `sw.js` and `APP_VERSION` in `app.js` together (keep the JSON `meta.version` in sync).
2. Push; wait for GitHub Pages to rebuild.
3. Hard-refresh or use **Check for update** in the More screen.

## Run locally
```bash
python -m http.server 8000
```
Open `http://localhost:8000`.


## Icons (Twemoji)
Produce and aisle icons use a **self-hosted subset** of [Twemoji](https://github.com/jdecked/twemoji) (jdecked community fork), licensed under **CC-BY 4.0**. Copyright © Twitter, Inc. and other contributors. Unicode code points stay in the JSON; the UI renders SVGs from `icons/emoji/` with a text fallback so list rows never show a blank icon.

### Adding a new produce emoji
1. Set `emoji` on the item in `data/seasonality.json`.
2. Add the matching SVG from jdecked/twemoji into `icons/emoji/{codepoints}.svg` (omit U+FE0F; e.g. 🍎 → `1f34e.svg`).
3. Append that path to `EMOJI_ASSETS` in `sw.js` (or regenerate the list from the folder).
4. Bump `CACHE_NAME` / `APP_VERSION` / JSON `meta.version` together.
