"""Check Shiguanglu against local OSM XML without downloading map data."""
import argparse
import json
import math
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]


def check(paths):
    # Read the same entrance records as the game rather than keeping a second
    # copy of the hand-aligned coordinates in the verifier.
    query = """
import {stationSite} from './metro.js';
import {readFileSync} from 'node:fs';
const {buildings,origin}=JSON.parse(readFileSync('data/world.json'));
const {portals}=stationSite(buildings);
console.log(JSON.stringify({portals,origin}));
"""
    data = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', query], cwd=ROOT))
    if len(data['portals']) != 3:
        raise ValueError('The station overlay did not match this export.')
    lat, lon = data['origin']
    way_ids = {p['way'] for p in data['portals']} | {832854204}
    node_ids = {p['node'] for p in data['portals']}
    nodes, ways = {}, {}
    for path in paths:
        for obj in ET.parse(path).getroot():
            if obj.tag not in ('way', 'node'):
                continue
            key = int(obj.get('id'))
            if obj.tag == 'way' and key in way_ids:
                ways[key] = obj
            elif obj.tag == 'node' and key in node_ids:
                nodes[key] = obj
    if nodes.keys() != node_ids or ways.keys() != way_ids:
        raise ValueError('The input does not cover the required station and entrances.')

    def tags(obj):
        return {t.get('k'): t.get('v') for t in obj.findall('tag')}

    hall = tags(ways[832854204])
    if (hall.get('building'), hall.get('layer'), hall.get('name')) != ('train_station', '-1', '市广路'):
        raise ValueError('Review the station layer or name before using this overlay.')
    for p in data['portals']:
        way, node = ways[p['way']], nodes[p['node']]
        label = p['ref']
        if (p['node'] not in {int(n.get('ref')) for n in way.findall('nd')}
                or tags(node).get('railway') != 'subway_entrance'
                or tags(node).get('ref') != label or tags(node).get('level') != '0'):
            raise ValueError(f'Review the membership or label for exit {label}.')
        x = (float(node.get('lon')) - lon) * 111320 * math.cos(math.radians(lat))
        z = (lat - float(node.get('lat'))) * 110750
        error = math.dist(p['front'], (x, z))
        if error > .01:
            raise ValueError(f'Exit {label} moved by {error:.2f} game metres.')
        print(f"{label}  node {p['node']}  way {p['way']}  projected ({x:.2f}, {z:.2f})")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('extracts', nargs='+', type=Path)
    check(parser.parse_args().extracts)
