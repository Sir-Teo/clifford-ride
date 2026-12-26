"""Run offline, including when the original XML extracts are unavailable."""
import ast
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import building_evidence as ev


class BuildingEvidenceTests(unittest.TestCase):
    def test_ring_order_and_simplification(self):
        ring = [(0, 0), (100, 0), (100, 100), (0, 100)]
        self.assertTrue(ev.fits(ring, ring[2:] + ring[:2]))
        self.assertTrue(ev.fits(ring, ring[::-1]))
        self.assertFalse(ev.fits(ring, ring[:2] + ring[2:][::-1]))
        self.assertFalse(ev.fits(ring, ring + ring[:1]))
        self.assertFalse(ev.fits(ring + ring[:1], ring))
        self.assertFalse(ev.fits(ring, [(1, 0)] + ring[1:]))
        self.assertTrue(ev.fits(ring + [(4, 50)], ring))
        self.assertFalse(ev.fits(ring + [(6, 50)], ring))

    def test_shifted_match_requires_one_way_and_one_building(self):
        nodes = {1: (0, 7), 2: (10, 7), 3: (10, 17), 4: (0, 17)}
        way = (1, [1, 2, 3, 4, 1], '4', False)
        buildings = [[0, 6, 1, '', [0, 0, 100, 0, 100, 100, 0, 100], 0]]
        self.assertEqual(ev.identify(buildings, nodes, {20: way}), {0: (20, -7, 0)})
        self.assertEqual(ev.identify(buildings, nodes, {20: way, 21: way}), {})
        self.assertEqual(ev.identify(buildings * 2, nodes, {20: way}), {})
        self.assertEqual(ev.identify(buildings, {**nodes, 1: (0, 8)}, {20: way}), {})

    def test_xml_overlap_incomplete_ways_and_conflicting_versions(self):
        xml = """<osm>
        <node id="1" lat="0" lon="0"/><node id="2" lat="0" lon="1"/>
        <node id="3" lat="1" lon="0"/>
        <way id="4" version="5" user="ignored"><nd ref="1"/><nd ref="2"/>
        <nd ref="3"/><nd ref="1"/><tag k="building" v="yes"/></way>
        <way id="5"><nd ref="1"/><nd ref="2"/><nd ref="3"/><tag k="building" v="yes"/></way>
        <way id="6"><nd ref="1"/><nd ref="2"/><nd ref="9"/><nd ref="1"/>
        <tag k="building" v="yes"/></way></osm>"""
        with tempfile.TemporaryDirectory() as directory:
            a, b = (Path(directory) / f for f in ('a.osm', 'b.osm'))
            a.write_text(xml)
            b.write_text(xml)
            _, ways, sources = ev.read_maps([a, b], [0, 0])
            self.assertEqual(ways, {4: (5, (1, 2, 3, 1), None, False)})
            self.assertEqual(len(sources), 1)
            b.write_text(xml.replace('version="5"', 'version="6"'))
            with self.assertRaisesRegex(ValueError, 'Conflicting'):
                ev.read_maps([a, b], [0, 0])

    def test_level_tags(self):
        self.assertEqual(ev.compare(6, None), 'missing')
        self.assertEqual(ev.compare(6, '4;6'), 'unparsed')
        self.assertEqual(ev.compare(6, '6.0'), 'agree')
        self.assertEqual(ev.compare(6, '4'), 'differ')

    def test_supported_layout_offsets(self):
        tree = ast.parse((ROOT / 'tools/layout.py').read_text(encoding='utf-8'))
        values = {node.targets[0].id: ast.literal_eval(node.value)
                  for node in tree.body if isinstance(node, ast.Assign)
                  and isinstance(node.targets[0], ast.Name) and node.targets[0].id in ('MOVE', 'FIX')}
        self.assertTrue(all(f[2] == 0 for f in values['FIX']))
        self.assertEqual(set(ev.SHIFTS_M), {0, *values['MOVE'].values(), *(f[3] for f in values['FIX'])})

    def test_checked_evidence_matches_export(self):
        raw = (ROOT / 'data/world.json').read_bytes()
        world = json.loads(raw)
        data = json.loads((ROOT / 'docs/building-evidence.json').read_bytes())
        self.assertEqual(data['world_sha256'], sha256(raw).hexdigest())
        self.assertEqual(data['columns'], ev.COLUMNS)
        self.assertEqual(data['building_records'], len(world['buildings']))
        rows = data['rows']
        self.assertEqual(data['unique_matches'], len(rows))
        self.assertEqual(data['without_unique_match'], len(world['buildings']) - len(rows))
        self.assertEqual(len({r[0] for r in rows}), len(rows))
        self.assertEqual(len({r[1] for r in rows}), len(rows))
        self.assertEqual(data['comparison_counts'], Counter(r[-1] for r in rows))
        zones = [ev.pairs(zone[3]) for zone in world['zones']]
        differences = Counter()
        for i, oid, version, dz, omitted, zone, levels, tag, status in rows:
            self.assertGreaterEqual(i, 0)
            self.assertGreater(oid, 0)
            self.assertIn(dz, ev.SHIFTS_M)
            self.assertGreaterEqual(omitted, 0)
            building = world['buildings'][i]
            self.assertEqual(zone, ev.zone_index(ev.pairs(building[4]), zones))
            self.assertEqual(levels, building[1])
            self.assertEqual(status, ev.compare(levels, tag))
            if status == 'differ':
                differences[world['zones'][zone][0], levels, tag] += 1
        # Revisit the review table in docs/building-evidence.md on source changes.
        self.assertEqual(differences, {('祈福新邨康怡居', 6, '4'): 157,
                                       ('祈福新邨倚湖湾', 30, '33'): 14,
                                       ('祈福新邨天湖居', 17, '18'): 12})


if __name__ == '__main__':
    unittest.main()
