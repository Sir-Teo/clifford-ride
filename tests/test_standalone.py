"""Confirm that the downloadable game is built from the tracked sources."""
import base64
import json
from pathlib import Path
import re
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import standalone


class OfflineGameTests(unittest.TestCase):
    def test_game_assets_modules_and_credits(self):
        page = standalone.pack()
        self.assertNotIn('fonts.googleapis.com', page)
        self.assertIn("import('ride/app.js')", page)
        self.assertIn('Microsoft Rocketbox · MIT', page)
        self.assertIn('three.js · MIT', page)
        self.assertIn('OpenStreetMap contributors', page)
        imports = json.loads(page.split('<script type="importmap">', 1)[1].split('</script>', 1)[0])['imports']
        files = json.loads(page.split('globalThis.rideFiles=', 1)[1].split('</script>', 1)[0])
        for name in ('ride/app.js', 'ride/lib/three.module.min.js', 'ride/plan-ui.js',
                     'ride/ride-charts.js', 'ride/metro.js', 'ride/data/junctions.js'):
            self.assertIn(name, imports)
        for name, url in imports.items():
            source = base64.b64decode(url.split(',', 1)[1], validate=True).decode('utf-8')
            self.assertIsNone(standalone.IMPORT.search(source), name)
            for ref in re.findall(r"""\bfrom\s*['"](ride/[^'"]+)['"]""", source):
                self.assertIn(ref, imports)
        for name in ('./data/world.json', './models/people-base.bin', './models/people-extra.bin',
                     './tex/road.jpg', './models/cars.webp'):
            self.assertIn(name, files)
        for name, url in files.items():
            self.assertTrue(base64.b64decode(url.split(',', 1)[1], validate=True) == (ROOT/name).read_bytes(), name)
