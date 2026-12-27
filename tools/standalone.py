"""Pack the ride or D区 viewer and its credits into one offline HTML file."""
import argparse
import base64
import html
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
MIME = {'.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
        '.bin': 'application/octet-stream', '.mp3': 'audio/mpeg', '.json': 'application/json'}
IMPORT = re.compile(r"""(\bfrom\s*['"])(\.{1,2}/[^'"]+\.js)(['"])""")


def data_url(mime, content):
    return f"data:{mime};base64," + base64.b64encode(content).decode('ascii')


def pack(*, district_d=False):
    if district_d:
        template, entry = 'dqu.html', 'dqu-viewer.js'
        sources = [ROOT/'data/world.json']
        sources.extend(src for src in sorted((ROOT/'tex').glob('*.jpg'))
                       if not src.name.startswith(('sky_', 'compact-')))
    else:
        template, entry = 'index.html', 'app.js'
        sources = [src for directory in ('data', 'tex', 'models')
                   for src in sorted((ROOT/directory).iterdir()) if src.suffix in MIME]
    if not district_d:
        sources.extend(sorted((ROOT/'media').glob('ride-*.mp3')))
    assets = {'./'+src.relative_to(ROOT).as_posix(): data_url(MIME[src.suffix], src.read_bytes())
              for src in sources}
    modules = {}
    pending = [entry] if district_d else [entry, 'map-ride.js']
    while pending:
        name = pending.pop()
        if 'ride/'+name in modules:
            continue
        path = ROOT/name

        def resolve(m):
            module = (path.parent/m[2]).resolve().relative_to(ROOT).as_posix()
            pending.append(module)
            return m[1]+'ride/'+module+m[3]

        source = IMPORT.sub(resolve, path.read_text(encoding='utf-8'))
        if name == 'loading.js':
            for token, replacement in [('fetch(path,', 'fetch(globalThis.rideFiles[path],'),
                                       ('image.src = path;', 'image.src = globalThis.rideFiles[path];')]:
                if source.count(token) != 1:
                    raise ValueError('Check the asset loader before packaging')
                source = source.replace(token, replacement)
        modules['ride/'+name] = data_url('text/javascript', source.encode('utf-8'))

    page = (ROOT/template).read_text(encoding='utf-8')
    # File tabs use system fonts and native module import maps. Keep external
    # attribution links, but perform no network reads during boot or rides.
    page = re.sub(r'<link rel="stylesheet"[^>]+>', '', page)
    page = page.replace("location.protocol === 'file:' ? 'file' : error?.rideStage", 'error?.rideStage')
    page = page.replace(f"import('./{entry}')", f"import('ride/{entry}')")
    if not district_d:
        page = page.replace("import('./map-ride.js')", "import('ride/map-ride.js')")
    licenses = []
    credits = [('three.js', 'lib/three-LICENSE.txt')]
    if not district_d:
        credits.insert(0, ('Microsoft Rocketbox', 'models/ROCKETBOX-LICENSE.txt'))
    for title, name in credits:
        licenses.append('<details><summary>'+title+' · MIT</summary><pre style="white-space:pre-wrap">'+
                        html.escape((ROOT/name).read_text(encoding='utf-8'))+'</pre></details>')
    if district_d:
        if page.count('<!--LICENSE-->') != 1:
            raise ValueError('Check the D区 license placeholder before packaging')
        page = page.replace('<!--LICENSE-->', ''.join(licenses))
    else:
        page = page.replace(' (models/ROCKETBOX-LICENSE.txt)', '')
        page = page.replace('<div class="row"><button id="resume">', ''.join(licenses)+
                            '<div class="row"><button id="resume">')
    bundle = ('<script type="importmap">'+json.dumps({'imports': modules})+'</script>\n'+
              '<script>globalThis.rideFiles='+json.dumps(assets).replace('<', r'\u003c')+'</script>\n')
    if page.count('<script type="module">') != 1 or f"import('ride/{entry}')" not in page:
        raise ValueError('Check the HTML entry point before packaging')
    return page.replace('<script type="module">', bundle+'<script type="module">')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--district-d', action='store_true', help='package the D区 viewer')
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    output = args.output
    if output.suffix.lower() != '.html' or output.resolve() in (ROOT/'index.html', ROOT/'dqu.html'):
        parser.error('Choose an HTML file other than the game or viewer source')
    output.write_text(pack(district_d=args.district_d), encoding='utf-8')
    print(output, output.stat().st_size, 'bytes')
