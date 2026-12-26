"""Junction repairs require shared node identity and matching geometry."""
import sys
from pathlib import Path
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from junctions import recover


class JunctionTests(unittest.TestCase):
    def setUp(self):
        self.roads = [
            [5, 7, 1, 0, 'A', [0, 0, 100, 0]],
            [5, 7, 1, 0, 'B', [50, -50, 50, 50]],
        ]
        self.nodes = {1: (0, 0), 2: (50, 1), 3: (100, 0), 4: (50, -50), 5: (50, 50)}
        self.ways = {10: (5, 'A', 0, [1, 2, 3]), 20: (5, 'B', 0, [4, 2, 5])}

    def test_shared_vertex_returns_to_both_roads(self):
        edits, audit = recover(self.roads, self.nodes, self.ways, set())
        self.assertEqual(audit, {2: [(0, 10), (1, 20)]})
        self.assertEqual(edits[0][1], [0, 0, 50, 1, 100, 0])
        self.assertEqual(edits[1][1], [50, -50, 50, 1, 50, 50])

    def test_distinct_ids_at_the_same_coordinates_do_not_join(self):
        self.nodes[6] = self.nodes[2]
        self.ways[20] = (5, 'B', 0, [4, 6, 5])
        self.assertEqual(recover(self.roads, self.nodes, self.ways, set()), ({}, {}))

    def test_restricted_or_ambiguous_turn_does_not_join(self):
        self.assertEqual(recover(self.roads, self.nodes, self.ways, {2}), ({}, {}))
        self.ways[30] = self.ways[10]
        self.assertEqual(recover(self.roads, self.nodes, self.ways, set()), ({}, {}))

    def test_shifted_or_clipped_way_is_skipped(self):
        self.nodes[2] = (50, 7)
        self.assertEqual(recover(self.roads, self.nodes, self.ways, set()), ({}, {}))
        self.nodes[2] = (50, 0)
        self.roads[0][5][0] = 20
        self.assertEqual(recover(self.roads, self.nodes, self.ways, set()), ({}, {}))


if __name__ == '__main__':
    unittest.main()
