"""Index every playable road, source footprint and assembled roof for local review."""
import argparse
import csv
from collections import Counter
from hashlib import sha256
import json
import math
from pathlib import Path
import re
import subprocess

import numpy as np
import shapely as sh
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[1]


def read(path):
    return json.loads(path.read_bytes())


def points(flat):
    return np.reshape(flat, (-1, 2)) / 10


def provenance(book, count):
    rows = [None]*count
    for i, kind, ref, version, shift, trim, zone, levels, tagged, _, _ in book['osm']:
        rows[i] = [kind, ref, tagged, version]
    for first, last, method, *_ in book['generated']:
        for i in range(first, last+1):
            rows[i] = [method, None, None, None]
    if not all(rows):
        raise ValueError('Incomplete footprint source index')
    return rows


def polygons(ps):
    # A few export rings meet at one vertex. Keep all pieces for comparison.
    shape = sh.polygons(sh.linearrings(np.concatenate(ps), indices=np.repeat(
        np.arange(len(ps)), [len(p) for p in ps])))
    bad = ~sh.is_valid(shape)
    shape[bad] = sh.make_valid(shape[bad])
    return shape


def overlaps(raw, roofs):
    a, b = STRtree(roofs).query(raw, predicate='intersects')
    size = sh.area(sh.intersection(raw[a], roofs[b]))
    src = [[] for g in raw]
    built = [[] for g in roofs]
    for i, j, area in zip(a.tolist(), b.tolist(), size.tolist()):
        if area > .25:
            src[i].append((area, j))
            built[j].append((area, i))

    def finish(groups):
        return [[j for _, j in sorted(rows, reverse=True)] for rows in groups]
    return finish(src), finish(built)


def stations(roads, pitch):
    count = np.maximum(1, np.ceil(sh.length(roads) / pitch).astype(int))
    indices = np.repeat(np.arange(len(roads)), count)
    fractions = (np.arange(len(indices)) - np.repeat(count.cumsum()-count, count) + .5)/count[indices]
    positions = sh.line_interpolate_point(roads[indices], fractions, normalized=True)
    return positions, indices, count


def sources(folder):
    if not folder:
        return []
    done = set((folder/'reviewed.txt').read_text().split())
    out = []
    # Store links only in the private, generated index. A nearby camera
    # doesn't necessarily see a building past foliage or a garden wall.
    for sid, t in read(folder/'locations.json').items():
        if sid in done and re.fullmatch('[0-9A-Za-z]{18,38}', sid):
            out.append([sid, t['X'], t['Y'], t['x'], t['z'], t.get('n') or ''])
    return sorted(out)


def nearby(photos, road_shapes, roofs, originals):
    if not photos:
        return [[[] for _ in rows] for rows in (road_shapes, roofs, originals)]
    ps = sh.points([[t[3], t[4]] for t in photos])
    tree = STRtree(ps)
    groups = []
    for rows, radius in [(road_shapes, 14), (roofs, 45), (originals, 45)]:
        a, b = tree.query(rows, predicate='dwithin', distance=radius)
        ds = sh.distance(ps[b], rows[a])
        result = [[] for _ in rows]
        for i, j, d in zip(a.tolist(), b.tolist(), ds.tolist()):
            result[i].append([j, round(d, 1)])
        for found in result:
            found.sort(key=lambda pair: (pair[1], -int(photos[pair[0]][0][10:14])
                       if photos[pair[0]][0][10:14].isdecimal() else 0))
        groups.append(result)
    return groups


def road_counts(lines, photos):
    ps, indices, counts = stations(lines, 8)
    if not photos:
        return np.zeros(len(lines)), counts
    tree = STRtree(sh.points([[t[3], t[4]] for t in photos]))
    hits = tree.query_nearest(ps, max_distance=14, all_matches=False)[0]
    return np.bincount(indices[hits], minlength=len(lines)), counts


def angle(dx, dz):
    return math.degrees(math.atan2(dx, -dz))


def bookmark(x, z, bearing, tilt, fov=68, height=2.37):
    # Stop well inside the terrain when a road ends exactly on its border.
    x = min(2338, max(-2338, x))
    z = min(1848, max(-1888, z))
    return [round(v, 3) for v in (x, z, bearing, tilt, fov, height)]


def road_pose(g):
    centre = g.length/2
    # At the bend of path 713 the lens lands inside a tree crown. The
    # straight section further west has a clear view in both directions.
    if g.coords[0] == (329.9, 822.8) and g.coords[-1] == (535.5, 601.2):
        centre = g.project(Point(464, 822.7))
    before, after = [g.interpolate(centre + min(centre, 3)*s) for s in (-1, 1)]
    p = g.interpolate(centre)
    return bookmark(p.x, p.y, angle(after.x-before.x, after.y-before.y), -2)


def roof_poses(roofs, shapes, lines, roads):
    # Select a clear view from the lane which can take in the entire
    # frontage. Where another roof intervenes also supply an overhead view.
    points, ids, _ = stations(lines, 10)
    walls = STRtree(shapes)
    clear = np.ones(len(points), dtype=bool)
    clear[walls.query(points, predicate='dwithin', distance=1.4)[0]] = False
    ps, road_ids = points[clear], ids[clear]
    tree = STRtree(ps)
    centres = sh.centroid(shapes)
    a, b = tree.query(centres, predicate='dwithin', distance=86)
    dist = sh.distance(centres[a], ps[b])
    bounds = sh.bounds(shapes)
    span = np.maximum(bounds[:, 2]-bounds[:, 0], bounds[:, 3]-bounds[:, 1])
    heights = np.array([r['top']-r['lo'] for r in roofs])
    ideal = np.clip(np.maximum(.61*heights, .55*span), 10, 65)
    cost = np.abs(dist-ideal[a]) + np.maximum(0, ideal[a]-dist)*1.45
    cost += np.array([0 if roads[i]['ride'] else 6 for i in road_ids[b]])
    # The centre of a long block can be 40 m away while its blank end
    # wall is only 2 m from the lens. Prefer a street with room to see
    # the elevation, allowing oblique views around the nearest corner.
    setback = sh.distance(ps[b], shapes[a])
    cost += 6.5*np.maximum(0, np.minimum(11, ideal[a]*.53)-setback)
    cost += 2.7*np.maximum(0, np.minimum(14, span[a]*.22)-setback)
    # Test against neighbouring roofs, ignoring the target itself.
    rays = sh.linestrings(np.stack((sh.get_coordinates(ps[b]), sh.get_coordinates(centres[a])), axis=1))
    k, obstacles = walls.query(rays, predicate='crosses')
    blocked = np.zeros(len(rays), dtype=bool)
    blocked[k[obstacles != a[k]]] = True
    order = np.lexsort((b, cost, a))
    out = {}
    for j in order:
        i = int(a[j])
        if i in out or blocked[j] or setback[j] < 3.65:
            continue
        p, t = ps[b[j]], centres[i]
        # Include the foot and cornice of the near elevation. At the
        # tightest angles preserve the pavement in the bottom of frame.
        tilt = math.degrees(math.atan2(.45*heights[i]-2.37, dist[j]))
        fov = 68
        if setback[j] < .42*dist[j] or setback[j] < 6.5:
            lo = math.degrees(math.atan2(-2.37, setback[j]))
            hi = math.degrees(math.atan2(heights[i]-2.37, setback[j]))
            fov = min(88, max(72, hi-lo+7))
            tilt = min((lo+hi)/2, lo+fov/2-2)
        out[i] = (bookmark(p.x, p.y, angle(t.x-p.x, t.y-p.y), min(tilt, 60), fov),
                  int(road_ids[b[j]]))
    result = []
    for i, t in enumerate(centres):
        d = max(13, span[i]*.92)
        overhead = bookmark(t.x, t.y+d*.57, 0, -60, 62, min(600, heights[i]+d))
        # The north edge of this block continues outside the playable
        # terrain. Look over the near facade below the boundary fog.
        if abs(t.x-1910.171) < .01 and bounds[i, 1] < -1939:
            overhead = bookmark(t.x, -1820, 0, -53, 85, 66)
        result.append((*out.get(i, (None, None)), overhead))
    return result


def write_rows(dest, fields, rows):
    with dest.open('w', encoding='utf-8-sig', newline='') as output:
        csv.writer(output).writerows([fields, *rows])


def preview_sets(folder, roads, roofs):
    """Only offer sets rendered at exactly the poses in the current index."""
    expected = {}
    for i, t in enumerate(roads):
        x, z, b, tilt, f, eye = t['pose']
        expected['r'+str(i)] = t['pose']
        expected['v'+str(i)] = [x, z, round(b-180 if b > 0 else b+180, 3), tilt, f, eye]
    for i, t in enumerate(roofs):
        expected['b'+str(i)] = t['pose'] or t['above']
    profiles = []
    for quality in ('full', 'compact'):
        directory = folder/'frames'/quality
        index = directory/'frames.jsonl'
        if not index.exists():
            continue
        records = {t['id']: t for t in map(json.loads, index.read_text().splitlines())}
        if all(k in records and [round(v, 3) for v in records[k]['pose']] == pose and
               (directory/(k+'.jpg')).is_file() for k, pose in expected.items()):
            profiles.append(quality)
    return profiles


def export(folder, source_folder):
    world = ROOT/'data/world.json'
    book = read(ROOT/'docs/footprint-sources.json')
    if book['world_sha256'] != sha256(world.read_bytes()).hexdigest():
        raise ValueError('Footprint record IDs differ from current map')
    base = read(world)
    scene = json.loads(subprocess.check_output(
        ['node', 'tools/survey-records.mjs'], cwd=ROOT))
    roads, roofs = scene['roads'], scene['roofs']
    lines = np.array([LineString(t['p']) for t in roads])
    shapes = polygons([np.array(t['p']) for t in roofs])
    raw = polygons([points(t[4]) for t in base['buildings']])
    # A centre or even every vertex can lie inside while the line between
    # them crosses a concavity. Test the entire exported geometry, allowing
    # contact with the estate boundary. Keep original indices in all layers.
    estate = Polygon(points(base['estate'][0])).buffer(0)
    sh.prepare(estate)
    road_in, roof_in, source_in = (sh.covers(estate, rows).tolist() for rows in (lines, shapes, raw))
    original = provenance(book, len(raw))
    source_match, roof_match = overlaps(raw, shapes)
    poses = roof_poses(roofs, shapes, lines, roads)
    print(len(shapes), 'roof outlines,', sum(bool(t[0]) for t in poses), 'street sightlines')
    photos = sources(source_folder)
    print(len(photos), 'reviewed panorama links')
    road_links, roof_links, raw_links = nearby(photos, lines, shapes, raw)
    hits, counts = road_counts(lines, photos)
    folder.mkdir(parents=True, exist_ok=True)
    src = []
    for i, t in enumerate(base['buildings']):
        p = points(t[4]).tolist()
        c = raw[i].centroid
        pose = bookmark(c.x, c.y+24, 0, -64, 65, min(590, t[1]*3.6+52))
        src.append(dict(p=p, n=t[3], f=t[1], inside=source_in[i], origin=original[i], matches=source_match[i],
                        near=raw_links[i], above=pose, replacement=scene['replaced'].get(str(i))))
    for i, t in enumerate(roads):
        t.update(length=round(lines[i].length, 2), count=int(counts[i]), hits=int(hits[i]),
                 pose=road_pose(lines[i]), near=road_links[i], inside=road_in[i])
    for i, t in enumerate(roofs):
        pose, road, above = poses[i]
        t.update(matches=roof_match[i], near=roof_links[i], pose=pose, above=above, road=road,
                 n=t.get('name', ''), f=t['floors'], inside=roof_in[i])
    write_rows(folder/'roads.csv',
               ['id', 'name', 'length_m', 'width_m', 'class', 'one_way', 'rideable',
                'points', 'near_reviewed_camera', 'panoramas_14m', 'inbound_only_m', 'inside_qifu'],
               [[i, t['n'], t['length'], t['w'], t['c'], t['one'], t['ride'],
                 t['count'], t['hits'], len(t['near']), round(t.get('inboundEnd', 0), 2), t['inside']] for i, t in enumerate(roads)])
    write_rows(folder/'roofs.csv',
               ['id', 'name', 'levels', 'top_m', 'base_m', 'source_intersections',
                'sightline_road', 'panoramas_45m', 'inside_qifu'],
               [[i, t['n'], t['f'], t['top'], t['lo'], ' '.join(map(str, t['matches'])),
                 t['road'], len(t['near']), t['inside']] for i, t in enumerate(roofs)])
    write_rows(folder/'footprints.csv',
               ['id', 'name', 'levels', 'source', 'osm_id', 'tagged_levels', 'version',
                'replacement', 'roof_intersections', 'panoramas_45m', 'inside_qifu'],
               [[i, t['n'], t['f'], *t['origin'], t['replacement'], ' '.join(map(str, t['matches'])),
                 len(t['near']), t['inside']] for i, t in enumerate(src)])
    info = {'r': roads, 'b': roofs, 's': src, 'cameras': photos, 'bounds': base['box'],
            'ring': points(base['estate'][0]).tolist(), 'previews': preview_sets(folder, roads, roofs)}
    payload = json.dumps(info, ensure_ascii=False, separators=(',', ':'))
    html = (ROOT/'tools/estate-survey.html').read_text()
    (folder/'index.html').write_text(html.replace('/*DATA*/', payload.replace('<', r'\u003c')))
    for name, rows in [('roads', roads), ('roofs', roofs), ('source', src)]:
        print(len(rows), name, 'inside 祈福新邨', sum(t['inside'] for t in rows),
              'near a reviewed camera', sum(bool(t['near']) for t in rows))
        if name != 'roads':
            print('Overlap counts', Counter(len(t['matches']) for t in rows))
    return info


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--dir', type=Path, default=ROOT/'dist/estate')
    parser.add_argument('--references', type=Path)
    args = parser.parse_args()
    export(args.dir, args.references)
