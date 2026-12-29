"""Build the shareable district list without publishing local imagery or camera records."""
import argparse
from collections import defaultdict
from pathlib import Path
from tempfile import TemporaryDirectory

from shapely.geometry import LineString, Polygon

from estate_survey import ROOT, export, points, read


# This order resolves overlaps in exactly the same way as estate-coverage.md.
ZONES = (2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 19, 20, 22,
         23, 24, 34, 35, 36, 37)


def ranges(ids):
    groups = []
    for i in ids:
        if groups and groups[-1][1] == i - 1:
            groups[-1][1] = i
        else:
            groups.append([i, i])
    return ', '.join(str(i) if i == j else f'{i}–{j}' for i, j in groups) or '—'


def ledger(site):
    zones = read(ROOT/'data/world.json')['zones']
    shapes = {i: Polygon(points(zones[i][3])).buffer(0) for i in ZONES}
    groups = defaultdict(lambda: [[], []])
    for column, layer in enumerate(('r', 'b')):
        for index, record in enumerate(site[layer]):
            if not record['inside'] or record['near']:
                continue
            p = record['p']
            centre = (LineString(p).interpolate(.5, normalized=True) if column == 0
                      else Polygon(p).centroid)
            zone = next((k for k, shape in shapes.items() if shape.covers(centre)), -1)
            groups[zone][column].append(index)

    roads, roofs = (sum(len(pair[c]) for pair in groups.values()) for c in (0, 1))
    rows = [
        '# 祈福新邨 · Records outside camera range',
        '',
        f'The survey covers {len(site["cameras"]):,} panorama records. '
        f'{roads} road lines lack a camera within 14 m and {roofs} roof sections lack one within 45 m. '
        'Use the [review notes](estate-gap-review.md) to check the alternative evidence and remaining uncertainties.',
        '',
        'IDs refer to prepared roads and assembled roofs in the [estate index](estate-survey.md). '
        'Ranges include both ends. A single building can have several roof sections. '
        '“Other” includes unzoned streets, schools and courts.',
        '',
        '| District | Roads | Road IDs | Roofs | Roof IDs |',
        '| --- | ---: | --- | ---: | --- |',
    ]
    for k in (*ZONES, -1):
        if k not in groups:
            continue
        r, b = groups[k]
        name = zones[k][0].replace('祈福新邨', '').replace('祈福新村', '') if k >= 0 else 'Other'
        rows.append(f'| {name} | {len(r)} | {ranges(r)} | {len(b)} | {ranges(b)} |')
    return '\n'.join(rows) + '\n'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--references', type=Path, required=True)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    target = ROOT/'docs/estate-gap-ids.md'
    with TemporaryDirectory() as folder:
        site = export(Path(folder), args.references)
        if not site['cameras']:
            parser.error('No reviewed panoramas found in the reference directory')
        report = ledger(site)
    if args.check:
        if report != target.read_text(encoding='utf-8'):
            raise SystemExit('Coverage changed. Review the district lists before updating the ledger.')
    else:
        target.write_text(report, encoding='utf-8')
