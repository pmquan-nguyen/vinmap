"""Put the shop models of all batches into tour/models.json and list the places that can be visited.

python3 tools/merge_shops.py BATCH_DIR     (a folder of batch-NN.json files, see tour/README.md)
"""
import json, re, sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
places = {f["properties"]["id"]: f["properties"] for f in json.loads((root / "data/places.json").read_text())["features"]}
photos = json.loads((root / "tour/photos.json").read_text())
by_hand = re.findall(r"place: '([^']+)'", (root / "tour/js/shops.js").read_text())
done = set(by_hand) | {m["id"] for m in photos}

models = {}
for path in sorted(Path(sys.argv[1]).glob("batch-*.json")):
    for m in json.loads(path.read_text()):
        if m["id"] not in places:
            print("not on the map, left out:", m["id"], m.get("name"))
        elif m["id"] not in done:
            models[m["id"]] = m

rows = ",\n".join(json.dumps(models[i], ensure_ascii=False, separators=(",", ":")) for i in places if i in models)
(root / "tour/models.json").write_text(f"[\n{rows}\n]\n")
ids = [i for i in places if i in models or i in done]
(root / "tour/ids.json").write_text(json.dumps(ids) + "\n")
print(len(ids), "of", len(places), "places can be visited")
# Room sizes for the map, which sets each shop into the wall of its building: width, depth, height, and 1 if made after photos.
size = {m["id"]: [m["shell"]["w"], m["shell"]["d"], round(m["shell"].get("h", 3.1) + m["shell"].get("step", 0.15), 2), 0 if m["basis"] == "illustrative" else 1] for m in [*models.values(), *photos]}
for i, w, d in re.findall(r"place: '([^']+)'.*?room: \{ w: ([\d.]+), d: ([\d.]+)", (root / "tour/js/shops.js").read_text()):
    size[i] = [float(w), float(d), 3.2, 1]
(root / "data/shops.json").write_text(json.dumps({i: size[i] for i in ids}, separators=(",", ":")) + "\n")
for i, p in places.items():
    if i not in ids:
        print("no model yet:", i, p["name"])
