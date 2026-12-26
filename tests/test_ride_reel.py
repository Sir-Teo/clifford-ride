"""Check the MP4 edit used by the film player and the retimed download."""
import json
from pathlib import Path
import runpy
import shutil
import subprocess
import unittest

root = Path(__file__).resolve().parents[1]
reel = runpy.run_path(str(root / 'tools' / 'ride-reel.py'))


def probe(path):
    return json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_streams', '-show_chapters', '-of', 'json', path
    ]))


@unittest.skipUnless(shutil.which('ffprobe'), 'Install ffprobe to check published MP4s')
class RideReel(unittest.TestCase):
    def check_streams(self, movie, frames):
        video, audio = movie['streams'][:2]
        self.assertEqual((video['codec_name'], video['r_frame_rate'], int(video['nb_frames'])),
                         ('h264', '24/1', frames))
        self.assertEqual((video['width'], video['height']), (1280, 720))
        self.assertEqual((audio['codec_name'], audio['sample_rate']), ('aac', '48000'))
        self.assertAlmostEqual(float(audio['duration']), frames / 24, delta=.01)

    def test_inputs_fit_the_edit_without_truncation(self):
        sizes = [48 * 24, 20 * 24] + [12 * 24] * len(reel['inserts'])
        self.assertEqual(len(sizes), len(reel['inputs']))
        for path, frames in zip(reel['inputs'], sizes):
            with self.subTest(clip=path.name):
                self.check_streams(probe(path), frames)

    def test_chapters_share_the_same_frames_at_both_speeds(self):
        movie = probe(root / 'media' / 'estate-tour.mp4')
        markers = movie['chapters']
        # The new No. 2 take lasts 20 seconds. All eight inserts follow
        # it, and the original lake and night shots keep their 128 frames.
        starts = [0, 192, 320, 448, 576] + [1056 + 288*i for i in range(8)] + [3360, 3488]
        ends = starts[1:] + [3616]
        self.check_streams(movie, ends[-1])
        video = movie['streams'][0]
        # A truncated edit list can report all packets but hide the last
        # frame from decoders. Check the display duration as well.
        self.assertEqual(video['avg_frame_rate'], '24/1')
        self.assertAlmostEqual(float(video['duration']), ends[-1] / 24, delta=.001)
        self.assertEqual(len(markers), len(starts))
        self.assertIn('18街2号', markers[4]['tags']['title'])
        for marker, start, end in zip(markers, starts, ends):
            self.assertAlmostEqual(float(marker['start_time']), start / 24, delta=.001)
            self.assertAlmostEqual(float(marker['end_time']), end / 24, delta=.001)
        for rate in (24, 18):
            chapters = list(reel['chapters'](rate))[3:]
            self.assertEqual(len(chapters), len(markers))
            for chapter, start, end, marker in zip(chapters, starts, ends, markers):
                self.assertIn(f'TIMEBASE=1/{rate}\nSTART={start}\nEND={end}\n', chapter)
                self.assertIn(marker['tags']['title'], chapter)
