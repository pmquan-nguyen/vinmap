# vinmap

A 3D street map of Ocean Park 1 (Gia Lâm, Hà Nội), including VinUniversity, for finding food and getting there.

- **Three views:** from above, walking at street level, and driving from a scooter seat.
- **Navigation:** quickest road by motorbike or on foot, drawn as a blue line on the street, with turn directions, optional voice and automatic rerouting.
- **Position:** live GPS, or a simulated ride for trying it at a desk. Tap the ground from above to set a different start.
- **Destination sign:** the chosen place carries a red sign with its name and distance in every view.
- Vietnamese and English, day and night.

## Run it

There is no build step.

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Browsers give a page the GPS position only on `localhost` or over HTTPS, so phones need the hosted version.

## Files

| path | what it does |
|---|---|
| `js/main.js` | views, controls, panels and the main loop |
| `js/world.js` | builds the scene: ground, roads, trees, light |
| `js/buildings.js`, `js/landmarks.js` | building styles, tower names, landmark models |
| `js/street.js`, `js/shapes.js` | courts, bus stops, cranes, palms; mesh helpers |
| `js/route.js` | road graph, routing and turns |
| `js/nav.js` | GPS, simulated ride, free movement |
| `js/overlay.js`, `js/labels.js` | route line, destination sign, handlebars, map labels |
| `js/i18n.js` | Vietnamese and English text |
| `data/config.json` | start point, opening view, landmark models |
| `data/*.json` | map data, made by `tools/prepare_data.py` |
| `vendor/` | Three.js r186 (MIT) |

To update the data: `python3 tools/prepare_data.py SOURCE_DIR data/`

## What to know about the data

- © OpenStreetMap contributors ([ODbL](https://www.openstreetmap.org/copyright)), Overture Maps Foundation. Nothing is copied from Google Maps or Apple Maps.
- Most building heights and all road widths are estimates. Building colours are assumptions.
- The Eiffel, clock tower, Japanese bridge and whale models stand on clear ground near where sources place them. Their exact spots and sizes are not published.
- Building sites are drawn with a crane, never as finished towers.
- Food places have not been checked on site, and most positions are approximate. The place card says so.
- Campus roofs are coloured by `function` in the building data, and the key at the top shows the colours. Buildings with `outline: approximate` (Tòa M, P, Q, R, S, T and U) are plain blocks placed by hand.
- Place notes come from the data in English. Their Vietnamese text is in `NOTES` in `js/i18n.js`; add a line there for a new kind of note.
- The routing uses a private campus gate only when a trip starts or ends behind it. Whether riders may enter is up to campus security.
- Turn restrictions, traffic lights and live traffic are not in the data.
