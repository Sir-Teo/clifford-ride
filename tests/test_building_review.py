"""Check that the offline map and both spreadsheets agree with the reviewed snapshot."""
from collections import Counter
import csv
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import building_review as review


class ReviewTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with TemporaryDirectory() as temp:
            path = Path(temp) / 'review.html'
            review.write_review(path)
            text = path.read_text(encoding='utf-8')
            cls.payload = json.loads(text.split('const data=', 1)[1].split(';\n', 1)[0])
            with path.with_suffix('.csv').open(encoding='utf-8-sig', newline='') as f:
                cls.table = list(csv.DictReader(f))
            with (Path(temp)/'review-all.csv').open(encoding='utf-8-sig', newline='') as f:
                cls.full = list(csv.DictReader(f))

    def test_map_and_csv_include_the_same_186_conflicts(self):
        self.assertEqual(len(self.table), 186)
        self.assertEqual(len(self.payload['rows']), len(self.table))
        new = []
        for row, item in zip(self.payload['rows'], self.table):
            self.assertEqual(item['comparison'], 'differ')
            self.assertEqual(str(row[0]), item['building_index'])
            self.assertTrue(self.payload['buildings'][row[0]])
            self.assertIn(f'/way/{row[2]}/history', item['source_history'])
            self.assertEqual(self.payload['zones'][str(row[6])], item['district'])
            self.assertEqual(self.full[row[0]], item)
            self.assertEqual(item['new_osm_match'], str(row[11]))
            if row[11]:
                self.assertEqual(item['road_trimmed'], 'True')
                new.append(row[0])
        self.assertEqual(new, [1026, 1029, 1062])

    def test_complete_inventory_lists_sources_without_synthesizing_osm_ids(self):
        self.assertEqual(len(self.full), 5785)
        self.assertEqual(len(self.full), len(self.payload['records']))
        for i, (row, item) in enumerate(zip(self.payload['records'], self.full)):
            self.assertEqual(row[0], i)
            self.assertEqual(item['source'], row[1])
            self.assertEqual(item['floor_rule'], row[10])
            self.assertIn('OpenStreetMap', item['attribution'])
            self.assertIn('odbl/1-0', item['license_url'])
            if item['comparison'] == 'generated':
                self.assertFalse(item['osm_id'] or item['source_history'] or item['osm_building:levels'])
                self.assertEqual(int(item['generator_candidate']), row[2])
            else:
                self.assertFalse(item['generator_candidate'])
                self.assertIn(f'/{row[1]}/{row[2]}/history', item['source_history'])
        self.assertEqual(Counter(r['comparison'] for r in self.full),
                         dict(missing=1234, differ=186, agree=493, generated=3872))

    def test_road_filters_partition_the_original_game_zone(self):
        north, south = 'North of 蝶舞七街', 'South of 蝶舞七街'
        self.assertEqual(Counter(r['review_filter'] for r in self.table),
                         {north: 68, south: 92, '': 26})
        self.assertEqual([self.full[i]['review_filter'] for i in (1026, 1029, 1062)],
                         [south, south, north])
        line = self.payload['split_road'][1::2]
        for row, item in zip(self.payload['records'], self.full):
            side = item['review_filter']
            self.assertEqual(side, row[12] or '')
            self.assertEqual(bool(side), item['district'] == '祈福新邨康怡居')
            if side:
                zs = self.payload['buildings'][row[0]][1::2]
                self.assertTrue(max(zs) < min(line) if side == north else min(zs) > max(line))
                self.assertEqual((item['game_levels'], item['osm_building:levels']), ('6', '4'))

    def test_ambiguous_side_is_not_assigned_by_centroid(self):
        road = [0, 15, 10, 10]
        self.assertEqual(review.review_side([1, 0, 4, 9, 5, 2], road), 'North of 蝶舞七街')
        self.assertEqual(review.review_side([1, 16, 4, 18, 5, 20], road), 'South of 蝶舞七街')
        with self.assertRaisesRegex(ValueError, 'Check the split'):
            review.review_side([1, 0, 4, 10, 5, 2], road)

    def test_stale_map_does_not_reuse_indices(self):
        with self.assertRaisesRegex(ValueError, 'Map changed'):
            review.review_data(b'{}', {'world_sha256': 'stale'})
