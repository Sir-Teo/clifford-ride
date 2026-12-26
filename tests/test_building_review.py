"""Check that the offline map and spreadsheet agree with the reviewed snapshot."""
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
    def test_map_and_csv_include_the_same_183_buildings(self):
        with TemporaryDirectory() as temp:
            path = Path(temp) / 'review.html'
            review.write_review(path)
            text = path.read_text(encoding='utf-8')
            payload = json.loads(text.split('const data=', 1)[1].split(';\n', 1)[0])
            with path.with_suffix('.csv').open(encoding='utf-8-sig', newline='') as f:
                table = list(csv.DictReader(f))
            self.assertEqual(len(table), 183)
            self.assertEqual(len(payload['rows']), len(table))
            for row, item in zip(payload['rows'], table):
                self.assertEqual(item['comparison'], 'differ')
                self.assertEqual(str(row[0]), item['building_index'])
                self.assertTrue(payload['buildings'][row[0]])
                self.assertIn(f'/way/{row[1]}/history', item['source_history'])
                self.assertEqual(payload['zones'][str(row[5])], item['district'])
                self.assertIn('OpenStreetMap', item['attribution'])

    def test_stale_map_does_not_reuse_indices(self):
        with self.assertRaisesRegex(ValueError, 'Map changed'):
            review.review_data(b'{}', {'world_sha256': 'stale'})
