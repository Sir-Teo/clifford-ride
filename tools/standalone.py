"""Pack the static ride and its credits into one offline HTML file."""
import argparse
import base64
import html
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
MIME = {'.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
        '.bin': 'application/octet-stream', '.json': 'application/json'}
IMPORT = re.compile(r"""(\bfrom\s*['"])(\.{1,2}/[^'"]+\.js)(['"])""")


def data_url(mime, content):
    return f"data:{mime};base64," + base64.b64encode(content).decode('ascii')


def pack():
    assets = {}
    for directory in ('data', 'tex', 'models'):
        for src in sorted((ROOT/directory).iterdir()):
            if src.suffix in MIME:
                assets['./'+src.relative_to(ROOT).as_posix()] = data_url(MIME[src.suffix], src.read_bytes())
    modules = {}
    pending = ['app.js']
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

    page = (ROOT/'index.html').read_text(encoding='utf-8')
    # File tabs use system fonts and native module import maps. Keep external
    # attribution links, but perform no network reads during boot or rides.
    page = re.sub(r'<link rel="stylesheet"[^>]+>', '', page)
    page = page.replace("location.protocol === 'file:' ? 'file' : error?.rideStage", 'error?.rideStage')
    page = page.replace("import('./app.js')", "import('ride/app.js')")
    licenses = []
    for title, name in [('Microsoft Rocketbox', 'models/ROCKETBOX-LICENSE.txt'),
                        ('three.js', 'lib/three-LICENSE.txt')]:
        licenses.append('<details><summary>'+title+' · MIT</summary><pre style="white-space:pre-wrap">'+
                        html.escape((ROOT/name).read_text(encoding='utf-8'))+'</pre></details>')
    page = page.replace(' (models/ROCKETBOX-LICENSE.txt)', '')
    page = page.replace('<div class="row"><button id="resume">', ''.join(licenses)+
                        '<div class="row"><button id="resume">')
    bundle = ('<script type="importmap">'+json.dumps({'imports': modules})+'</script>\n'+
              '<script>globalThis.rideFiles='+json.dumps(assets).replace('<', r'\u003c')+'</script>\n')
    if page.count('<script type="module">') != 1 or "import('ride/app.js')" not in page:
        raise ValueError('Check the HTML entry point before packaging')
    return page.replace('<script type="module">', bundle+'<script type="module">')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    output = parser.parse_args().output
    if output.suffix.lower() != '.html' or output.resolve() == ROOT/'index.html':
        parser.error('Choose an HTML file other than the game source')
    output.write_text(pack(), encoding='utf-8')
    print(output, output.stat().st_size, 'bytes')
