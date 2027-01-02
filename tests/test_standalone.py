"""Confirm that the downloadable game is built from the tracked sources."""
import base64
import gzip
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
        self.assertIn('MakeHuman · CC0<', page)
        self.assertIn('three.js · MIT', page)
        self.assertIn('OpenStreetMap contributors', page)
        imports, files = self.check_bundle(page, compressed=True)
        for name in ('ride/app.js', 'ride/school-inside.js', 'ride/ride-display.js', 'ride/lib/three.module.min.js', 'ride/hints.js',
                     'ride/car-access.js', 'ride/player-car.js', 'ride/start-map.js', 'ride/drive-hud.js', 'ride/touch-pad.js', 'ride/pause-menu.js', 'ride/player-drive.js',
                     'ride/metro.js', 'ride/data/junctions.js'):
            self.assertIn(name, imports)
        self.assertNotIn('ride/school-entry.js', imports)
        self.assertNotIn('ride/map-snapshot.js', imports)
        self.assertNotIn('./data/map.json', files)
        for name in ('./data/world.json', './models/people-base.bin', './models/people-extra.bin', './models/folk/folk.bin',
                     './tex/road.jpg', './tex/sky_day.jpg', './tex/sky_cirrus.jpg',
                     './tex/garden-street.webp', './tex/garden-plates.png', './tex/garden-papers.png',
                     './models/cars.webp', './media/ride-morning.mp3',
                     './media/ride-bank.mp3', './media/ride-dusk.mp3'):
            self.assertIn(name, files)

    def test_legacy_ride(self):
        self.check_bundle(standalone.pack(compress=False))

    def check_bundle(self, page, compressed=False):
        imports = json.loads(page.split('<script type="importmap">', 1)[1].split('</script>', 1)[0])['imports']
        files = json.loads(page.split('globalThis.rideFiles=', 1)[1].split('</script>', 1)[0])
        self.assertIn('ride/loading.js', imports)
        for name, url in imports.items():
            source = base64.b64decode(url.split(',', 1)[1], validate=True).decode('utf-8')
            if name == 'ride/loading.js':
                self.assertIn('fetch(globalThis.rideFiles[path],', source)
                self.assertIn('image.src = globalThis.rideFiles[path];', source)
                self.assertEqual('new DecompressionStream' in source, compressed)
            self.assertIsNone(standalone.IMPORT.search(source), name)
            for ref in re.findall(r"""\bfrom\s*['"](ride/[^'"]+)['"]""", source):
                self.assertIn(ref, imports)
        for name, url in files.items():
            mime, content = url.split(',', 1)
            data = base64.b64decode(content, validate=True)
            zipped = compressed and name.endswith(('.json', '.bin'))
            self.assertEqual(mime == 'data:application/gzip;base64', zipped, name)
            self.assertTrue((gzip.decompress(data) if zipped else data) == (ROOT/name).read_bytes(), name)
        return imports, files
