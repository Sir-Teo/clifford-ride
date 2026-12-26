"""Recover shared OSM vertices removed by per-way simplification in prep.py.

Run from the project root with one or more local OSM XML extracts.
The generated overlay is pinned to the exact original geometry of each way.
It contains no OSM contributor/user metadata. No network access at runtime.
"""
import argparse
import collections
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET

from road_alignment import warp

CLASSES = {name: i for i, name in enumerate(
    "secondary tertiary residential unclassified service cycleway".split(), 3)}


def read_maps(files, origin):
    la, lo = origin
    scale = 111320 * math.cos(math.radians(la))
    points, ways, blocked, restricted = {}, {}, set(), set()
    for path in files:
        root = ET.parse(path).getroot()
        for obj in root:
            tags = {t.get('k'): t.get('v') for t in obj.findall('tag')}
            oid = int(obj.get('id', 0))
            deny = any(tags.get(k) in ('no', 'private', 'customers', 'permit', 'delivery')
                       for k in ('access', 'vehicle', 'bicycle'))
            if obj.tag == 'node':
                x, z = warp((float(obj.get('lon')) - lo) * scale,
                            (la - float(obj.get('lat'))) * 110750)
                points[oid] = (round(x * 10), round(z * 10))
                if deny or 'barrier' in tags:
                    blocked.add(oid)
            elif obj.tag == 'relation' and tags.get('type', '').startswith('restriction'):
                for m in obj.findall('member'):
                    if m.get('type') == 'node':
                        blocked.add(int(m.get('ref')))
                    elif m.get('role') == 'via':
                        restricted.add(int(m.get('ref')))
            elif obj.tag == 'way':
                kind = CLASSES.get(tags.get('highway', '').removesuffix('_link'))
                if (not kind or deny or tags.get('layer', '0') != '0'
                        or tags.get('oneway', 'no') not in ('no', 'yes')
                        or any(tags.get(k, 'no') != 'no' for k in ('bridge', 'tunnel', 'area'))):
                    continue
                refs = [int(n.get('ref')) for n in obj.findall('nd')]
                ways[oid] = (kind, tags.get('name', ''), int(tags.get('oneway') == 'yes'), refs)
    for oid in restricted:
        ways.pop(oid, None)
    return points, ways, blocked


def fit(pts, line):
    """Match ordered retained vertices. Reject shifted, clipped or ambiguous shapes."""
    if len(set(pts)) != len(pts):
        return None
    indices = {pt: i for i, pt in enumerate(pts)}
    retained = [indices.get(pt, -1) for pt in line]
    if retained[0] != 0 or retained[-1] != len(pts)-1:
        return None
    for i, j in zip(retained, retained[1:]):
        if j <= i:
            return None
        x, z = pts[i]
        dx, dz = pts[j][0]-x, pts[j][1]-z
        last = 0
        for a, b in pts[i+1:j]:
            t = ((a-x)*dx + (b-z)*dz)/(dx*dx + dz*dz)
            # 25 cm simplification tolerance plus decimetre quantization.
            if not last < t < 1 or math.hypot(x+t*dx-a, z+t*dz-b) > 4:
                return None
            last = t
    return set(retained)


def fit_closed_loop(pts, line, refs):
    """Allow the shared closing ID only. Validate every simplified span."""
    if (len(line) < 4 or len(pts) < len(line) or refs[0] != refs[-1]
            or line[0] != line[-1] or pts[0] != line[0]
            or len(set(pts[:-1])) != len(pts)-1 or len(set(line[:-1])) != len(line)-1):
        return None
    indices = {pt: i for i, pt in enumerate(pts[:-1])}
    kept = [indices.get(pt, -1) for pt in line[:-1]] + [len(pts)-1]
    for i, j in zip(kept, kept[1:]):
        if j <= i or not fit(pts[i:j+1], [pts[i], pts[j]]):
            return None
    return set(kept)


def recover(roads, nodes, ways, blocked):
    lookup = collections.defaultdict(list)
    for oid, (kind, name, one, refs) in ways.items():
        if len(refs) >= 2:
            lookup[kind, one, nodes[refs[0]], nodes[refs[-1]]].append(oid)

    matched = {}
    occurrence = collections.defaultdict(set)
    packed = collections.defaultdict(set)
    for i, (kind, width, _, one, name, coords) in enumerate(roads):
        line = list(zip(coords[::2], coords[1::2]))
        for p in line:
            packed[p].add(i)
        candidates = []
        for oid in lookup[kind, one, line[0], line[-1]]:
            _, raw_name, _, refs = ways[oid]
            if name != raw_name and not (width == 10.6 and name == '祈福大道' and not raw_name):
                continue
            pts = [nodes[n] for n in refs]
            keep = fit(pts, line)
            if one and not keep and refs[0] == refs[-1]:
                keep = fit_closed_loop(pts, line, refs)
            if keep:
                candidates.append((oid, refs, keep))
        if len(candidates) == 1:
            matched[i] = candidates[0]
            for n in candidates[0][1]:
                occurrence[n].add(i)

    edits, audit = {}, {}
    # Multiple different node IDs can land in one quantized cell. Skip them.
    packed_ids = collections.Counter(nodes[n] for n in occurrence)
    for i, (oid, refs, keep) in matched.items():
        merged = []
        for j, n in enumerate(refs):
            pt = nodes[n]
            if j not in keep:
                if (len(occurrence[n]) < 2 or n in blocked or packed_ids[pt] != 1
                        or not packed[pt].issubset(occurrence[n])):
                    continue
                audit[n] = sorted((r, matched[r][0]) for r in occurrence[n])
            merged.extend(pt)
        if merged != roads[i][5]:
            edits[i] = [roads[i][5], merged]
    return edits, audit


def write(path, edits, audit):
    with path.open('w', encoding='utf-8') as out:
        out.write('// Generated by tools/junctions.py. © OpenStreetMap contributors, ODbL.\n'
                  '// https://www.openstreetmap.org/copyright\n'
                  '// OSM node -> [world road, OSM way] pairs for source review.\n')
        for node, pairs in sorted(audit.items()):
            out.write(f'// {node} {pairs}\n')
        out.write('// Road index -> [original coordinates, restored coordinates] in decimetres.\n'
                  'export const junctions = new Map([\n')
        for row in sorted(edits.items()):
            out.write('  ' + json.dumps(row, separators=(',', ':')) + ',\n')
        out.write(']);\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('extracts', type=Path, nargs='+')
    parser.add_argument('--world', type=Path, default=Path('data/world.json'))
    parser.add_argument('--output', type=Path, default=Path('data/junctions.js'))
    args = parser.parse_args()
    data = json.loads(args.world.read_text(encoding='utf-8'))
    edits, audit = recover(data['roads'], *read_maps(args.extracts, data['origin']))
    if not edits:
        parser.error('No matching junctions. Existing data left untouched.')
    write(args.output, edits, audit)
    print(f'{len(audit)} junctions restored across {len(edits)} road records')
