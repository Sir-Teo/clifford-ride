"""Build an offline footprint map, discrepancy CSV and full source inventory."""
import argparse
import csv
import hashlib
import json
from pathlib import Path

from building_evidence import pairs, zone_index

ROOT = Path(__file__).resolve().parents[1]
SPLIT_ZONE = '祈福新邨康怡居'
SPLIT_ROAD = '蝶舞七街'


def review_side(ring, road):
    """Classify whole footprints only. Export z increases towards the south."""
    if max(ring[1::2]) < min(road[1::2]):
        return f'North of {SPLIT_ROAD}'
    if min(ring[1::2]) > max(road[1::2]):
        return f'South of {SPLIT_ROAD}'
    raise ValueError(f'Footprint overlaps the latitude band of {SPLIT_ROAD}. Check the split.')


def review_data(raw, audit, previous=None):
    if hashlib.sha256(raw).hexdigest() != audit['world_sha256']:
        raise ValueError('Map changed. Regenerate the evidence before reviewing.')
    if not previous or previous['world_sha256'] != audit['world_sha256']:
        raise ValueError('Expected the matching first-pass evidence.')
    world = json.loads(raw)
    zones = {i: z[0] for i, z in enumerate(world['zones'])}
    zone_rings = [pairs(z[3]) for z in world['zones']]
    previous_ids = {r[0] for r in previous['rows']}
    records = [[*row, row[0] not in previous_ids] for row in audit['osm']]
    rows = [r for r in records if r[9] == 'differ']
    if not rows or len(rows) != audit['summary']['comparison']['differ']:
        raise ValueError('Check the discrepancy count in the evidence table.')
    for first, last, generator, district, start, end in audit['generated']:
        if last-first != end-start or first > last:
            raise ValueError('Broken generator range.')
        for i in range(first, last+1):
            b = world['buildings'][i]
            zone = district if district is not None else zone_index(pairs(b[4]), zone_rings)
            records.append([i, generator, start+i-first, None, None, None, zone, b[1], None,
                            'generated', generator, False])
    records.sort(key=lambda row: row[0])
    if [r[0] for r in records] != list(range(len(world['buildings']))):
        raise ValueError('Missing or duplicate source records.')
    # These are navigation filters inside the existing export zone, not new district boundaries.
    roads = [r[5] for r in world['roads'] if r[4] == SPLIT_ROAD]
    if len(roads) != 1 or len(roads[0]) < 4:
        raise ValueError(f'Expected one road named {SPLIT_ROAD}. Check the split.')
    for record in records:
        ring = world['buildings'][record[0]][4]
        record.append(review_side(ring, roads[0]) if zones.get(record[6]) == SPLIT_ZONE else None)
    return dict(rows=rows, records=records, zones=zones, split_road=roads[0],
                buildings=[b[4] for b in world['buildings']],
                roads=[[r[1], r[5]] for r in world['roads'] if 3 <= r[0] <= 8],
                water=[[w[1], *w[2]] for w in world['water']])


def write_table(path, records, zones, attribution):
    with path.open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['building_index', 'source', 'osm_id', 'generator_candidate', 'version',
                         'shift_z_m', 'road_trimmed', 'zone_index', 'district', 'game_levels',
                         'osm_building:levels', 'comparison', 'floor_rule', 'new_osm_match',
                         'source_history', 'attribution', 'license_url', 'review_filter'])
        for i, kind, oid, v, shift, cut, z, lv, tag, status, rule, new, side in records:
            osm = kind in ('way', 'relation')
            writer.writerow([i, kind, oid if osm else None, None if osm else oid, v, shift, cut,
                             z, zones.get(z), lv, tag, status, rule, new if osm else None,
                             f'https://www.openstreetmap.org/{kind}/{oid}/history' if osm else None,
                             attribution, 'https://opendatacommons.org/licenses/odbl/1-0/', side])


def write_review(path):
    if path.suffix.lower() != '.html':
        raise ValueError('Use an HTML output filename.')
    audit = json.loads((ROOT/'docs/footprint-sources.json').read_bytes())
    previous = json.loads((ROOT/'docs/building-evidence.json').read_bytes())
    data = review_data((ROOT/'data/world.json').read_bytes(), audit, previous)
    template = Path(__file__).with_suffix('.html').read_text(encoding='utf-8')
    payload = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    path.write_text(template.replace('/* DATA */null', payload), encoding='utf-8')
    write_table(path.with_suffix('.csv'), data['rows'], data['zones'], audit['attribution'])
    full = path.with_name(path.stem+'-all.csv')
    write_table(full, data['records'], data['zones'], audit['attribution'])
    print(len(data['rows']), 'conflicts in', path, 'and', path.with_suffix('.csv'))
    print(len(data['records']), 'sources in', full)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    write_review(parser.parse_args().output)
