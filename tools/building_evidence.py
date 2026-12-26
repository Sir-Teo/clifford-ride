"""Compare exported building rings with local OSM XML extracts, without changing the game."""
import argparse
from collections import Counter, defaultdict
from hashlib import sha256
import json
import math
from pathlib import Path
import re
import xml.etree.ElementTree as ET

# Individual z corrections in layout.MOVE and layout.FIX. Never infer a free translation.
SHIFTS_M = (0, -3, -5, -6, -7)
COLUMNS = ['building_index', 'osm_way', 'way_version', 'shift_z_m', 'omitted_vertices',
           'zone_index', 'game_levels', 'osm_building:levels', 'comparison']


def pairs(flat):
    return list(zip(flat[::2], flat[1::2]))


def read_maps(paths, origin):
    lat, lon = origin
    scale = 111320 * math.cos(math.radians(lat))
    nodes, ways, sources = {}, {}, {}
    for path in paths:
        raw = path.read_bytes()
        root = ET.fromstring(raw)
        if root.tag != 'osm':
            raise ValueError(f'Expected OSM XML in {path}')
        bounds = root.find('bounds')
        sources[sha256(raw).hexdigest()] = None if bounds is None else [
            float(bounds.attrib[key]) for key in ('minlon', 'minlat', 'maxlon', 'maxlat')]
        for obj in root:
            if obj.tag not in ('node', 'way'):
                continue
            oid = int(obj.attrib['id'])
            if obj.tag == 'node':
                x = (float(obj.attrib['lon']) - lon) * scale
                z = (lat - float(obj.attrib['lat'])) * 110750
                if nodes.setdefault(oid, (x, z)) != (x, z):
                    raise ValueError(f'Conflicting coordinates for OSM node {oid}')
            elif obj.find("tag[@k='building']") is not None:
                tags = {t.attrib['k']: t.attrib['v'] for t in obj.findall('tag')}
                if tags['building'] == 'no':
                    continue
                refs = tuple(int(n.attrib['ref']) for n in obj.findall('nd'))
                way = (int(obj.attrib['version']) if 'version' in obj.attrib else None,
                       refs, tags.get('building:levels'), 'height' in tags)
                if ways.setdefault(oid, way) != way:
                    raise ValueError(f'Conflicting extracts for OSM building way {oid}')
    closed = {i: w for i, w in ways.items() if len(w[1]) >= 4 and w[1][0] == w[1][-1]
              and all(n in nodes for n in w[1])}
    return nodes, closed, dict(sorted(sources.items()))


def fits(raw, ring):
    """Require cyclic order and keep omitted vertices close to their replacement edge."""
    indices = {p: i for i, p in enumerate(raw)}
    if len(indices) != len(raw) or len(set(ring)) != len(ring) or len(ring) < 3:
        return False
    if not sum(x*v - z*u for (x, z), (u, v) in zip(ring, ring[1:] + ring[:1])):
        return False
    if not all(p in indices for p in ring):
        return False
    kept = [indices[p] for p in ring]
    turns = sum(a > b for a, b in zip(kept, kept[1:] + kept[:1]))
    if turns not in (1, len(kept) - 1):
        return False
    kept.sort()
    for a, b in zip(kept, kept[1:] + [kept[0] + len(raw)]):
        x, z = raw[a]
        u, v = raw[b % len(raw)]
        dx, dz = u - x, v - z
        for j in range(a + 1, b):
            px, pz = raw[j % len(raw)]
            t = ((px - x) * dx + (pz - z) * dz) / (dx * dx + dz * dz)
            t = max(0, min(1, t))
            # prep.py simplifies by 0.35 m. Allow 0.15 m for rounding both sides.
            if math.hypot(px - x - t * dx, pz - z - t * dz) > 5:
                return False
    return True


def identify(buildings, nodes, ways):
    index = defaultdict(list)
    for oid, (_, refs, _, _) in ways.items():
        for shift in SHIFTS_M:
            raw = [(round(nodes[n][0] * 10), round((nodes[n][1] + shift) * 10))
                   for n in refs[:-1]]
            for p in set(raw):
                index[p].append((oid, shift, raw))
    candidates = {}
    for i, building in enumerate(buildings):
        ring = pairs(building[4])
        if not ring:
            continue
        matches = [(oid, shift, len(raw) - len(ring))
                   for oid, shift, raw in index.get(ring[0], ()) if fits(raw, ring)]
        if len(matches) == 1:
            candidates[i] = matches[0]
    counts = Counter(m[0] for m in candidates.values())
    return {i: m for i, m in candidates.items() if counts[m[0]] == 1}


def zone_index(ring, zones):
    """Locate the exported exterior's centroid for review only. Skip overlapping zones."""
    sx = sz = area2 = 0
    for (x, z), (u, v) in zip(ring, ring[1:] + ring[:1]):
        cross = x * v - u * z
        area2 += cross
        sx += (x + u) * cross
        sz += (z + v) * cross
    if not area2:
        return None
    px, pz = sx / (3 * area2), sz / (3 * area2)
    found = []
    for i, poly in enumerate(zones):
        crossings = sum((z > pz) != (v > pz) and px < x + (pz - z) * (u - x) / (v - z)
                        for (x, z), (u, v) in zip(poly, poly[1:] + poly[:1]))
        if crossings % 2:
            found.append(i)
    return found[0] if len(found) == 1 else None


def compare(levels, tag):
    if tag is None:
        return 'missing'
    if not re.fullmatch(r'[0-9]+(?:\.[0-9]+)?', tag):
        return 'unparsed'
    return 'agree' if float(tag) == levels else 'differ'


def generate(world_path, paths):
    raw = world_path.read_bytes()
    world = json.loads(raw)
    buildings = world['buildings']
    zones = [pairs(zone[3]) for zone in world['zones']]
    nodes, ways, sources = read_maps(paths, world['origin'])
    matched = identify(buildings, nodes, ways)
    if not matched:
        raise ValueError('No unique building matches. Check the input region and projection.')
    rows = []
    for i, (oid, shift, omitted) in matched.items():
        version, _, tag, _ = ways[oid]
        levels = buildings[i][1]
        zone = zone_index(pairs(buildings[i][4]), zones)
        rows.append([i, oid, version, shift, omitted, zone, levels, tag, compare(levels, tag)])
    metadata = {
        'attribution': 'Map data © OpenStreetMap contributors, ODbL. https://www.openstreetmap.org/copyright',
        'generator': 'tools/building_evidence.py',
        'world_sha256': sha256(raw).hexdigest(),
        'osm_sha256_to_bbox': sources,
        'building_records': len(buildings),
        'complete_closed_building_ways': len(ways),
        'ways_with_height_tag': sum(w[3] for w in ways.values()),
        'unique_matches': len(rows),
        'without_unique_match': len(buildings) - len(rows),
        'comparison_counts': dict(Counter(row[-1] for row in rows)),
        'columns': COLUMNS,
    }
    # One match per line keeps changes easy to inspect in a diff.
    lines = [json.dumps(row, separators=(',', ':')) for row in rows]
    return (json.dumps(metadata, ensure_ascii=False, indent=2)[:-2]
            + ',\n  "rows": [\n    ' + ',\n    '.join(lines) + '\n  ]\n}\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('extracts', type=Path, nargs='+')
    parser.add_argument('--world', type=Path, default=Path('data/world.json'))
    parser.add_argument('--output', type=Path, default=Path('docs/building-evidence.json'))
    parser.add_argument('--check', action='store_true', help='Compare with existing evidence without writing')
    args = parser.parse_args()
    if args.output.resolve() in {p.resolve() for p in [args.world, *args.extracts]}:
        parser.error('Output cannot overwrite input files.')
    try:
        result = generate(args.world, args.extracts)
        if args.check:
            if args.output.read_bytes() != result.encode('utf-8'):
                parser.error('Evidence differs. Review the source hashes and regenerate.')
        else:
            args.output.write_bytes(result.encode('utf-8'))
    except (OSError, ValueError, ET.ParseError) as exc:
        parser.error(str(exc))
    data = json.loads(result)
    print(f"{data['unique_matches']} unique matches, {data['without_unique_match']} unlinked")
    print(data['comparison_counts'])


if __name__ == '__main__':
    main()
