# vinmap

A 3D street map of Ocean Park 1 (Gia Lâm, Hà Nội), including VinUniversity, for finding food and getting there.

- **Pick, then start:** choose a place, pick motorbike or on foot, press Start. The view drops to the scooter seat or to walking height, and one button shows the whole route.
- **Touch:** drag to move, pinch to zoom, twist to turn, slide two fingers up or down to tilt, double tap to zoom in.
- **Navigation:** quickest road by motorbike or on foot, drawn as a blue line on the street, with turn directions, optional voice and automatic rerouting.
- **Position:** live GPS, or a simulated ride for trying it at a desk. Hold a finger on the map to set a different start.
- **Destination sign:** the chosen place carries a red sign with its name and distance in every view.
- **One search box:** nothing covers the map until you search. Keywords ("phở", "San Hô") show the matching places, their pins and the areas they are in at once, on the phone itself. A question ("quán phở gần VinUni còn mở") goes to the AI when it is sent and gets three shops with the reasons, hours, source and reliability; without the server below it is read by keywords.
- **Distances** are along the roads from where you are, the same length as the route, never a straight line.
- Vietnamese and English, day and night.

## Run it

No build step is needed to work on it.

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Browsers give a page the GPS position only on `localhost` or over HTTPS, so phones need the hosted version.

## Publish it

`npm ci && npm run build` writes the public site to `dist/`: only the files the pages load, with the code bundled and minified and no source maps. Cloudflare Workers does this on every push to `main`, as `wrangler.jsonc` says, and serves only `dist`. `npx wrangler dev` runs the same thing locally with the headers.

- `tools/build.mjs` lists what goes public. A new top-level folder that the site loads has to be added there. It stops on photos, archives, keys and local paths.
- `tools/_headers` holds the security headers. A new outside host, such as another font or map service, has to be allowed in its `Content-Security-Policy`.
- `?test` opens the app's insides to test scripts on `localhost` only.
- Whatever a browser loads can be saved by its visitor. Never put a password, a private key or a private place in this repository.

## Files

| path | what it does |
|---|---|
| `js/main.js` | views, controls, panels and the main loop |
| `js/world.js` | builds the scene: ground, roads, light |
| `js/buildings.js`, `js/landmarks.js` | building styles, tower names, landmark models |
| `js/campus-models.js` | VinUni main gate, fountain square and service gates, modelled after photographs that are not in this repository. The dormitory gate is a guess |
| `inside/` | walk through VinUni's buildings A, B, C, E, F, G, I, J, K and M, a page of its own; see `inside/README.md` |
| `js/street.js`, `js/shapes.js` | courts, bus stops, cranes; mesh helpers |
| `js/venues.js` | sets each shop's 3D model into the wall of its building, and shows the ones close by |
| `js/shops.js` | which kind of food a place sells; the pictures are `img/food/`, made by `tools/food_pictures.js` |
| `js/route.js` | road graph, routing and turns |
| `js/nav.js` | GPS and simulated ride |
| `js/rider.js`, `js/tilt.js`, `js/sound.js` | demo ride only: the bike and rider with three stunts, steering by turning the phone, and sounds made in code |
| `js/find.js` | reads coordinates and map links typed in the search box |
| `js/ask.js` | food finder without page code: reads a question by keywords, checks the AI's answer, removes positions, ranks the shops |
| `js/search.js` | keyword matching with and without accents, telling a question from keywords, which area a place is in |
| `js/assistant.js` | the AI's answer in the search panel and its text, the question before GPS, the privacy page, the report form |
| `server/worker.js` | the small server on Cloudflare: `/api/ask`, `/api/report` and `/api/status`, one file each in `server/` |
| `js/hours.js` | reads opening hours and tells whether a shop is open now, in Vietnam time |
| `js/gestures.js` | the camera over the map, and touch, mouse and wheel |
| `js/overlay.js`, `js/labels.js` | route line, destination sign, handlebars, map labels |
| `js/i18n.js` | Vietnamese and English text |
| `data/config.json` | start point, opening view, landmark models |
| `data/*.json` | map data, made by `tools/prepare_data.py` |
| `vendor/` | Three.js r186 (MIT) |

Photos of shops: `python3 tools/add_photos.py PHOTO_DIR` takes one folder for each shop and writes `img/places/` and `data/photos.json`. Only photos that may be public.

To update the data: `python3 tools/prepare_data.py SOURCE_DIR data/`, then `python3 tools/merge_shops.py SHOP_MODELS_DIR`, which writes the shop models in `tour/` and their sizes in `data/shops.json`

## AI and reports

These run in the Cloudflare Worker `server/worker.js`, beside the static site. `wrangler.jsonc` binds what it needs, and there is no key anywhere:

| binding | name | turns on |
|---|---|---|
| Workers AI | `AI` | AI in the food finder |
| D1 database | `DB` | the "Báo sai" button. Cloudflare makes the database on the first deploy and the `reports` table is made with the first report; read it in the D1 console |

Previews get only what the `previews` block lists: the AI, but no database, so reports from a preview can't mix with real ones and the button is hidden there.

- The AI (`MODEL` in `server/ask.js`, or the variable `AI_MODEL`) only turns a question into search terms. `cleanWish()` drops everything else, and `rank()` picks shops from `data/places.json`, so the AI can't invent one. If it fails or the free daily allowance is used up, the page uses keywords.
- Never add a position to what `api/ask` sends. `scrub()` also removes coordinates, links, phone numbers and mail addresses that people type. Keep the privacy page (`p_...` texts in `js/assistant.js`) true when any of this changes.
- Tests: `node --test tests/*.mjs`

## What to know about the data

- The map data stays under the ODbL even when the repository is private: keep the credit on the map, `data/LICENSE.txt`, and the plain, readable `data/*.json` on the public site.
- © OpenStreetMap contributors ([ODbL](https://www.openstreetmap.org/copyright)), Overture Maps Foundation. Nothing is copied from Google Maps or Apple Maps.
- The model at a food place follows the words in its name, then its cuisine, then its category. Places that say none of these get a covered dish. Pins stand at the edge of the nearest street, not at the shop door.
- Most building heights and all road widths are estimates. Building colours are assumptions.
- The Eiffel, clock tower, Japanese bridge and whale models stand on clear ground near where sources place them. Their exact spots and sizes are not published.
- Building sites are drawn with a crane, never as finished towers.
- Food places have not been checked on site, and most positions are approximate. The place card says so.
- Campus roofs are coloured by `function` in the building data, and the layers button shows the key. Buildings with `outline: approximate` (Tòa M, P, Q, R, S, T and U) are plain blocks placed by hand.
- Campus roofs, porticos, the arch and the colonnades are simple shapes modelled after photographs, with estimated sizes. No photograph is in the app.
- Place notes come from the data in English. Their Vietnamese text is in `NOTES` in `js/i18n.js`; add a line there for a new kind of note.
- The routing uses a private campus gate only when a trip starts or ends behind it. Whether riders may enter is up to campus security.
- Trees are left out on purpose, in the scene and in `tools/prepare_data.py`.
- Turn restrictions, traffic lights and live traffic are not in the data.

## Keeping it light

- The ground is one mesh, but only the blocks in and around the view are drawn (`Ground` in `js/world.js`). Road dashes go from 800 m up.
- `World.build()` works in steps with a pause in between, so the loading bar moves. New slow work belongs in a step of its own.
- Shapes are collected in `Numbers` (`js/shapes.js`), not in plain arrays. Only meshes with a picture on them carry `uv`.
- New shop models: at most 25,000 triangles and 70 draw calls.

## Trâu Quỳ

Trâu Quỳ is a part of its own (`regions` in `data/config.json`, `js/regions.js`), so that opening the page stays quick. Its roads and food places follow
just after the page opens; its houses and the five parts in `js/areas/trau-quy/` load only when the view, the position or the destination comes near.

    python3 tools/prepare_data.py OCEAN_PARK_SOURCE data/ TRAU_QUY_SOURCE/moved-from-op1.json
    python3 tools/prepare_data.py TRAU_QUY_SOURCE data/trau-quy/

Always give the moved list for Ocean Park 1: without it a corner of Trâu Quỳ is drawn twice. Most of the food places come from "Danh sách cơ sở kinh doanh
thực phẩm, UBND xã Gia Lâm, 5/2026", which is credited on each card.

## Detailed areas

`js/areas/part-01.js` to `part-10.js` add recognisable detail to ten parts of the development. `js/areas.js` gives each part its
helpers and merges the result into the shared meshes: big shapes are always drawn, fine detail only near the camera. A part
that fails is left out and the plain map stays. The ground is one mesh in painting order, drawn after the buildings.
