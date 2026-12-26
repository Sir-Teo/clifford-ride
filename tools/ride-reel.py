"""Join the published rides in daylight order with MP4 chapter markers."""
import json
import pathlib
import subprocess
import sys
import tempfile

media = pathlib.Path(__file__).resolve().parents[1] / 'media'
inserts = [
    ('ninth-street.mp4', '绿怡花园九街 · LÜYI GARDEN   /   9TH STREET'),
    ('haojing.mp4', '湖畔豪庭 · HUPAN HAOTING   /   HAOJING WEST ROAD'),
    ('kornville.mp4', '康怡雅园 · KORNVILLE'),
    ('haiqing.mp4', '海晴居 · WATERMARK'),
    ('yueming.mp4', '月明轩 · YUEMING XUAN'),
]
inputs = [media / 'clifford-ride.mp4', *(media / name for name, _ in inserts)]
splice, original, clip = 896, 48 * 24, 12 * 24


def chapters():
    info = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_chapters', '-of', 'json', inputs[0]
    ]))
    marks = [(round(float(c['start_time']) * 24), c['tags']['title']) for c in info['chapters']]
    # Hold the original 18th Street arrival at 00:24 and finish at night.
    assert len(marks) == 7 and marks[5][0] == splice
    extra = len(inserts) * clip
    middle = [(splice + i * clip, title) for i, (_, title) in enumerate(inserts)]
    marks = marks[:5] + middle + [(frame + extra, title) for frame, title in marks[5:]]
    ends = [frame for frame, _ in marks[1:]] + [original + extra]
    yield ';FFMETADATA1'
    yield 'title=Clifford Ride · 祈福新邨'
    yield 'comment=3D reconstruction. Map © OpenStreetMap contributors, ODbL.'
    for (start, title), end in zip(marks, ends):
        yield f'[CHAPTER]\nTIMEBASE=1/24\nSTART={start}\nEND={end}\ntitle={title}'


def assemble(output):
    # At 24 fps and 48 kHz each frame spans exactly 2000 stereo samples.
    parts = [(0, 0, splice)]
    parts.extend((i, 0, clip) for i in range(1, len(inputs)))
    parts.append((0, splice, original))
    filters = []
    for i, (source, a, b) in enumerate(parts):
        video = f'[{source}:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS'
        audio = f'[{source}:a]atrim=start_sample={a*2000}:end_sample={b*2000},asetpts=PTS-STARTPTS'
        if i == 0:
            video += ',fade=out:s=889:n=7'
            audio += ',afade=out:ss=1777600:ns=14400'
        if i == len(parts) - 1:
            video += ',fade=in:s=0:n=7'
            audio += ',afade=in:ss=0:ns=14400'
        filters.extend([video + f'[v{i}]', audio + f'[a{i}]'])
    order = ''.join(f'[v{i}][a{i}]' for i in range(len(parts)))
    filters.append(order + f'concat=n={len(parts)}:v=1:a=1[v][a]')
    with tempfile.TemporaryDirectory() as tmp:
        metadata = pathlib.Path(tmp) / 'chapters.txt'
        metadata.write_text('\n'.join(chapters()) + '\n', encoding='utf-8')
        subprocess.run([
            'ffmpeg', '-nostdin', '-v', 'error', '-n',
            *[arg for file in inputs for arg in ('-threads', '2', '-i', file)],
            '-f', 'ffmetadata', '-i', metadata, '-filter_complex', ';'.join(filters),
            '-map', '[v]', '-map', '[a]', '-map_metadata', str(len(inputs)), '-map_chapters', str(len(inputs)),
            '-c:v', 'libx264', '-threads', '3', '-preset', 'fast', '-crf', '17',
            '-maxrate', '3520k', '-bufsize', '7M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
            '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', output
        ], check=True)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit('Usage: python3 tools/ride-reel.py output.mp4')
    assemble(sys.argv[1])
