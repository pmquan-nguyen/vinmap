#!/usr/bin/env python3
"""Turn the collected GeoJSON into the smaller files the app loads.

Usage: python3 tools/prepare_data.py SOURCE_DIR data/ [MOVED.json]
       python3 tools/prepare_data.py TRAU_QUY_SOURCE data/trau-quy/
MOVED.json lists the ids of buildings and areas that belong to Trâu Quỳ and are left out here. The food places inside the
shapes in parts.geojson, beside it, are marked as Trâu Quỳ's.
SOURCE_DIR holds roads, buildings, areas, places and landmarks as .geojson.
Only the fields the app uses are kept, one feature per line.
"""
import json
import sys
from pathlib import Path

KEEP = {
    'roads': 'id name highway oneway width motorcycle foot tunnel construction',
    'buildings': 'id osm_id name name_en building height min_height height_source part_of_osm_id campus zone home_type function function_label function_label_en outline status',
    'areas': 'id osm_id name name_en kind class access foot on_road campus',
    'places': 'id area name name_en category cuisine address opening_hours opening_hours_note phone location_confidence location_note data_confidence inside floor',
    'landmarks': 'id name name_en kind height building_id wall_color roof_color building_ids base_color sand_color sand_osm_id osm_id status',
}


def shorten(c):
    # Seven decimals is about 1 cm, and equal points stay equal, which routing needs.
    return [round(v, 7) for v in c[:2]] if isinstance(c[0], (int, float)) else [shorten(x) for x in c]


def inside(p, ring):
    hit = False
    for (ax, ay), (bx, by) in zip(ring, ring[1:]):
        if (ay > p[1]) != (by > p[1]) and p[0] < (bx - ax) * (p[1] - ay) / (by - ay) + ax:
            hit = not hit
    return hit


def main(src, out, moved=None):
    gone = {k: set(v) for k, v in json.loads(Path(moved).read_text('utf-8')).items() if isinstance(v, list)} if moved else {}
    gone['buildings'] = gone.get('buildings', set()) | gone.get('buildings_dropped_here_too', set())
    town = [f['geometry']['coordinates'][0] for f in json.loads(Path(moved).with_name('parts.geojson').read_text('utf-8'))['features']] if moved else []
    for name, keep in KEEP.items():
        path = Path(src) / f'{name}.geojson'
        if not path.exists():
            print(f'{name}: not there yet, skipped')
            continue
        rows = []
        for f in json.loads(path.read_text('utf-8'))['features']:
            props = {k: v for k, v in f['properties'].items() if k in keep.split() and v not in (None, '', False)}
            if props.get('construction') and name == 'roads':
                continue
            if gone.get(name) and gone[name] & {props.get('id'), props.get('osm_id'), props.get('part_of_osm_id')}:
                continue
            if props.get('kind') == 'tree':
                continue  # the map shows no trees
            if name == 'places' and any(inside(f['geometry']['coordinates'], r) for r in town):
                props['area'] = 'trau-quy'
            geometry = {'type': f['geometry']['type'], 'coordinates': shorten(f['geometry']['coordinates'])}
            rows.append(json.dumps({'type': 'Feature', 'properties': props, 'geometry': geometry}, ensure_ascii=False, separators=(',', ':')))
        text = '{"type":"FeatureCollection","features":[\n' + ',\n'.join(rows) + '\n]}\n'
        (Path(out) / f'{name}.json').write_text(text, 'utf-8')
        print(f'{name}: {len(rows)} features, {len(text) // 1024} KB')


if __name__ == '__main__':
    main(*sys.argv[1:4])
