"""Put photos of food places on the map.

python3 tools/add_photos.py PHOTO_DIR [--check]

PHOTO_DIR has one folder for each place, named after the place or its id, with the photos inside.
A folder may hold credit.json, {"credit": "...", "license": "...", "url": "..."}, for photos somebody
else took under an open licence. Without it the photos count as the map owner's own.
Only put in photos that may be shown in public: your own, openly licensed, or used with the shop's
permission. Never copies from Google Maps, ShopeeFood or GrabFood.

Each photo is turned upright, made smaller and saved anew, which leaves out everything the camera
stored in it, including where and when it was taken. A place's folder replaces the photos it had.
--check only says which folder goes to which place. iPhone photos (.heic) need: pip install pillow-heif
"""
import io, json, re, shutil, sys, unicodedata
from pathlib import Path
from PIL import Image, ImageCms, ImageOps

try:
    from pillow_heif import register_heif_opener
    register_heif_opener()
except ImportError:
    pass

root = Path(__file__).resolve().parent.parent
places = {f["properties"]["id"]: f["properties"] for f in json.loads((root / "data/places.json").read_text())["features"]}
listed = root / "data/photos.json"
TYPES = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}
MOST = 10


def plain(s):
    s = unicodedata.normalize("NFD", s or "").replace("đ", "d").replace("Đ", "D")
    return " ".join(re.findall(r"[a-z0-9]+", "".join(c for c in s if not unicodedata.combining(c)).lower()))


def find(folder):
    """The place a folder is for, or None and the reason."""
    if folder in places:
        return folder, ""
    want = plain(folder)
    names = {i: {plain(p["name"]), plain(p.get("name_en"))} - {""} for i, p in places.items()}
    hits = [i for i, n in names.items() if want in n] or [i for i, n in names.items() if any(re.search(rf"\b{re.escape(want)}\b", x) for x in n)] if want else []
    if len(hits) == 1:
        return hits[0], ""
    return None, "no such place" if not hits else "fits several places: " + ", ".join(f"{places[i]['name']} ({i})" for i in hits[:6])


def small(path, longest):
    with Image.open(path) as im:
        im = ImageOps.exif_transpose(im)
        profile = im.info.get("icc_profile")
        im = im.convert("RGB") if im.mode not in ("RGB", "L") else im
        if profile:
            try:
                im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(profile)), ImageCms.createProfile("sRGB"), outputMode="RGB")
            except ImageCms.PyCMSError:
                pass
        im = im.convert("RGB")
        im.thumbnail((longest, longest), Image.LANCZOS)
        clean = Image.new("RGB", im.size)
        clean.paste(im)
        return clean


def main(source, check):
    album = {i: v for i, v in json.loads(listed.read_text()).items() if i in places}
    for folder in sorted(p for p in source.iterdir() if p.is_dir()):
        files = sorted(f for f in folder.iterdir() if f.suffix.lower() in TYPES and not f.name.startswith("."))
        place, why = find(folder.name)
        if not place or not files:
            print("LEFT OUT", folder.name, "-", why or "no photos in it")
            continue
        print(folder.name, "->", places[place]["name"], f"({place}),", min(len(files), MOST), "photos")
        if check:
            continue
        note = folder / "credit.json"
        credit = {k: v for k, v in json.loads(note.read_text()).items() if k in ("credit", "license", "url") and v} if note.exists() else {}
        out = root / "img/places" / place
        shutil.rmtree(out, ignore_errors=True)
        out.mkdir(parents=True)
        rows = []
        for path in files[:MOST]:
            try:
                im = small(path, 1280)
            except OSError as e:
                print("  cannot read", path.name, "-", e)
                continue
            n = len(rows) + 1
            im.save(out / f"{n}.webp", quality=80, method=6)
            im.thumbnail((400, 400), Image.LANCZOS)
            im.save(out / f"{n}s.webp", quality=74, method=6)
            rows.append({"w": im.width, "h": im.height, **credit})
        if rows:
            album[place] = rows
    if check:
        return
    # Photos of places that are gone go too.
    kept = root / "img/places"
    for old in kept.iterdir() if kept.exists() else []:
        if old.name not in album:
            shutil.rmtree(old)
    body = ",\n".join(json.dumps(i) + ":" + json.dumps(album[i], ensure_ascii=False, separators=(",", ":")) for i in places if i in album)
    listed.write_text("{\n" + body + "\n}\n" if body else "{}\n")
    print(len(album), "places have photos")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--check"]
    if len(args) != 1:
        sys.exit(__doc__)
    main(Path(args[0]), "--check" in sys.argv)
