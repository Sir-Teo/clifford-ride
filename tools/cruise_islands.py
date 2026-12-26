"""Trace isolated Cruise roads to local OSM XML without proposing synthetic turns."""
import argparse
import csv
import sys
from collections import Counter, defaultdict
import json
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET

from junctions import CLASSES, fit, fit_closed_loop, read_maps

ROOT = Path(__file__).resolve().parents[1]
# Use the same overlay, filtering, graph and quantization as route_audit.mjs.
GRAPH = """
import {readFileSync} from 'node:fs';
import * as world from './world.js';
import {cruiseRoad} from './navigation.js';
import {buildGraph,key} from './tools/route_graph.mjs';
const data=JSON.parse(readFileSync('data/world.json'));
world.setData(data);
world.prepRoads();
const roads=world.roads.filter(cruiseRoad);
const graph=buildGraph(roads,[],false), groups=new Map();
for(const start of graph.keys()){
  if(groups.has(start))continue;
  const todo=new Set([start]);
  for(const node of todo){
    groups.set(node,start);
    for(const neighbour of graph.get(node).keys())todo.add(neighbour);
  }
}
console.log(JSON.stringify(roads.map(r=>[r.i,groups.get(key(r.p[0])),Math.round(r.len)])));
"""


def audit(paths):
    data = json.loads((ROOT / 'data/world.json').read_bytes())
    graph = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', GRAPH], cwd=ROOT))
    groups = Counter(g for _, g, _ in graph)
    sizes = {i: groups[g] for i, g, _ in graph}
    nodes, eligible, blocked = read_maps(paths, data['origin'])
    tags, refs, incident, lookup = {}, {}, defaultdict(set), defaultdict(set)
    for path in paths:
        for way in ET.parse(path).getroot().findall('way'):
            t = {s.get('k'): s.get('v') for s in way.findall('tag')}
            if 'highway' not in t:
                continue
            oid = int(way.attrib['id'])
            nd = [int(n.get('ref')) for n in way.findall('nd')]
            if len(nd) < 2 or not all(n in nodes for n in nd):
                continue
            if oid in refs and (refs[oid] != nd or tags[oid] != t):
                raise ValueError(f'Conflicting versions of way {oid}')
            refs[oid], tags[oid] = nd, t
            for node in nd:
                incident[node].add(oid)
            kind = CLASSES.get(t['highway'].removesuffix('_link'))
            lookup[kind, nodes[nd[0]], nodes[nd[-1]]].add(oid)

    endpoints = defaultdict(set)
    for oid, nd in refs.items():
        endpoints[nodes[nd[0]], nodes[nd[-1]]].add(oid)
    matches, discrepancies, loops = {}, {}, {}

    for i, group, _ in graph:
        kind, _, _, one, name, flat = data['roads'][i]
        pts = list(zip(flat[::2], flat[1::2]))
        found = [oid for oid in lookup[kind, pts[0], pts[-1]]
                 if tags[oid].get('name', '') == name
                 and int(tags[oid].get('oneway') == 'yes') == one
                 and fit([nodes[n] for n in refs[oid]], pts)]
        if len(found) == 1:
            matches[i] = found[0]
        elif groups[group] == 1 and not found:
            alternatives = [oid for oid in endpoints[pts[0], pts[-1]]
                            if tags[oid]['highway'].removesuffix('_link') in CLASSES
                            and CLASSES[tags[oid]['highway'].removesuffix('_link')] != kind
                            and fit([nodes[n] for n in refs[oid]], pts)]
            if len(alternatives) == 1:
                discrepancies[i] = alternatives[0]
        # Review a one-way closed ring only if exactly one omitted point explains
        # its entire difference from the shipped road. Never modify the graph.
        if one and pts[0] == pts[-1]:
            for oid in lookup[kind, pts[0], pts[-1]]:
                nd = refs[oid]
                if (oid not in eligible or tags[oid].get('oneway') != 'yes'
                        or tags[oid].get('name', '') != name):
                    continue
                keep = fit_closed_loop([nodes[n] for n in nd], pts, nd)
                if keep:
                    missing = next(j for j in range(len(nd)) if j not in keep)
                    loops[oid, nd[missing]] = i
    counts = Counter(matches.values())
    matched = {oid: i for i, oid in matches.items() if counts[oid] == 1}
    west, east, north, south = data['box']
    out = csv.writer(sys.stdout, lineterminator='\n')
    out.writerow(['road', 'metres', 'name', 'classification', 'candidate_way', 'node:other_way:detail'])
    print(len(graph), 'Cruise records in', len(groups), 'groups', file=sys.stderr)
    summary = Counter()
    for i, group, length in graph:
        if groups[group] != 1:
            continue
        _, _, _, _, name, flat = data['roads'][i]
        edge = any(x/10 in (west, east) or z/10 in (north, south)
                   for x, z in [flat[:2], flat[-2:]])
        oid = matches.get(i, discrepancies.get(i))
        details = []
        if i in discrepancies:
            category = 'class-mismatch'
        elif oid not in matched:
            category = 'map-edge' if edge else 'unmatched'
            oid = None
        elif tags[oid].get('access') == 'private':
            category = 'private'
        elif oid not in eligible:
            category = 'filtered'
        else:
            category = 'review'
        if oid:
            t = tags[oid]
            details.extend(f'{k}={t[k]}' for k in ('highway', 'layer', 'access') if k in t)
            links = [(n, o) for n in refs[oid] for o in sorted(incident[n] - {oid})]
            if category == 'review' and links and all(tags[o].get('access') == 'private' for n, o in links):
                category = 'private-neighbours'
            for n, o in links:
                detail = tags[o].get('access', tags[o]['highway'])
                if tags[o].get('tunnel') == 'yes':
                    detail += '/tunnel'
                if tags[o].get('bridge') == 'yes':
                    detail += '/bridge'
                if n in blocked:
                    detail += '/blocked'
                elif (o, n) in loops and category in ('review', 'loop-review'):
                    category = 'loop-review'
                    loop = loops[o, n]
                    detail += f'/loop-{loop}/group-{sizes[loop]}'
                elif o in matched:
                    detail += f'/road-{matched[o]}/group-{sizes[matched[o]]}'
                elif o not in eligible:
                    detail += '/filtered'
                details.append(f'{n}:{o}:{detail}')
        out.writerow([i, length, name, category, oid, ' '.join(details)])
        summary[category] += 1
    print(sum(summary.values()), 'single-road groups', dict(summary), file=sys.stderr)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('extracts', nargs='+', type=Path)
    audit(parser.parse_args().extracts)
