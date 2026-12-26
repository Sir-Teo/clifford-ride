"""Build an offline footprint review map and CSV from the pinned developer audit."""
import argparse
import csv
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def review_data(raw, audit):
    if hashlib.sha256(raw).hexdigest() != audit['world_sha256']:
        raise ValueError('Map changed. Regenerate the evidence before reviewing.')
    world = json.loads(raw)
    rows = [r for r in audit['rows'] if r[-1] == 'differ']
    if not rows or len(rows) != audit['comparison_counts']['differ']:
        raise ValueError('Check the discrepancy count in the evidence table.')
    zones = {i: world['zones'][i][0] if i is not None else 'Unassigned'
             for i in {r[5] for r in rows}}
    return dict(rows=rows, zones=zones,
                buildings=[b[4] for b in world['buildings']],
                roads=[[r[1], r[5]] for r in world['roads'] if 3 <= r[0] <= 8],
                water=[[w[1], *w[2]] for w in world['water']])


def write_review(path):
    if path.suffix.lower() != '.html':
        raise ValueError('Use an HTML output filename.')
    audit = json.loads((ROOT / 'docs/building-evidence.json').read_text(encoding='utf-8'))
    data = review_data((ROOT / 'data/world.json').read_bytes(), audit)
    template = Path(__file__).with_suffix('.html').read_text(encoding='utf-8')
    payload = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    path.write_text(template.replace('/* DATA */null', payload), encoding='utf-8')
    with path.with_suffix('.csv').open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f)
        writer.writerow([*audit['columns'], 'district', 'source_history', 'attribution'])
        for row in data['rows']:
            writer.writerow([*row, data['zones'][row[5]],
                             f'https://www.openstreetmap.org/way/{row[1]}/history',
                             audit['attribution']])
    print(len(data['rows']), 'records in', path, 'and', path.with_suffix('.csv'))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    write_review(parser.parse_args().output)
