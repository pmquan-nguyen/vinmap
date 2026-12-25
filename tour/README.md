# 3D shop visits

A page of its own, opened from a place card with `tour/index.html#PLACE_ID`. The map itself loads only `ids.json`.

| file | what |
|---|---|
| `js/kit.js` | shapes, furniture, lettering, lights; marks what is guessed |
| `js/shops.js` | shops built by hand after photos |
| `js/model.js` | draws a shop from data |
| `photos.json` | shops described as data after photos |
| `models.json` | all other shops, illustrative by kind of place |
| `ids.json` | places that can be visited |
| `js/main.js` | camera, walking, controls |

`python3 tools/merge_shops.py BATCH_DIR` rebuilds `models.json` and `ids.json`.

Photos were looked at for colours, layout and lettering only. None is in the page or used as a surface, and no logo is copied. Sizes are estimates. A model without a photo says "Minh họa".
