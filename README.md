# Bob’s List — Split Data PWA (v2026.12.30-1)

## Structure
- `index.html` — Fetches `./data/grocery.json` and `./data/seasonality.json` in parallel, builds `window.BOBS_DATA`, then loads `./app.js`.
- `sw.js` — Precaches `CORE_ASSETS` including `./data/grocery.json` and `./data/seasonality.json` under `bobs-list-v2026.12.30-1`.
- `manifest.json` — PWA manifest.
- `data/grocery.json` — Aisles, months, staples, and app metadata.
- `data/seasonality.json` — Produce catalog and research sources (note: starter set from the previous turn; merge your full 146-item dataset before production deploy).
- `data-src/` — Authoring CSVs (`grocery_staples.csv`, `produce_seasonality.csv`) and `build_data.py`.

## Run locally
```bash
python -m http.server 8000
```
Open `http://localhost:8000`.
