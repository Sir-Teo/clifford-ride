"""Build a private, offline comparison of the 18th Street recording and matching photo views."""
import argparse
import json
from pathlib import Path
from shutil import copyfile
from subprocess import check_output, run
from tempfile import TemporaryDirectory

TOOLS = Path(__file__).resolve().parent
OUT = TOOLS.parent / 'dist' / '18th-street'


def check_size(path, width, height, video=False):
    stream, = json.loads(check_output([
        'ffprobe', '-v', 'error', '-of', 'json', '-select_streams', 'v:0',
        '-show_entries', 'stream=width,height,nb_frames,r_frame_rate', path,
    ]))['streams']
    if (stream['width'], stream['height']) != (width, height):
        raise ValueError(f'{path} must be {width} × {height}')
    if video and (stream.get('nb_frames'), stream.get('r_frame_rate')) != ('253', '29/1'):
        raise ValueError(f'{path} must contain 253 frames at 29 fps')


def encode(output, options, crf):
    run(['ffmpeg', '-v', 'error', '-nostdin', *options, '-frames:v', '253',
         '-an', '-map_metadata', '-1', '-c:v', 'libx264', '-threads', '6',
         '-preset', 'fast', '-crf', str(crf), '-pix_fmt', 'yuv420p',
         '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
         '-movflags', '+faststart', output], check=True)


# Keep the two-photo version usable without the earlier upload. Photo 9
# repeats the courtyard reference, so only one copy belongs in the review.
def stills(portico, terrace, places):
    if places:
        for number, key in enumerate(['lakeview', 'hedgewalk', 'laundry', 'tortoise', 'brickwalk'], 1):
            yield key, places / f'{number}-Photo-{number}.jpg', 959, 1280
        yield 'garden', places / '7-Photo-7.jpg', 720, 1280
        yield 'no2', places / '8-Photo-8.jpg', 1280, 720
    yield 'portico', portico, 720, 1280
    yield 'terrace', terrace, 1280, 720


def build(frames, movie, portico, terrace, places=None):
    if not (OUT.parent / 'clifford-offline.html').is_file():
        raise FileNotFoundError('Build dist/clifford-offline.html with tools/standalone.py first')
    for i in range(253):
        frame = frames / f'{i:03}.png'
        if not frame.is_file():
            raise FileNotFoundError(frame)
    check_size(movie, 720, 1280, video=True)
    OUT.mkdir(mode=0o700, exist_ok=True)
    with TemporaryDirectory(dir=OUT) as temp:
        folder = Path(temp)
        for key, photo, w, h in stills(portico, terrace, places):
            still = frames / f'{key}.png'
            check_size(still, w, h)
            check_size(photo, w, h)
            copyfile(still, folder / still.name)
            copyfile(photo, folder / f'{key}.jpg')
        sequence = ['-framerate', '29', '-start_number', '0', '-i', frames / '%03d.png']
        game, pair = folder / '18th-street.mp4', folder / 'comparison.mp4'
        encode(game, [*sequence, '-vf', 'scale=out_color_matrix=bt709'], 15)
        # Match by frame index to ignore container start offsets and the longer audio track.
        graph = ('[0:v]settb=1/29,setpts=N[ref];'
                 '[1:v]scale=out_color_matrix=bt709,format=yuv420p,settb=1/29,setpts=N[game];'
                 '[ref][game]hstack=inputs=2[pair]')
        encode(pair, ['-i', movie, *sequence, '-filter_complex', graph,
                      '-map', '[pair]', '-r', '29', '-fps_mode', 'cfr'], 16)
        check_size(game, 720, 1280, video=True)
        check_size(pair, 1440, 1280, video=True)
        template = (TOOLS / 'pan-review.html.in').read_text(encoding='utf-8')
        if places:
            template = template.replace('data-places="no"', 'data-places="yes"')
        if (OUT.parent / 'views' / 'index.html').is_file():
            template = template.replace('id="gallery" hidden', 'id="gallery"')
        (folder / 'index.html').write_text(template, encoding='utf-8')
        for item in folder.iterdir():
            item.replace(OUT / item.name)
    print(OUT / 'index.html')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('frames', type=Path, help='directory created by pan-footage.cjs')
    parser.add_argument('movie', type=Path, help='original portrait video')
    parser.add_argument('portico', type=Path, help='portrait photo looking at the doorway')
    parser.add_argument('terrace', type=Path, help='landscape photo looking over the railing')
    parser.add_argument('--places', type=Path, help='folder with the numbered photos from the first upload')
    build(**vars(parser.parse_args()))
