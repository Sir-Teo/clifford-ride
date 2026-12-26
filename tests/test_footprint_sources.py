"""Check source coverage offline without Shapely or local XML extracts."""
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'tools'))
from building_evidence import compare, pairs, zone_index


class FootprintSources(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.raw = (ROOT/'data/world.json').read_bytes()
        cls.world = json.loads(cls.raw)
        cls.table = json.loads((ROOT/'docs/footprint-sources.json').read_bytes())
        cls.original = json.loads((ROOT/'docs/building-evidence.json').read_bytes())

    def test_pinned_input_files_and_original_source_records(self):
        self.assertEqual(self.table['world_sha256'], sha256(self.raw).hexdigest())
        self.assertEqual(self.table['osm_sha256_to_bbox'], self.original['osm_sha256_to_bbox'])
        for file, expected in self.table['source_sha256'].items():
            self.assertEqual(sha256((ROOT/file).read_bytes()).hexdigest(), expected, file)
        osm = {r[0]: r for r in self.table['osm']}
        for old in self.original['rows']:
            row = osm.pop(old[0])
            self.assertEqual(row[1], 'way')
            self.assertEqual(row[:1]+row[2:5]+row[6:10], old[:4]+old[5:])
        self.assertEqual(len(osm), 141)
        self.assertEqual(Counter((r[1], r[5]) for r in osm.values()),
                         {('way', True): 136, ('relation', False): 5})
        self.assertEqual({r[2] for r in osm.values() if r[-2] == 'differ'},
                         {1427835493, 1427835496, 1427835529})

    def test_every_export_has_one_source(self):
        osm = self.table['osm']
        indices = [r[0] for r in osm]
        self.assertEqual(len({(r[1], r[2]) for r in osm}), len(osm))
        generated = set()
        counts = Counter()
        for first, last, source, zone, start, end in self.table['generated']:
            self.assertLessEqual(first, last)
            self.assertEqual(last-first, end-start)
            self.assertGreaterEqual(start, 0)
            for i in range(first, last+1):
                indices.append(i)
                candidate = (source, start+i-first)
                self.assertNotIn(candidate, generated)
                generated.add(candidate)
                counts[source] += 1
                building = self.world['buildings'][i]
                self.assertEqual(building[2], 1)
                if source == 'layout.rows':
                    self.assertEqual(building[0], 0)
                    self.assertIsNotNone(zone)
                    self.assertTrue(self.world['zones'][zone][0].startswith('祈福新邨'))
                elif source.startswith('places.'):
                    self.assertEqual(building[0], 7)
        self.assertEqual(sorted(indices), list(range(len(self.world['buildings']))))
        self.assertEqual(counts, self.table['summary']['generated'])
        self.assertEqual(counts, {'layout.rows': 3441, 'layout.extra': 419,
                                  'places.CAMPUS': 7, 'places.ESTATE': 5})

    def test_floor_evidence_keeps_unknowns_separate(self):
        osm, summary = self.table['osm'], self.table['summary']
        self.assertEqual(summary['osm'], Counter(r[1] for r in osm))
        self.assertEqual(summary['comparison'], Counter(r[-2] for r in osm))
        self.assertEqual(summary['comparison'], {'agree': 493, 'differ': 186, 'missing': 1234})
        self.assertEqual(summary['floor_rules'], Counter(r[-1] for r in osm))
        self.assertEqual(summary['floor_rules']['random_area'], 478)
        self.assertEqual(summary['trimmed'], sum(r[5] for r in osm))
        zones = [pairs(z[3]) for z in self.world['zones']]
        differences = Counter()
        for i, kind, oid, version, shift, trimmed, zone, levels, tag, status, rule in osm:
            building = self.world['buildings'][i]
            self.assertEqual(building[1], levels)
            self.assertEqual(status, compare(levels, tag))
            self.assertEqual(zone, zone_index(pairs(building[4]), zones))
            self.assertEqual(rule == 'osm', status == 'agree')
            if status == 'differ':
                differences[self.world['zones'][zone][0]] += 1
        self.assertEqual(differences, {'祈福新邨康怡居': 160, '祈福新邨倚湖湾': 14, '祈福新邨天湖居': 12})
