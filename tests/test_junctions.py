"""Junction repairs require shared node identity and matching geometry."""
import sys
from pathlib import Path
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from junctions import recover, fit_closed_loop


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

class LoopTests(unittest.TestCase):
    def setUp(self):
        self.ring = [(0, 0), (50, 2), (100, 0), (60, 100), (0, 0)]
        self.line = [self.ring[i] for i in [0, 2, 3, 4]]
        self.refs = [1, 2, 3, 4, 1]

    def test_only_the_same_node_can_close_a_loop(self):
        self.assertEqual(fit_closed_loop(self.ring, self.line, self.refs), {0, 2, 3, 4})
        self.assertIsNone(fit_closed_loop(self.ring, self.line, [1, 2, 3, 4, 5]))
        self.assertIsNone(fit_closed_loop(self.ring, self.line[::-1], self.refs))
        self.ring[1] = (60, 100)
        self.assertIsNone(fit_closed_loop(self.ring, self.line, self.refs))

    def test_oneway_status_shared_id_and_restrictions_are_required(self):
        coords = [v for p in self.line for v in p]
        roads = [[5, 7, 1, 1, '', coords], [5, 7, 1, 0, '', [50, 2, 50, -50]]]
        nodes = dict(zip(self.refs, self.ring))
        nodes[6] = (50, -50)
        ways = {10: (5, '', 1, self.refs), 20: (5, '', 0, [2, 6])}
        edits, audit = recover(roads, nodes, ways, set())
        self.assertEqual(audit, {2: [(0, 10), (1, 20)]})
        self.assertEqual(edits[0][1], [v for p in self.ring for v in p])
        self.assertEqual(recover(roads, nodes, ways, {2}), ({}, {}))
        ways[10] = (5, '', 0, self.refs)
        roads[0][3] = 0
        self.assertEqual(recover(roads, nodes, ways, set()), ({}, {}))

    def test_each_span_of_a_loop_must_match_including_the_closure(self):
        pts = self.ring[:-1] + [(30, 50), (0, 0)]
        refs = [1, 2, 3, 4, 5, 1]
        self.assertEqual(fit_closed_loop(pts, self.line, refs), {0, 2, 3, 5})
        pts[-2] = (19, 50)
        self.assertIsNone(fit_closed_loop(pts, self.line, refs))
