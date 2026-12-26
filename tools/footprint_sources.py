"""Replay building geometries against a pinned export. See docs/footprint-sources.md."""
import argparse
from collections import Counter, defaultdict
from hashlib import sha256
import json
import math
from pathlib import Path
import random
from statistics import median
import xml.etree.ElementTree as ET

import shapely
from shapely.affinity import translate
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import polygonize, unary_union
from shapely.strtree import STRtree

import layout
import places
from building_evidence import compare, pairs, zone_index

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'docs/footprint-sources.json'
SOURCE_FILES = ['tools/prep.py', 'tools/layout.py', 'tools/places.py', 'tools/road_alignment.py',
                'tools/building_evidence.py', 'docs/building-evidence.json']
COLUMNS = ['building_index', 'osm_type', 'osm_id', 'version', 'shift_z_m', 'road_trimmed',
           'zone_index', 'game_levels', 'osm_building:levels', 'comparison', 'floor_rule']
GENERATED = ['first_index', 'last_index', 'function_name', 'zone_index', 'first_candidate', 'last_candidate']
# Same order and widths as the pre-trimming road pass in prep.py.
CLASSES = 'motorway trunk primary secondary tertiary residential unclassified service'.split()
WIDTH = dict(zip(CLASSES, [12, 12, 13, 11, 9, 6.5, 6.5, 4.6]))
WIDTH.update({kind+'_link': 6 for kind in CLASSES[:5]})


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def coordinates(polygon):
    return tuple(round(v * 10) for point in list(polygon.exterior.coords)[:-1] for v in point)


def read_sources(paths, origin):
    lat, lon = origin
    scale = 111320 * math.cos(math.radians(lat))
    nodes, ways, relations = {}, {}, {}

    def add(table, key, value):
        if table.setdefault(key, value) != value:
            raise ValueError(f'Conflicting extracts at {key}')

    for path in sorted(paths, key=digest):
        for obj in ET.parse(path).getroot():
            if obj.tag not in ('node', 'way', 'relation'):
                continue
            oid = int(obj.attrib['id'])
            if obj.tag == 'node':
                add(nodes, oid, ((float(obj.attrib['lon']) - lon) * scale,
                                 (lat - float(obj.attrib['lat'])) * 110750))
                continue
            tags = {t.attrib['k']: t.attrib['v'] for t in obj.findall('tag')}
            version = int(obj.attrib['version'])
            if obj.tag == 'way':
                refs = [int(t.attrib['ref']) for t in obj.findall('nd')]
                add(ways, oid, (refs, tags, version))
            elif 'building' in tags or tags.get('landuse') == 'residential':
                refs = [(int(t.attrib['ref']), t.get('role')) for t in obj.findall('member')
                        if t.get('type') == 'way']
                add(relations, oid, (refs, tags, version))
    return nodes, ways, relations


def geometry(world, sources):
    nodes, ways, relations = sources
    west, east, north, south = world['box']
    bounds = box(west, north, east, south)
    estate = unary_union([Polygon([(x/10, z/10) for x, z in pairs(r)]) for r in world['estate']])
    roads, zones, buildings = [], {}, []

    def collect(shape, kind, oid, tags, version):
        for p in getattr(shape, 'geoms', [shape]):
            if p.geom_type != 'Polygon' or p.area <= 4:
                continue
            if tags.get('landuse') == 'residential' and 'name' in tags:
                zones.setdefault(tags['name'], p)
            if 'building' in tags and p.area > 14 and bounds.contains(p.centroid):
                buildings.append(dict(p=p.simplify(.35), kind=kind, oid=oid, tags=tags,
                                      version=version, shift=0))

    for oid, (refs, tags, version) in sorted(ways.items()):
        if not all(n in nodes for n in refs):
            continue
        points = [nodes[n] for n in refs]
        if 'building' in tags or tags.get('landuse') == 'residential':
            if len(points) >= 4 and points[0] == points[-1]:
                collect(Polygon(points).buffer(0), 'way', oid, tags, version)
        h = tags.get('highway')
        if (h not in WIDTH or tags.get('tunnel') in ('yes', 'building_passage')
                or tags.get('area') == 'yes'):
            continue
        line = LineString([places.warp(*point) for point in points]).intersection(bounds)
        for s in getattr(line, 'geoms', [line]):
            if s.geom_type != 'LineString' or s.length < 3:
                continue
            w = WIDTH[h]
            try:
                if 'lanes' in tags:
                    w = max(w if h == 'residential' else 5, min(18, 3.3*int(tags['lanes'])+.6))
            except ValueError:
                pass
            road = dict(l=s.simplify(.25), c=CLASSES.index(h.removesuffix('_link')), w=w,
                        n=tags.get('name', ''), lk=h.endswith('_link'), br=tags.get('bridge') not in (None, 'no'))
            road['w'] = places.width(road, estate.intersects(road['l']))
            roads.append(road)

    for oid, (refs, tags, version) in sorted(relations.items()):
        if any(w not in ways or any(n not in nodes for n in ways[w][0]) for w, role in refs):
            continue
        inner, outer = [], []
        for w, role in refs:
            (inner if role == 'inner' else outer).append(LineString([nodes[n] for n in ways[w][0]]))
        p = unary_union(list(polygonize(unary_union(outer))))
        if inner:
            p = p.difference(unary_union(list(polygonize(unary_union(inner)))))
        collect(p, 'relation', oid, tags, version)
    return buildings, roads, [(z[0], zones[z[0]]) for z in world['zones']], estate


def align(buildings, roads, zones, estate):
    tree = STRtree([g for name, g in zones])
    base = []
    for rec in buildings:
        centre = rec['p'].centroid
        name = next((zones[k][0] for k in tree.query(centre) if zones[k][1].contains(centre)), '')
        shift = layout.MOVE.get(name, 0)
        rec.update(zone=name, shift=shift, p=translate(rec['p'], 0, shift))
        if not places.GONE.contains(rec['p'].centroid):
            base.append(rec)
    for x, z, dx, dz, style, levels in layout.FIX:
        point = Point(x, z)
        chosen = min(base, key=lambda b: b['p'].distance(point))
        if chosen['p'].distance(point) < 6:
            if dx:
                raise ValueError('Review the source table before adding horizontal offsets')
            chosen.update(p=translate(chosen['p'], 0, dz), fix=levels, shift=chosen['shift']+dz)
    tree = STRtree([r['p'] for r in base])
    for r in roads:
        line = r['l']
        if r['c'] == 7 and estate.intersects(line) and not r['br'] and line.length > 40:
            d = min((base[k]['p'].distance(line) for k in tree.query(line.buffer(8))), default=9)
            r['w'] = max(r['w'], min(5.5, 2*(d-2.4)))
    return base


def trim(poly, roads, tree):
    buffers = [roads[k]['l'].buffer(roads[k]['w']/2+.4, cap_style=2)
               for k in tree.query(poly) if not roads[k]['br']]
    clashes = [b for b in buffers if b.intersects(poly)]
    if clashes:
        cut = poly.difference(unary_union(clashes))
        if cut.geom_type == 'Polygon' and not cut.interiors and .8 < cut.area/poly.area < .9999:
            return cut.simplify(.15), True
    return poly, False


def floor_assignment(rec, estate_flag, zones, samples, rng):
    """Mirror prep.py floor precedence before road trimming. Attribute only the final rule."""
    p, tags = rec['p'], rec['tags']
    area, kind, zone = p.area, tags['building'], rec['zone']
    if 'fix' in rec:
        lv, rule = rec['fix'], 'manual'
    elif tags.get('building:levels'):
        lv, rule = float(tags['building:levels']), 'osm'
    elif kind == 'house':
        lv, rule = 3, 'house'
    elif kind in ('industrial', 'retail', 'service', 'train_station'):
        lv, rule = 2, 'nonresidential'
    elif zone and len(samples[zone]) > 2:
        lv, rule = median(samples[zone]), 'median'
    elif kind == 'hospital':
        lv, rule = 8, 'hospital'
    elif kind == 'school':
        lv, rule = 5, 'school'
    elif estate_flag and kind == 'apartments':
        lv, rule = 6, 'apartments'
    else:
        lv = rng.choice([3, 4, 4, 5] if area < 260 else [4, 5, 6])
        rule = 'random_area'
    if area > 5000 and 'fix' not in rec and lv > 4:
        lv, rule = 4, 'cap'
    if estate_flag and kind not in ('retail', 'commercial', 'school'):
        for name, outline in zones:
            if not outline.contains(p.centroid):
                continue
            if kind == 'apartments' and 'D区' in name:
                lv, rule = 4, 'district_d'
            if area > 400:
                if '倚云居' in name:
                    lv, rule = 31, 'tower'
                elif '迎风阁' in name:
                    lv, rule = 31 if area > 800 else 18, 'tower'
                elif '天湖居' in name:
                    lv, rule = 17, 'tower'
                elif '倚湖湾' in name:
                    lv, rule = 30, 'tower'
            if name.endswith(('青怡居', '康怡居')):
                lv, rule = 5 if '青怡' in name else 6, 'district'
    return lv, rule


def generated_rows(zones, roads):
    # Both layout functions draw from the same stream. Their filters operate
    # after candidate generation. Keep every candidate and match against the
    # export instead of presuming the original rejection decisions.
    layout.R.seed(12)

    def allow_every_candidate(poly):
        return False

    zone_id = {name: i for i, (name, _) in enumerate(zones)}
    for j, (p, lv, roof, name, _) in enumerate(layout.rows(zones, roads, allow_every_candidate)):
        yield p, [0, lv, 1, '', roof], 'layout.rows', zone_id[name], j
    for j, (p, lv, roof, name, style) in enumerate(layout.extra(allow_every_candidate)):
        yield p, [style, lv, 1, name, roof], 'layout.extra', None, j
    for source in ('CAMPUS', 'ESTATE'):
        for j, (p, lv, roof, name) in enumerate(getattr(places, source)):
            yield p, [7, lv, 1, name, roof], 'places.'+source, None, j


def runs(entries):
    result = []
    for i, source, zone, candidate in sorted(entries):
        last = result[-1] if result else None
        if (last and last[1]+1 == i and last[2:4] == [source, zone] and last[-1]+1 == candidate):
            last[1], last[-1] = i, candidate
        else:
            result.append([i, i, source, zone, candidate, candidate])
    return result


def replay(world, paths):
    buildings, roads, zones, estate = geometry(world, read_sources(paths, world['origin']))
    base = align(buildings, roads, zones, estate)
    tree = STRtree([r['l'] for r in roads])
    exports = world['buildings']
    index = {tuple(b[4]): i for i, b in enumerate(exports)}
    if len(index) != len(exports):
        raise ValueError('Duplicate exterior rings in export')
    osm, assigned, generated = {}, set(), []

    def claim(poly):
        i = index.get(coordinates(poly))
        if i is not None:
            if i in assigned:
                raise ValueError(f'Ambiguous provenance for {i}')
            assigned.add(i)
        return i

    for rec in base:
        shape, clipped = trim(rec['p'], roads, tree)
        i = claim(shape)
        if i is not None:
            osm[i] = (rec, clipped)
    for p, attrs, source, zone, j in generated_rows(zones, roads):
        i = claim(p)
        if i is not None:
            if exports[i][:4]+exports[i][5:] != attrs:
                raise ValueError(f'Generated attributes differ at index {i}')
            generated.append((i, source, zone, j))
    if len(assigned) != len(exports):
        missing = sorted(set(range(len(exports))) - assigned)
        raise ValueError(f'{len(missing)} unmatched rings, first indices {missing[:12]}. Check GEOS and inputs.')

    samples = defaultdict(list)
    for rec, _ in osm.values():
        value = rec.get('fix') or rec['tags'].get('building:levels')
        if value:
            samples[rec['zone']].append(float(value))
    output = []
    rng = random.Random(7)
    zone_rings = [pairs(z[3]) for z in world['zones']]
    for i, (rec, clipped) in sorted(osm.items()):
        b = exports[i]
        levels, rule = floor_assignment(rec, b[2], zones, samples, rng)
        if round(levels, 1) != b[1]:
            raise ValueError(f'Floor replay differs at index {i}')
        tag = rec['tags'].get('building:levels')
        zone = zone_index(pairs(b[4]), zone_rings)
        output.append([i, rec['kind'], rec['oid'], rec['version'], rec['shift'], clipped,
                       zone, b[1], tag, compare(b[1], tag), rule])
    return output, runs(generated), Counter(r[1] for r in generated)


def generate(paths):
    audit = json.loads((ROOT/'docs/building-evidence.json').read_bytes())
    world = ROOT/'data/world.json'
    if digest(world) != audit['world_sha256']:
        raise ValueError('Rebuild the base evidence after changing the world')
    if {digest(p) for p in paths} != set(audit['osm_sha256_to_bbox']):
        raise ValueError('Expected the two extracts in docs/building-evidence.json')
    osm, generated, counts = replay(json.loads(world.read_bytes()), paths)
    existing = {r[0]: r for r in audit['rows']}
    for i, kind, oid, version, shift, _, zone, level, tag, match, _ in osm:
        if i in existing:
            previous = existing.pop(i)
            if kind != 'way' or [i, oid, version, shift, zone, level, tag, match] != previous[:4]+previous[5:]:
                raise ValueError(f'Previous evidence differs at index {i}')
    if existing:
        raise ValueError('Missing previous evidence')
    header = {k: audit[k] for k in ('attribution', 'world_sha256', 'osm_sha256_to_bbox')}
    header.update(source_sha256={p: digest(ROOT/p) for p in SOURCE_FILES},
                  shapely=shapely.__version__, geos=shapely.geos_version_string,
                  summary=dict(osm=Counter(r[1] for r in osm), generated=counts,
                               comparison=Counter(r[-2] for r in osm), floor_rules=Counter(r[-1] for r in osm),
                               trimmed=sum(r[5] for r in osm)),
                  columns=COLUMNS, generated_columns=GENERATED)
    text = json.dumps(header, ensure_ascii=False, indent=2)[:-2]
    for label, rows in [('osm', osm), ('generated', generated)]:
        text += ',\n  "' + label + '": [\n    '
        text += ',\n    '.join(json.dumps(row, separators=(',', ':')) for row in rows)
        text += '\n  ]'
    return text+'\n}\n'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('extracts', type=Path, nargs='+')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    result = generate(args.extracts)
    if args.check:
        if result.encode('utf-8') != OUTPUT.read_bytes():
            parser.error('Replay changed. Check software versions or review the source files.')
    else:
        OUTPUT.write_bytes(result.encode('utf-8'))
    print(json.loads(result)['summary'])
