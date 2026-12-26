"""Join the published rides in daylight order with MP4 chapter markers."""
import json
import pathlib
import subprocess
import sys
import tempfile

media = pathlib.Path(__file__).resolve().parents[1] / 'media'
# Frame offsets in the 24 fps highlights. Preserve the lead-in and both
# evening shots, and substitute the full approach for the short one.
garden_start, lake_start, original = 24 * 24, 896, 48 * 24
garden_frames, clip = 20 * 24, 12 * 24
inserts = [
    ('ninth-street.mp4', '绿怡花园九街 · LÜYI GARDEN   /   9TH STREET'),
    ('haojing.mp4', '湖畔豪庭 · HUPAN HAOTING   /   HAOJING WEST ROAD'),
    ('kornville.mp4', '康怡雅园 · KORNVILLE'),
    ('haiqing.mp4', '海晴居 · WATERMARK'),
    ('yueming.mp4', '月明轩 · YUEMING XUAN'),
    ('shanquan.mp4', '山泉居 · SPRING GARDEN'),
    ('hujing.mp4', '湖景居 · LAKE VIEW'),
    ('fulin.mp4', 'B区 · 福临十一街 · FULIN 11TH STREET'),
]
inputs = [media / 'clifford-ride.mp4', media / 'eighteenth-street.mp4', *(media / name for name, _ in inserts)]
first_insert = garden_start + garden_frames
shift = first_insert + len(inserts) * clip - lake_start


def chapters(rate=24):
    info = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_chapters', '-of', 'json', inputs[0]
    ]))
    marks = [(round(float(c['start_time']) * 24), c['tags']['title']) for c in info['chapters']]
    # Hold the original 18th Street arrival at 00:24 and finish at night.
    assert len(marks) == 7 and marks[4][0] == garden_start and marks[5][0] == lake_start
    middle = [(first_insert + i * clip, title) for i, (_, title) in enumerate(inserts)]
    marks = marks[:5] + middle + [(frame + shift, title) for frame, title in marks[5:]]
    ends = [frame for frame, _ in marks[1:]] + [original + shift]
    yield ';FFMETADATA1'
    yield 'title=Clifford Ride · 祈福新邨'
    yield 'comment=3D reconstruction. Map © OpenStreetMap contributors, ODbL.'
    for (start, title), end in zip(marks, ends):
        yield f'[CHAPTER]\nTIMEBASE=1/{rate}\nSTART={start}\nEND={end}\ntitle={title}'


def assemble(output):
    # At 24 fps and 48 kHz each frame spans exactly 2000 stereo samples.
    parts = [(0, 0, garden_start), (1, 0, garden_frames)]
    parts.extend((i, 0, clip) for i in range(2, len(inputs)))
    parts.append((0, lake_start, original))
    filters = []
    for i, (source, a, b) in enumerate(parts):
        video = f'[{source}:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS'
        audio = f'[{source}:a]atrim=start_sample={a*2000}:end_sample={b*2000},asetpts=PTS-STARTPTS'
        if i == 0:
            video += f',fade=out:s={b-7}:n=7'
            audio += f',afade=out:ss={b*2000-14400}:ns=14400'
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
            # The concat filter uses microsecond timestamps. Give the
            # muxer an exact frame duration so it includes the final fade.
            '-r:v', '24', '-fps_mode:v', 'cfr', '-video_track_timescale', '24000',
            '-c:v', 'libx264', '-threads', '3', '-preset', 'fast', '-crf', '17',
            '-maxrate', '3520k', '-bufsize', '7M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
            '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', output
        ], check=True)


def slow_copy(output):
    """Retain the published frames and play them back at 18 fps, with matching sound."""
    source = media / 'estate-tour.mp4'
    video = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_streams',
        '-of', 'json', source,
    ]))['streams'][0]
    frames = original + shift
    if (video['codec_name'], video['r_frame_rate'], int(video['nb_frames'])) != ('h264', '24/1', frames):
        raise ValueError('Rebuild media/estate-tour.mp4 before making a slow copy')
    with tempfile.TemporaryDirectory() as tmp:
        metadata = pathlib.Path(tmp) / 'chapters.txt'
        metadata.write_text('\n'.join(chapters(rate=18)) + '\n', encoding='utf-8')
        subprocess.run([
            'ffmpeg', '-nostdin', '-v', 'error', '-n',
            '-itsscale', str(4/3), '-i', source, '-i', source, '-f', 'ffmetadata', '-i', metadata,
            '-map', '0:v:0', '-map', '1:a:0', '-map_metadata', '2', '-map_chapters', '2',
            # -itsscale moves packet starts only. Extend the duration of
            # the last packet to a full 18 fps frame as well.
            '-c:v', 'copy', '-video_track_timescale', '18000',
            '-bsf:v', 'h264_metadata=tick_rate=36/1,setts=pts=PTS:dts=DTS:duration=round(1/(TB*18))',
            '-af', f'atempo=0.75,apad,atrim=end_sample={frames * 48000 // 18}',
            '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', output,
        ], check=True)


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == '--slow':
        slow_copy(sys.argv[2])
    elif len(sys.argv) == 2 and not sys.argv[1].startswith('-'):
        assemble(sys.argv[1])
    else:
        raise SystemExit('Usage: python3 tools/ride-reel.py [--slow] output.mp4')
