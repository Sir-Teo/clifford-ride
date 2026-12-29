"""Render a north-up Clifford Ride ground plan on an XYZ grid using Node and Pillow.

python tools/layout_overview.py overview.png
python tools/layout_overview.py detail.png --tiles 17 106795 56938 3 4
python tools/layout_overview.py media/kangyi-before.png --tiles 19 427167 227769 9 11 --indexed --without-kangyi
python tools/layout_overview.py media/kangyi-after.png --tiles 19 427167 227769 9 11 --indexed
python tools/layout_overview.py media/haiqing-before.png --tiles 19 427169 227766 7 5 --indexed --without-haiqing
python tools/layout_overview.py media/haiqing-after.png --tiles 19 427169 227766 7 5 --indexed
python tools/layout_overview.py media/estates-before.png --tiles 19 427170 227762 6 5 --indexed --without-estates
python tools/layout_overview.py media/estates-after.png --tiles 19 427170 227762 6 5 --indexed
python tools/layout_overview.py media/yuxiu-before.png --tiles 19 427165 227765 6 5 --indexed --without-yuxiu
python tools/layout_overview.py media/yuxiu-after.png --tiles 19 427165 227765 6 5 --indexed
python tools/layout_overview.py media/mingdu-before.png --tiles 19 427170 227759 6 5 --indexed --without-mingdu
python tools/layout_overview.py media/mingdu-after.png --tiles 19 427170 227759 6 5 --indexed
python tools/layout_overview.py media/huoli-before.png --tiles 19 427180 227752 6 5 --indexed --without-huoli
python tools/layout_overview.py media/huoli-after.png --tiles 19 427180 227752 6 5 --indexed
python tools/layout_overview.py media/yuxian-before.png --tiles 19 427195 227766 6 5 --indexed --without-yuxian
python tools/layout_overview.py media/yuxian-after.png --tiles 19 427195 227766 6 5 --indexed
python tools/layout_overview.py media/breeze-before.png --tiles 19 427165 227768 5 7 --indexed --without-breeze
python tools/layout_overview.py media/breeze-after.png --tiles 19 427165 227768 5 7 --indexed
python tools/layout_overview.py media/yihu-before.png --tiles 19 427183 227774 12 6 --indexed --without-shore
python tools/layout_overview.py media/yihu-after.png --tiles 19 427183 227774 12 6 --indexed
python tools/layout_overview.py media/tianhu-before.png --tiles 19 427199 227767 6 6 --indexed --without-shore
python tools/layout_overview.py media/tianhu-after.png --tiles 19 427199 227767 6 6 --indexed
python tools/layout_overview.py media/equ-before.png --tiles 19 427184 227766 7 5 --indexed --without-equ
python tools/layout_overview.py media/equ-after.png --tiles 19 427184 227766 7 5 --indexed
python tools/layout_overview.py media/aqu-before.png --tiles 19 427191 227756 8 9 --indexed --without-aqu
python tools/layout_overview.py media/aqu-after.png --tiles 19 427191 227756 8 9 --indexed
python tools/layout_overview.py media/bqu-before.png --tiles 19 427190 227759 5 8 --indexed --without-bqu
python tools/layout_overview.py media/bqu-after.png --tiles 19 427190 227759 5 8 --indexed
python tools/layout_overview.py media/cqu-before.png --tiles 19 427188 227756 4 14 --indexed --without-cqu
python tools/layout_overview.py media/cqu-after.png --tiles 19 427188 227756 4 14 --indexed
python tools/layout_overview.py media/hujing-before.png --tiles 19 427179 227766 7 13 --indexed --without-hujing
python tools/layout_overview.py media/hujing-after.png --tiles 19 427179 227766 7 13 --indexed
python tools/layout_overview.py media/shanquan-before.png --tiles 19 427162 227764 6 8 --indexed --without-shanquan
python tools/layout_overview.py media/shanquan-after.png --tiles 19 427162 227764 6 8 --indexed
python tools/layout_overview.py media/yueming-before.png --tiles 19 427167 227771 9 7 --indexed --without-yueming
python tools/layout_overview.py media/yueming-after.png --tiles 19 427167 227771 9 7 --indexed
python tools/layout_overview.py media/hospital-before.png --tiles 19 427176 227753 6 5 --indexed --without-hospital
python tools/layout_overview.py media/hospital-after.png --tiles 19 427176 227753 6 5 --indexed
python tools/layout_overview.py media/wonderland-before.png --tiles 20 854369 455508 10 8 --indexed --wonderland before
python tools/layout_overview.py media/wonderland-after.png --tiles 20 854369 455508 10 8 --indexed --wonderland after
python tools/layout_overview.py media/terminal-before.png --tiles 20 854385 455502 6 5 --indexed --terminal before
python tools/layout_overview.py media/terminal-after.png --tiles 20 854385 455502 6 5 --indexed --terminal after
python tools/layout_overview.py media/club-before.png --tiles 20 854382 455504 7 7 --indexed --without-club
python tools/layout_overview.py media/club-after.png --tiles 20 854382 455504 7 7 --indexed
python tools/layout_overview.py media/mingwang-before.png --tiles 20 854382 455506 8 8 --indexed --without-mingwang
python tools/layout_overview.py media/mingwang-after.png --tiles 20 854382 455506 8 8 --indexed
python tools/layout_overview.py media/busyard-before.png --tiles 20 854371 455501 9 5 --indexed --without-busyard
python tools/layout_overview.py media/busyard-after.png --tiles 20 854371 455501 9 5 --indexed
python tools/layout_overview.py media/office-before.png --tiles 20 854382 455501 5 5 --indexed --without-office
python tools/layout_overview.py media/office-after.png --tiles 20 854382 455501 5 5 --indexed
python tools/layout_overview.py media/academy-before.png --tiles 19 427185 227756 4 11 --indexed --without-academy
python tools/layout_overview.py media/academy-after.png --tiles 19 427185 227756 4 11 --indexed
python tools/layout_overview.py media/xueyuan-after.png --tiles 17 106795 56938 3 4 --scale 2 --indexed
python tools/layout_overview.py media/estate-after.png --scale 2 --indexed

The five numbers are zoom, west column, north row, width and height in tiles.
Only local game data is read. Pixel (0,0) is the north-west tile corner.
Building outlines exclude eaves. Tree crowns are symbolic and omit decorative
plants and some runtime exclusions. Orange lines show the estate and zones.
"""
import argparse
import json
import math
from pathlib import Path
import subprocess

from PIL import Image, ImageDraw, PngImagePlugin


def draw_terminal(draw, plan, point, ppm):
    """Roof plan with the three recessed boarding positions shown in cutaway."""
    revised = plan['revised']
    p = plan['p']

    def polygon(ring, colour, edge=None, width=.16):
        draw.polygon([point(*q) for q in ring], colour, edge, max(1, round(width*ppm)))

    def stroke(a, b, ink, width):
        draw.line([point(*a), point(*b)], ink, max(1, round(width*ppm)))

    def frame(a, b):
        length = math.dist(a, b)
        c, s = ((n-m)/length for m, n in zip(a, b))
        return lambda u, v: (a[0]+u*c-v*s, a[1]+u*s+v*c)

    def slab(F, a, b, v, V, *ink):
        polygon([F(a, v), F(b, v), F(b, V), F(a, V)], *ink)

    def circle(x, z, radius, ink):
        cx, cy = point(x, z)
        r = radius*ppm
        draw.ellipse((cx-r, cy-r, cx+r, cy+r), ink)

    north, south = frame(p[4], p[5]), frame(p[2], p[3])
    roof = frame(p[5], p[4])
    # Line 22 exit B. Both snapshots have the same portal and alignment.
    if plan['metro']:
        start, end = plan['metro']
        B = frame(start, end)
        length = math.dist(start, end)
        slab(B, -2.72, 0, -3.95, 3.95, '#e0dacd', '#787975')
        for i in range(1, 5):
            stroke(B(-.54*i, -3.9), B(-.54*i, 3.9), '#9b9b91', .1)
        slab(B, -1.4, length+.7, -4.2, 4.2, '#266ba2', '#243353', .29)
        for i in range(1, 10):
            x = -1.4 + (length+2.1)*i/10
            stroke(B(x, -4), B(x, 4), '#639dbe', .15)
        slab(B, -1.48, -.78, -4.2, 4.2, '#ba404a')

    # Project the actual roof fields. In the earlier model an extra seam
    # split each of the six double bays east of the north plant row.
    polygon(p, '#e8e3d6', '#454e4f', .35)
    for (a, b, c, d), ink in plan['panels']:
        polygon([a, b, c, d], ink, '#a6a9a3', .084)
        if not revised and math.dist(a, b) > 11:
            stroke(tuple((x+y)*.5 for x, y in zip(a, b)),
                   tuple((x+y)*.5 for x, y in zip(d, c)), '#e8e3d6', .48)
    for x, z, w, d, angle in plan['caps']:
        F = frame((x, z), (x+math.cos(angle), z-math.sin(angle)))
        slab(F, -w/2, w/2, -d/2, d/2, '#deded5', '#515958', .26)
        stroke(F(-w/2, d/2-.29), F(w/2, d/2-.29), '#adb0aa', .43)
    if not revised:
        for u, v, w, d in [(127.86, 21, 10.7, 14.2), (47.5, 14.5, 3.65, 4.2),
                           (16.9, 31.8, 6.07, 3.14), (77.8, 43.7, 5.18, 4.13),
                           (111.2, 6.22, 3.3, 8.84)]:
            slab(roof, u-w/2, u+w/2, v-d/2, v+d/2, '#deded5', '#515958')
        # Old roof globe. Each coloured gore alternated with ivory.
        cx, cy = point(806, -900)
        r = ppm*8
        bounds = cx-r, cy-r, cx+r, cy+r
        draw.ellipse(bounds, '#f6f2e9')
        for i, hue in enumerate(['#c44939', '#eda03d', '#efd466', '#358351', '#2689ae', '#785180']):
            draw.pieslice(bounds, i*60, i*60+30, hue)
        draw.ellipse(bounds, outline='#45585d', width=round(ppm*.28))
    for x, z in plan['fans']:
        for r, colour in [(2.04, '#e9e3d4'), (1.77, '#424f52'), (.46, '#aab1ad')]:
            circle(x, z, r, colour)

    if revised:
        # A cut through the boarding floor keeps the buses at their true
        # offsets behind the wall. White lines mark the limits of each bay.
        for i, u, count in [(0, 9.6, 1), (2, 53.5, 3)]:
            F = frame(p[i], p[i+1])
            for j in range(count):
                m = u+15*j
                slab(F, m-7.5, m+7.5, -5.2, 0, '#525e65', '#eee8d8', .22)
        for x, z, h, kind in plan['buses']:
            F = frame((x, z), (x+math.sin(h), z+math.cos(h)))
            tint = '#167cca' if kind else '#c73f3c'
            slab(F, -6, 6, -1.26, 1.26, tint, '#fffaf0', .19)
            slab(F, 4.95, 5.56, -.94, .94, '#294557')
            slab(F, -2.1, .65, -.77, .77, '#d5dedd')
        for stroke_plan, yellow in plan['paint']:
            polygon(stroke_plan, '#be8e36' if yellow else '#8e968b')
        stroke(south(1.4, 9.68), south(90.53, 9.68), '#82938b', .78)
        stroke(south(1.4, 9.68), south(90.53, 9.68), '#ffffff', .44)
        # Fins at the west edge of the Mingwang landing.
        for x, z, w, d, angle, ink in plan['screen']:
            F = frame((x, z), (x+math.cos(angle), z-math.sin(angle)))
            w = max(w, .29)
            slab(F, -w/2, w/2, -d/2, d/2, ink)

        # Glazed entrance canopies and frames, facing the bus road and B.
        for F, u, w, d, n in [(south, 35.5, 18.72, 5.08, 8),
                              (north, math.dist(p[4], p[5])/2, 20.52, 4.38, 10)]:
            slab(F, u-w/2, u+w/2, 0, d, '#9fc7d1', '#325963', .26)
            for j in range(1, n):
                x = u-w/2+w*j/n
                stroke(F(x, 0), F(x, d), '#527681', .13)
            for j in range(1, 4):
                stroke(F(u-w/2, d*j/4), F(u+w/2, d*j/4), '#527681', .13)

    for span in plan['spans']:
        a, dx, dz, length, width = (span[k] for k in ['a', 'dx', 'dz', 'length', 'width'])
        F = frame(a, (a[0]+dx, a[1]+dz))
        edge = '#315861' if revised else '#6d706e'
        fill = '#afdae0' if revised else '#e8e3d8'
        slab(F, 0, length, -width/2, width/2, fill, edge, .36)
        n = round(length/(1.31 if revised else 2.45))
        for j in range(1, n):
            u = length*j/n
            stroke(F(u, -width/2), F(u, width/2), '#699da7' if revised else '#bdbbb2', .14)
        if revised:
            for sign in [-1, 1]:
                stroke(F(0, sign*width*.38), F(length, sign*width*.38), '#effafd', .23)


def draw_wonderland(draw, plan, point, ppm):
    """School-side cutaway above the two stair flights and the glass lift."""
    def ring(p, fill, stroke=None, weight=.16):
        draw.polygon([point(*q) for q in p], fill, stroke, max(1, round(ppm*weight)))

    def outline(p, width, ink):
        draw.line([point(*q) for q in p], ink, max(1, round(width*ppm)), joint='curve')

    def slab(x, z, w, d, ink, edge=None, a=0):
        c, s = math.cos(a)*w/2, math.sin(a)*w/2
        v, u = math.sin(a)*d/2, math.cos(a)*d/2
        ring([(x+i*c+j*v, z-i*s+j*u) for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]], ink, edge)

    def disc(x, z, r, ink, edge=None, weight=.28):
        draw.ellipse([point(x-r, z-r), point(x+r, z+r)], ink, edge, max(1, round(weight*ppm)))

    # The rooflights, gardens, mechanical plant and towers stay fixed.
    ring(plan['p'], '#c0baac', '#524e49', .35)
    for p in plan['towers']:
        for width, ink in [(7, '#8c8278'), (6.25, '#e4dac8'), (4.9, '#cebead')]:
            outline(p+[p[0]], width, ink)
    for panel in plan['deck']:
        x, z, w, d = (panel[k] for k in ('x', 'z', 'w', 'd'))
        slab(x, z, w+2.5, d+2.5, '#e4dac8')
        if panel['kind'] == 'rooflight':
            slab(x, z, w, d, '#8db7c2', '#365963')
            n = math.ceil(w/2.5)
            for i in range(1, n):
                slab(x-w/2+w*i/n, z, .13, d, '#4c7480')
            for j in [-2, -1, 1, 2]:
                slab(x, z+d*j/6, w, .11, '#6794a0')
            slab(x, z, w, .45, '#f9f5e9')
        elif panel['kind'] == 'plant':
            slab(x, z, w, d, '#c5c1b1', '#827b71')
            for i in range(-2, 3):
                cx = x+i*3.65
                slab(cx, z, 2.9, 3.9, '#e9e7d9')
                for cz in [z-.92, z+.92]:
                    disc(cx, cz, .81, '#444e51')
                    disc(cx, cz, .22, '#d4d3cd')
        else:
            slab(x, z, w-.25, d-.28, '#69904b', '#4b6a35')
    for p in plan['towers']:
        ring(p, '#475767', '#293a41', .3)
    for x, z, w, d, tint, angle, _ in plan['caps']:
        slab(x, z, w, d, tint, '#736459', angle)
    for p, tint in plan['shades']:
        ring(p, tint)

    # Westbound trace. Leave a break under the footbridge.
    if route := plan['route']:
        outline(route, 2.28, '#fffff5')
        outline(route, 1.52, '#08705e')
        disc(*route[0], 2.25, '#08705e', '#fffff5', .55)
        disc(*route[0], .81, '#fffff5')
        disc(*route[-1], 2.25, '#b6482b', '#fffff5', .55)
        for a, b in zip(route, route[1:]):
            size = math.dist(a, b)
            dx, dz = ((v-u)/size for u, v in zip(a, b))
            count = round(size/54)
            for n in range(count):
                t = (n+.5)*size/count
                x, z = a[0]+dx*t, a[1]+dz*t
                arrow = [(x-dx-1.6*dz, z-dz+1.6*dx), (x+dx, z+dz), (x-dx+1.6*dz, z-dz-1.6*dx)]
                outline(arrow, 1.5, '#08705e')
                outline(arrow, .61, '#fff9ed')

    x, north = plan['start']
    _, south = plan['end']
    length, mid = south-north, (south+north)/2
    if plan['revised']:
        slab(x, mid, 4.92, length, '#4b4a41')
        slab(x, mid, 4.28, length, '#fbf4dc')
        slab(x, mid, 1.79, length, '#f4dbaf', '#937e5e')
        slab(x+.06, south+1.14, 4.72, 2.28, '#faf5e9', '#605449')
        for cx, cz, w, d, lift in plan['steps']:
            slab(cx, cz, w, d, '#4b9693' if lift else '#f5ecd1', '#645647')
    else:
        slab(x-8.5, south-1.6, 13, 2.56, '#f5ecd1', '#645647')
        for j in range(30):
            slab(x-2.17-j/3-1.5*(j//10), south-1.6, .09, 2.56, '#645647')
        slab(x, mid, 4.34, length, '#80908e', '#535e59')
    for j in range(1, 6):
        slab(x, north+length*j/6, 4.34, .15, '#988970' if plan['revised'] else '#c9cfbe')


def render(data, tiles, scale=1, zones=True, trees=True):
    zoom, west, north, cols, rows = tiles
    lat, lon = data['origin']
    dx = 111320 * math.cos(math.radians(lat))
    dz = 110750
    # Supersample narrow streets. The final image stays on the requested grid.
    unit = 256 * scale * 2
    world = unit * 2**zoom
    width, height = cols * unit, rows * unit

    def point(x, z):
        phi = math.radians(lat-z/dz)
        return ((lon+x/dx+180)*world/360 - west*unit,
                (1-math.asinh(math.tan(phi))/math.pi)*world/2 - north*unit)

    def local(col, row):
        phi = math.atan(math.sinh(math.pi*(1-2*row/2**zoom)))
        return ((col*360/2**zoom-180-lon)*dx, (lat-math.degrees(phi))*dz)

    nw, se = local(west, north), local(west+cols, north+rows)
    print('Game metres (x,z), NW to SE:', tuple(round(v, 2) for v in nw+se))
    print('Pixel of (0,0):', tuple(round(v/2, 2) for v in point(0, 0)))
    ppm = world / (360*dx)
    image = Image.new('RGB', (width, height), '#ebeee9')
    draw = ImageDraw.Draw(image)

    def path(points):
        return [point(x, z) for x, z in points]

    def rect(a, b, c, d):
        return [point(a, b), point(c, d)]

    x0, x1, z0, z1 = data['box']
    draw.rectangle(rect(x0, z0, x1, z1), '#d8d8c5')
    for polygon in data['estate']:
        draw.polygon(path(polygon), '#cad6b2')
    fills = ['#9baa82', '#b2c393', '#73a884', '#b58171', '#6baebe', '#cfcbc1', '#d6c9aa']
    for k, ring in data['areas']:
        draw.polygon(path(ring), fills[k])
    for ring, holes in data['water']:
        draw.polygon(path(ring), '#5c9db1')
        for hole in holes:
            draw.polygon(path(hole), '#aec995')
    if works := data.get('eastWorks'):
        draw.polygon(path(works['worksRing']), '#d6bc97')
        for ring in works['groves']:
            draw.polygon(path(ring), '#89a275')
        for track in works['tracks']:
            draw.line(path(track), '#e8d5b1', width=max(1, round(5*ppm)))
        draw.polygon(path(works['shedRing']), '#8198ad')
    if precinct := data.get('mingwang'):
        # Ground paving, then the podium roofs and the two open courts.
        # Tower footprints come later, above the low wings.
        for ring in precinct['forecourt']:
            draw.polygon(path(ring), '#d3cdbf')
        # Raised pedestrian floor and two flights from mingwang-terrace.js.
        draw.polygon(path([[634, -712], [758, -712], [758, -701], [795, -701],
                           [795, -680], [758, -680], [758, -638], [634, -638]]), '#e1d9c9')
        for x, z, w, depth, count in [(729, -638, 19.1, 4.3, 12), (732.5, -712, 20, -2.13, 9)]:
            draw.rectangle(rect(x-w/2, min(z, z+depth), x+w/2, max(z, z+depth)), '#d8cdbc')
            for j in range(count):
                v = z+depth*j/count
                draw.line(path([[x-w/2, v], [x+w/2, v]]), '#938474')
        for ring in precinct['shopRings']:
            draw.polygon(path(ring), '#bf8062', '#814d39', max(1, round(.36*ppm)))
        for ring in precinct['courtRings']:
            draw.polygon(path(ring), '#cbbaa1', '#736652', max(1, round(.54*ppm)))
        # The central landing, four diagonal stair flights and paired
        # escalators are drawn to the dimensions in mingwang-court.js.
        for ring in precinct['channels']:
            draw.polygon(path(ring), '#477e8f', '#f4ead2', max(1, round(.3*ppm)))
        draw.polygon(path(precinct['landing']), '#ebdec3', '#968873')
        for side in (-1, 1):
            for x, z, run in [(658.5, -675+side*5.61, -3.21*side),
                             (672.11, -675+side*2.4, 3.21*side)]:
                draw.line(path([[x, z], [x+3.21, z+run]]), '#f4ecda', max(1, round(3.1*ppm)))
                for j in range(1, 15):
                    a, b = x+3.21*j/15, z+run*j/15
                    draw.line(path([[a-1.1, b+1.1*run/3.21], [a+1.1, b-1.1*run/3.21]]), '#817563')
            z = -668.595+side*.8125
            draw.rectangle(rect(695.1, z-.74, 716.45, z+.74), '#778584', '#474e4c')
            for i in range(1, 30):
                x = 699.2+11.52*i/30
                draw.line(path([[x, z-.58], [x, z+.58]]), '#ece1c6')
        for x, z, span in [(684, -680.85, 6), (697, -680.85, 9), (708, -680.85, 6),
                           (686, -669.25, 7), (670.4, -682.95, 4.7), (670.4, -667.05, 4.7)]:
            draw.rectangle(rect(x-span/2, z-.65, x+span/2, z+.65), '#6d8951')
        for a, b in [([731.6, -689.05], [730.11, -684.86]), ([729.78, -683.96], [728.48, -680.25])]:
            draw.line(path([a, b]), '#6d8951', max(1, round(.8*ppm)))
        # The paired escalators beside the two diagonal links.
        for a, b, c, d in precinct['escalators']:
            draw.polygon(path([a, b, c, d]), '#778584', '#474e4c')
            for j in range(36):
                t = (2+12.4*j/35)/16.2
                tread = [[u+t*(v-u) for u, v in zip(p, q)] for p, q in [(a, d), (b, c)]]
                draw.line(path(tread), '#ece1c6')
            draw.line(path([[(x+X)/2, (z+Z)/2] for (x, z), (X, Z) in [(a, b), (c, d)]]),
                      '#474e4c', max(1, round(.24*ppm)))
    # The nine existing flower sculptures and paving appear on both sides
    # of the comparison. Their scalloped crowns scale with their heights.
    yard = data.get('busyard')
    if yard:
        draw.polygon(path(yard['yardApron']), '#c6c1b1', '#a6a594')
    draw.rectangle(rect(396, -1001, 515, -919), '#d3c5b4')
    for x, z, h in data['flowers']:
        draw.ellipse(rect(x-5, z-5, x+5, z+5), '#efe2cc', '#998676')
        petals = []
        for j in range(64):
            a = math.pi*j/32
            r = h*(.316+.034*math.cos(8*a))
            petals.append([x+r*math.cos(a), z+r*math.sin(a)])
        draw.polygon(path(petals), '#86ad8f', '#417565', max(1, round(.18*ppm)))
        r = h*.136
        draw.ellipse(rect(x-r, z-r, x+r, z+r), '#42685e', '#e6d9ba', max(1, round(.3*ppm)))
    office = data.get('office')
    if office:
        draw.polygon(path([[619, -993], [678, -993], [693, -991.6], [722, -986.8],
                           [722, -915], [710, -913], [619, -913]]), '#d5cdbf')
        for bed in office['beds']:
            draw.polygon(path(bed), '#81a05f', '#7c8868')
        draw.ellipse(rect(694, -973, 702, -965), '#488da2', '#445f62', max(1, round(.3*ppm)))
        draw.polygon(path([[697, -971], [699, -970], [699, -968], [698, -967], [697, -968]]), '#eab959')
    academy = data.get('academy')
    if academy:
        for deck in academy['decks']:
            draw.polygon(path(deck), '#d8c9ac')
        for bed in academy['beds']:
            draw.polygon(path(bed), '#7c9959')
        for court in academy['courts']:
            draw.polygon(path(court), '#678d73', 'ivory')
    for pool in data['pools']:
        draw.rectangle(rect(*pool), '#489cb9')
        if academy and pool[:2] == [345.8, -261]:
            a, b, c, d = pool
            draw.rectangle(rect(*pool), '#4c9fb9', '#f8f3dc', max(1, round(.36*ppm)))
            for i in range(1, 10):
                x = a+(c-a)*i/10
                draw.line(path([[x, b], [x, d]]), '#acd7d9', max(1, round(.1*ppm)))

    for polygon in data.get('privatePools', []):
        draw.polygon(path(polygon), '#489cb9')
    # Two 2.28 m stone promenades follow the waterline in lake-courts.js.
    for pool in data.get('lakePools', []):
        draw.line(path(pool+[pool[0]]), '#e9dfc8', max(1, round(4.56*ppm)), joint='curve')
        draw.polygon(path(pool), '#489cb9', '#699d9d')
    for name in ('hospital', 'vehicleYard', 'lakeStreet', 'xiaofeng', 'lakeside', 'eastCourt', 'crescent'):
        site = data.get(name)
        if not site:
            continue
        for i, deck in enumerate(site['decks']):
            colour = '#85beda' if name == 'lakeside' and i != 1 else '#d4c3a7'
            draw.polygon(path(deck), colour)
        for plot in site['beds']:
            draw.polygon(path(plot), '#7e9e55')
        for pool in site['pools']:
            draw.polygon(path(pool), '#48a6bb', '#f3eedb', max(1, round(.5*ppm)))
        for court in site['courts']:
            if name == 'vehicleYard':
                draw.polygon(path(court), '#a9a8a2')
                continue
            if name == 'xiaofeng':
                draw.polygon(path(court), '#dbc5ac', '#95755a')
                for r in (3, 5.2, 8.7):
                    draw.ellipse(rect(-628-r, 920-r, -628+r, 920+r), outline='#a28975')
                continue
            draw.polygon(path(court), '#629555' if name == 'eastCourt' else '#a86150', '#f6eee0')
            (a, b), (x, z) = court[0], court[2]
            draw.line([point((a+x)/2, b), point((a+x)/2, z)], '#eee9d1')
            draw.ellipse(rect((a+x)/2-1.9, (b+z)/2-1.9, (a+x)/2+1.9, (b+z)/2+1.9), outline='#eee9d1')
    if data.get('west'):
        for deck in data['west']['decks']:
            draw.polygon(path(deck), '#c4bfb1')
        for ring in data['west']['circles']:
            draw.polygon(path(ring), '#496666', '#aaa79b', max(1, round(.65*ppm)))
    for campus in (data.get('estates'), data.get('cultureClub')):
        if not campus:
            continue
        for deck in campus['decks']:
            draw.polygon(path(deck), '#d8c8ae')
        school_site = campus is data.get('estates')
        if school_site:
            # Decorative courts and the four garden arcs around the entrance.
            for court, colour in zip(campus['courts'], ('#6c8886', '#b4775c', '#c4b4a1', '#bbac99')):
                draw.polygon(path(court), colour)
            draw.rectangle(rect(-646.5, 2, -599, 67.1), '#9d4f43')
            draw.rectangle(rect(-646, 2, -619.25, 19.26), '#5b836b')
            hoops = campus['hoops']
        else:
            for apron, colour in zip(campus['decks'][-3:], ('#44805e', '#b45642', '#b45642')):
                draw.polygon(path(apron), colour)
            hoops = campus['courts']
        for bed in campus['beds']:
            draw.polygon(path(bed), '#7c9f5c', '#779259')
        line = max(1, round(.14*ppm))
        for court in campus['tennis']:
            (a, b), _, (c, d), _ = court
            x, z = (a+c)/2, (b+d)/2
            w, h = ((c-a)/2-1.2, (d-b)/2-4) if school_site else (4.115, 6.4)
            draw.rectangle(rect(a, b, c, d), '#3b795e' if school_site else '#3767a0', 'ivory', line)
            draw.rectangle(rect(x-w, b, x+w, d), outline='ivory', width=line)
            draw.rectangle(rect(x-w, z-h, x+w, z+h), outline='ivory', width=line)
            draw.line(path([[x, z-h], [x, z+h]]), 'ivory', line)
            draw.line(path([[a-.7, z], [c+.7, z]]), 'ivory', line)
        for court in hoops:
            (a, b), _, (c, d), _ = court
            x, z = (a+c)/2, (b+d)/2
            w, h = (c-a)/2, (d-b)/2
            draw.rectangle(rect(a, b, c, d), '#477e64' if school_site else '#44805e', 'ivory', line)
            if h > w:
                draw.line(path([[a, z], [c, z]]), 'ivory', line)
                for start in (b, d-.414*h):
                    draw.rectangle(rect(x-.327*w, start, x+.327*w, start+.414*h), '#bc6958', 'ivory', line)
            else:
                draw.line(path([[x, b], [x, d]]), 'ivory', line)
                for start in (a, c-.414*w):
                    draw.rectangle(rect(start, z-.327*h, start+.414*w, z+.327*h), '#bc6958', 'ivory', line)
            draw.ellipse(rect(x-1.8, z-1.8, x+1.8, z+1.8), '#bc6958', 'ivory', line)
    for campus in (data.get('hilltop'), data.get('yuxiu'), data.get('mingjia')):
        if campus:
            for deck in campus['decks']:
                draw.polygon(path(deck), '#d8c8ae', '#b3a590')
            for bed in campus['beds']:
                draw.polygon(path(bed), '#7c9f5c', '#779259')
            for court in campus.get('courts', []):
                draw.polygon(path(court), '#5b9ece', '#c2614d')
    if landmark := data.get('mingdu'):
        gate = landmark['gate']
        for ring in gate['decks']:
            draw.polygon(path(ring), '#c69881')
        for a, b, half in gate['tracks']:
            draw.line(path([a, b]), '#dfc292', max(1, round(2*half*ppm)))
        for a, b, half in landmark['paths']:
            draw.line(path([a, b]), '#e9debe', max(1, round(2*half*ppm)))
        apron, court, stairs, *bays = landmark['courts']
        draw.polygon(path(apron), '#c69881')
        draw.polygon(path(stairs), '#e1d4bd', '#a39782')
        draw.polygon(path(court), '#8cb9cd', '#877f78')
        for star in landmark['stars']:
            draw.polygon(path(star), '#fff5da')
        draw.polygon(path(landmark['moon']), '#f9d396')
        for ring in bays:
            draw.polygon(path(ring), '#b5b1a4', '#ede9dd')
        for ring in landmark['beds']:
            draw.polygon(path(ring), '#849c60', '#d4bd97')
        for ring in gate['shops']:
            draw.polygon(path(ring), '#998b80', '#554741')
        for ring in gate['fountains']:
            draw.polygon(path(ring), '#459ebe', '#344749')
        for ring in gate['canopies']:
            draw.polygon(path(ring), '#efd496', '#795637')
    if station := data.get('fireStation'):
        for deck in station['decks']:
            draw.polygon(path(deck), '#cbc6b9')
        for court in station['courts']:
            draw.polygon(path(court), '#688477', '#eee4d3')
    if hill := data.get('banshan'):
        for (a, b, half), colour in zip(hill['paths'], hill['colours']):
            draw.line(path([a, b]), colour,
                      max(1, round(2*half*ppm)))
        for deck in hill['decks']:
            draw.polygon(path(deck), '#d4b99e', '#99785c')
        for bed in hill['beds']:
            draw.polygon(path(bed), '#7f9f59', '#77694e')
    if eastern := data.get('huoli2'):
        for i, deck in enumerate(eastern['decks']):
            draw.polygon(path(deck), '#ba8169' if i == 0 else '#c7b4a0')
        for deck, colour in eastern['panels']:
            draw.polygon(path(deck), colour)
        for booth in eastern['booths']:
            draw.polygon(path(booth), '#c6beb0', '#847f73')
        for roof in eastern['canopies']:
            draw.polygon(path(roof), '#adb7bb', '#4b5456')
    if garden := data.get('huoli'):
        gate = garden['gate']
        for deck in garden['decks']:
            draw.polygon(path(deck), '#e3d4b6')
        for pool in garden['pools']:
            draw.polygon(path(pool), '#459ebe', '#57959f')
        for island in garden['islands']:
            draw.polygon(path(island), '#88a059', '#b69572')
        for deck in gate['decks']:
            draw.polygon(path(deck), '#ccc0ae', '#a79882')
        for a, b, half in gate['tracks']:
            draw.line(path([a, b]), '#cbbdab', max(1, round(2*half*ppm)))
        # The bridge flares at two turns. Trace the mitred sides of the
        # actual deck so that the palms land beside its edge.
        for a, b, c, d in garden['spans']:
            draw.polygon(path([a, b, c, d]), '#e1c39e')
            for edge in [[a, d], [b, c]]:
                draw.line(path(edge), '#836d5e', max(1, round(.21*ppm)))
        draw.polygon(path(gate['island']), '#78924f', '#887563')
        for roof in gate['canopies']:
            draw.polygon(path(roof), '#f9f4e7', '#423e3c')
    if breeze := data.get('breeze'):
        for outline in breeze['decks']:
            draw.polygon(path(outline), '#e4d9bf')
        for i, pool in enumerate(breeze['pools']):
            draw.polygon(path(pool), '#77bdc7' if i == 3 else '#489cb9')
        for a, b, half, *_ in breeze['tracks']:
            draw.line(path([a, b]), '#bc8c73', max(1, round(2*half*ppm)))
        for landing in breeze['landings']:
            draw.polygon(path(landing), '#d0ac8f')
        draw.polygon(path(breeze['bridge']), '#916954', '#675648')
        for court in breeze['courts']:
            draw.polygon(path(court), '#d8bfa9', '#ae6f57')
        # The square landings carry smaller hipped roofs.
        for square in breeze['pavilions']:
            corners = path(square)
            draw.polygon(corners, '#ddcfae')
            centre = tuple(sum(axis)/4 for axis in zip(*corners))
            roof = [(centre[0]+(x-centre[0])*7.72/9.2, centre[1]+(y-centre[1])*7.72/9.2)
                    for x, y in corners]
            draw.polygon(roof, '#796f63', '#534e44')
            for corner in roof:
                draw.line([corner, centre], '#c7b79f', max(1, scale))
        for tablet in breeze['signs']:
            draw.polygon(path(tablet), '#383a35', '#c99a51')
    if hilltop := data.get('hilltop'):
        for ring, colour in zip(hilltop['courts'], ('#81b391', '#508757')):
            draw.polygon(path(ring), colour, '#d5d8bb')
        line = max(1, round(.13*ppm))
        for i in range(5):
            x = -1009 + i*5.2
            draw.rectangle(rect(x, 40, x+2.6, 55), '#598f5e')
        draw.rectangle(rect(-1007, 41, -985, 54), outline='ivory', width=line)
        draw.line(path([[-996, 41], [-996, 54]]), 'ivory', line)
        draw.rectangle(rect(-1005.52, 69.2, -988.48, 87.8), '#ecd8b8', '#c1ac87')
        for x in (-1003, -997, -991):
            draw.line(path([[x, 69.2], [x, 87.8]]), '#d1b995', line)
    for kind, a, b, c, d in data['sport']:
        if data.get('yuxiu') and (kind, a, b, c, d) == ('track', -1097, 164, -1013, 212):
            line = max(1, round(.13*ppm))
            draw.rectangle(rect(a, b, c, d), '#ac5141')
            for i in range(6):
                r = 23.55 - i*1.11
                draw.rounded_rectangle(rect(-1073-r, 188-r, -1037+r, 188+r), r*ppm,
                                       '#b75d50' if i < 5 else '#778d50', '#f2c8a5', line)
            draw.rectangle(rect(-1084, 174, -1026, 202), outline='ivory', width=line)
            draw.line(path([[-1055, 174], [-1055, 202]]), 'ivory', line)
            draw.ellipse(rect(-1059.6, 183.4, -1050.4, 192.6), outline='ivory', width=line)
            for x in (-1084, -1034):
                draw.rectangle(rect(x, 181, x+8, 195), outline='ivory', width=line)
            draw.rectangle(rect(-1017.75, 120.35, -1002.25, 123.65), '#565b53')
            draw.ellipse(rect(-970.64, 148.36, -965.36, 153.64), '#bb8743', '#726152')
        elif data.get('estates') and (kind, a, b, c, d) == ('track', -597, -110, -505, 60):
            line = max(1, round(.14*ppm))
            draw.rectangle(rect(a, b, c, d), '#a65540')
            for i in range(7):
                r = 45.8-i*1.18
                draw.rounded_rectangle(rect(-551-r, -64-r, -551+r, 14+r), r*ppm,
                                       '#b4644e' if i < 6 else '#70824d', '#f0cdb4', line)
            for i in range(16):
                draw.rectangle(rect(-583.75, -74.8+i*6.8, -518.25, -74.8+(i+1)*6.8),
                               '#72864a' if i % 2 else '#6c8143')
            draw.rectangle(rect(-583.75, -74.8, -518.25, 34), outline='ivory', width=line)
            draw.line(path([[-583.75, -20.4], [-518.25, -20.4]]), 'ivory', line)
            draw.ellipse(rect(-560.15, -29.55, -541.85, -11.25), outline='ivory', width=line)
            for z in (-74.8, 17.5):
                draw.rectangle(rect(-571.16, z, -530.84, z+16.5), outline='ivory', width=line)
            for z in (-74.8, 28.5):
                draw.rectangle(rect(-560.16, z, -541.84, z+5.5), outline='ivory', width=line)
        elif (kind, a, b, c, d) == ('track', 259, -578, 352, -405):
            # Both versions have the same raised oval, football pitch and west stand.
            line = max(1, round(.14*ppm))
            draw.rectangle(rect(251.2, -580, 355.9, -404), '#d2c6b4')
            draw.rectangle(rect(253.5, -549, 257.2, -431), '#a49e90')
            for i in range(9):
                pad = .5+i*1.12 if i < 8 else 8.8
                draw.rounded_rectangle(rect(a+pad, b+pad, c-pad, d-pad), (46.5-pad)*ppm,
                                       '#ac5341' if i < 8 else '#8f4235', '#eebbab', line)
            for i in range(16):
                draw.rectangle(rect(271.5, -546+i*109/16, 339.5, -546+(i+1)*109/16),
                               '#5d8c4e' if i % 2 else '#527c43')
            draw.rectangle(rect(273.5, -544, 337.5, -439), outline='ivory', width=line)
            draw.line(path([[273.5, -491.5], [337.5, -491.5]]), 'ivory', line)
            draw.ellipse(rect(296.35, -500.65, 314.65, -482.35), outline='ivory', width=line)
            for half, length in ((20, 16.5), (9, 5.5)):
                for z in (-544, -439-length):
                    draw.rectangle(rect(305.5-half, z, 305.5+half, z+length), outline='ivory', width=line)
        elif kind == 'courts' and 256 <= a <= 358 and -580 <= b < -100:
            # Basketball surfaces next to the school buildings, from courts() in landmarks.js.
            nx, nz = round((c-a)/17), round((d-b)/(28 if d-b >= c-a else 17))
            w, h = (c-a)/nx, (d-b)/nz
            line = max(1, round(.13*ppm))
            draw.rectangle(rect(a, b, c, d), '#b56a55')
            for i in range(nx):
                for j in range(nz):
                    x, z = a+(i+.5)*w, b+(j+.5)*h
                    u, v = w/2-1.3, h/2-1.3
                    draw.rectangle(rect(x-u, z-v, x+u, z+v), '#458267', 'ivory', line)
                    draw.line(path([[x-u, z], [x+u, z]]), 'ivory', line)
                    draw.ellipse(rect(x-1.8, z-1.8, x+1.8, z+1.8), '#be7260', 'ivory', line)
                    for start in (z-v, z+v-5.2):
                        draw.rectangle(rect(x-2.45, start, x+2.45, start+5.2), '#be7260', 'ivory', line)
        elif kind == 'track':
            r = min(c-a, d-b)/2
            draw.rounded_rectangle(rect(a, b, c, d), r*ppm, '#ad6147')
            pad = min(9, r/3)
            draw.rounded_rectangle(rect(a+pad, b+pad, c-pad, d-pad), (r-pad)*ppm, '#77a65a')
        elif data.get('yuxiu') and (kind, a, b, c, d) == ('courts', -1095, 132, -1022, 160):
            # Four long courts retain the surveyed extent of the old patch.
            line = max(1, round(.14*ppm))
            draw.rectangle(rect(a, b, c, d), '#b5574a')
            for i in range(4):
                x, z = a+(i+.5)*(c-a)/4, (b+d)/2
                half = (c-a)/8-1.3
                draw.rectangle(rect(x-half, b+1.3, x+half, d-1.3), '#2f7a5c', 'ivory', line)
                draw.line(path([[x-half, z], [x+half, z]]), 'ivory', line)
                draw.ellipse(rect(x-1.8, z-1.8, x+1.8, z+1.8), '#c98274', 'ivory', line)
                for start in (b+1.3, d-6.5):
                    draw.rectangle(rect(x-2.45, start, x+2.45, start+5.2), '#c98274', 'ivory', line)
        else:
            draw.rectangle(rect(a, b, c, d), '#6994a3' if kind == 'blue' else '#428c7a', 'white')

    school = data.get('yuxian')
    if school:
        # Yuxian's athletics patch, two open courtyards and four mapped
        # basketball courts. Use the bicycle scene's measured 300 m oval.
        x, z = 1025, 194.5
        half = school['straight']/2
        line = max(1, round(.16*ppm))
        for i in range(6, -1, -1):
            r = school['radius']+i*school['lane']
            draw.rounded_rectangle(rect(x-half-r, z-r, x+half+r, z+r), r*ppm,
                                   '#b5624b', '#f2c8a5', line)
            if i > 0:
                draw.rectangle(rect(x+half, z+r-school['lane'], x+69, z+r), '#b5624b')
                draw.line(path([[x+half, z+r], [x+69, z+r]]), '#f2c8a5', line)
        draw.rectangle(rect(x-49, z-19, x+49, z+19), '#9ca65e')
        draw.rectangle(rect(x-46, z-17.5, x+46, z+17.5), outline='ivory', width=line)
        draw.line(path([[x, z-17.5], [x, z+17.5]]), 'ivory', line)
        draw.ellipse(rect(x-5.5, z-5.5, x+5.5, z+5.5), outline='ivory', width=line)
        for side in (-1, 1):
            a, b = sorted([x+36*side, x+46*side])
            draw.rectangle(rect(a, z-10.1, b, z+10.1), outline='ivory', width=line)
        for ring in school['basketball']:
            xs, zs = zip(*ring)
            a, b, c, d = min(xs), min(zs), max(xs), max(zs)
            x, z = (a+c)/2, (b+d)/2
            draw.rectangle(rect(a, b, c, d), '#b5624b')
            draw.rectangle(rect(a+.8, b+.9, c-.8, d-.9), '#426c57', 'ivory', line)
            draw.line(path([[a+.8, z], [c-.8, z]]), 'ivory', line)
            draw.ellipse(rect(x-1.69, z-1.69, x+1.69, z+1.69), outline='ivory', width=line)
            for y in (b+.9, d-6.6):
                draw.rectangle(rect(x-2.42, y, x+2.42, y+5.7), '#ad5749', 'ivory', line)
        for court in school['courts']:
            draw.polygon(path(court), '#dfd3b9')
        draw.rectangle(rect(1143.6, 255.8, 1163.62, 282.55), '#d7cfc0')
        # Nursery swimming court, passage canopy and play strip.
        draw.rectangle(rect(1130, 172, 1152.3, 193), '#e4d8bf')
        draw.rectangle(rect(1135.9, 179.1, 1151.4, 192.8), '#abc2c5', '#f4f0e3')
        draw.rectangle(rect(1152.3, 172.5, 1161.5, 183.1), '#d6d4c9')
        draw.rectangle(rect(1153.34, 173.4, 1160.02, 182.24), '#489fc1', '#fac558', line)
        draw.rectangle(rect(1118.3, 200.44, 1161.73, 212.77), '#759596')
        draw.rectangle(rect(1119.35, 205.49, 1149.35, 209.13), '#b46351', 'ivory', line)
        draw.line(path([[1119.35, 207.31], [1149.35, 207.31]]), 'ivory', line)

    for court in data.get('courts', []):
        x, z = court['x'], court['z']
        w, d = court['w']/2, court['d']/2
        draw.rectangle(rect(x-w, z-d, x+w, z+d), '#858982' if court['dark'] else '#c1b295', '#e1d7c4')
    # The school drop-off remains driveable on both maps. The old fountain
    # gives way to the lawn at the exact centre of the pedestrian spokes.
    draw.ellipse(rect(254, -178, 280.7, -130), '#999d98')
    draw.ellipse(rect(264.3, -167, 271.7, -143), '#7b9956')
    x, z = (307.65, -152.45) if academy else (307, -154)
    draw.ellipse(rect(x-24, z-24, x+24, z+24), '#d7c8ac')
    r = 20.43 if academy else 19
    draw.ellipse(rect(x-r, z-r, x+r, z+r), '#71934f')
    draw.rectangle(rect(278, z-3.2, 342, z+3.2), '#d7c8ac')
    draw.rectangle(rect(x-3.2, -188, x+3.2, -125), '#d7c8ac')
    draw.ellipse(rect(x-7.45, z-7.45, x+7.45, z+7.45), '#d7c8ac')
    draw.ellipse(rect(x-3.18, z-3.18, x+3.18, z+3.18),
                 '#698f4b' if academy else '#52a8c5', 'ivory')
    if academy:
        for canopy in [(299.65, -188, 315.65, -174.15), (299.65, -132.36, 315.65, -125.3),
                       (330.14, -161.28, 342, -145.28)]:
            draw.rectangle(rect(*canopy), '#e3e0d1', '#998f7e')
        for sx in (-1, 1):
            for sz, r, start in [(-1, 23.42, .4), (1, 20.96, .44)]:
                angles = [start+(1.205-start)*i/6 for i in range(7)]
                arc = [[x+sx*23.81*math.cos(a), z+sz*r*math.sin(a)] for a in angles]
                draw.line(path(arc), '#e5e0cb', max(1, round(2.57*ppm)), joint='curve')
    for p in data.get('parking', []):
        draw.polygon(path(p), '#d7d1c2', '#fbf9e8')
    roads = [(kind, max(1, round(w*ppm)), path(p)) for kind, w, p in data['roads']]
    for edge in [True, False]:
        for kind, w, p in roads:
            fill = '#99988e' if edge else '#fffcf2' if kind < 8 else '#e9e2d6'
            draw.line(p, fill, w+(2 if edge else 0), joint='curve')
    for polygon in data.get('cars', []):
        draw.polygon(path(polygon), '#606f77', '#e9ebdc')
    if data.get('shan'):
        for radius, colour in [(10.7, '#e5d5b7'), (9.3, '#ad9481'), (8.9, '#e5d5b7')]:
            draw.ellipse(rect(-1313-radius, 120.7-radius, -1313+radius, 120.7+radius), colour)
    # Concentric plantings in the main roundabout (landmarks.js).
    for radius, colour in [(35.8, '#537141'), (23.5, '#c9bd72'), (20, '#658443'), (14.4, '#405829')]:
        draw.ellipse(rect(-138.6-radius, 87-radius, -138.6+radius, 87+radius), colour)
    # The fountain was already here. The new garden adds a ring of shrubs.
    x, z = -593.35, 511
    if data.get('kangyi'):
        draw.ellipse(rect(x-14.35, z-14.35, x+14.35, z+14.35), '#985249')
        draw.ellipse(rect(x-12, z-12, x+12, z+12), '#7da568')
    for radius, colour in [(11.32, '#e2d9c5'), (10.9, '#489cb9'), (4.62, '#e2d9c5')]:
        draw.ellipse(rect(x-radius, z-radius, x+radius, z+radius), colour)
    # Draw the club terraces below the hall and the four tennis courts.
    # Both views show the water park as it appears in the corresponding
    # game version, including its original circular slide and parasols.
    club = data.get('waterClub')
    if club:
        rim = max(1, round(.36*ppm))
        rainbow = ['#ce4654', '#ed8948', '#f5cb56', '#279876', '#39bdd9', '#416ab8', '#a64884']
        if 'ovals' in club:
            draw.rounded_rectangle(rect(676, -842, 744, -774), 8*ppm, '#dfceac')
            for ring in club['ovals']:
                draw.line(path(ring+[ring[0]]), '#fff5e0', max(1, round(1.6*ppm)), joint='curve')
            for ring in club['ovals']:
                draw.polygon(path(ring), '#46afc3')
                draw.line(path(ring+[ring[0]]), '#74c6d2', max(1, rim//2))
            ribbon = ['#ce4654', '#ed8948', '#f5cb56', '#4a9d57', '#427fbc', '#78568c']
            loop = path([[690+4.2*math.cos(1+j*math.tau/35), -822+4.2*math.sin(1+j*math.tau/35)]
                         for j in range(36)])
            for i in reversed(range(35)):
                draw.line(loop[i:i+2], ribbon[i//6], max(1, round(1.5*ppm)))
            draw.ellipse(rect(686.6, -825.4, 693.4, -818.6), '#ed8948', '#f3ebca', rim)
            for x, z, i in club['parasols']:
                draw.ellipse(rect(x-1.5, z-1.5, x+1.5, z+1.5), ribbon[i % 6] if i % 2 else '#fffdf0', '#b19882')
            for j in range(16):
                draw.pieslice(rect(725, -797, 739, -783), j*22.5, (j+1)*22.5, '#fffdf0' if j % 2 else ribbon[(j//2) % 6])
        else:
            draw.polygon(path(club['apron']+[[654.8, -754.4]]), '#d3cabe', '#b3a89a')
            draw.rectangle(rect(621.95, -811.66, 633, -805.74), '#c5c1b8', '#b4ada1')
            draw.rectangle(rect(629.39, -813.14, 634.92, -804.26), '#c5c1b8')
            draw.polygon(path(club['gardenDeck']), '#dfceac')
            draw.polygon(path(club['channelDeck']), '#c4c1b3')
            draw.polygon(path(club['lagoon']), '#46afc3', '#fff5e0', rim)
            canal = path(club['canal'])
            for edge, width_m in [('#575c60', 2.4), ('#94928a', 1.6), ('#525759', .9)]:
                draw.line(canal+[canal[0]], edge, max(1, round(width_m*ppm)), joint='curve')
            draw.polygon(canal, '#307b91')
            for walk in ('upperWalk', 'lowerWalk'):
                draw.polygon(path(club[walk]), '#e8e3d7', '#978c7e', max(1, round(.21*ppm)))
            draw.polygon(path(club['verandaPlan']), '#bcb1a0', '#756d61')
            draw.rectangle(rect(760.68, -836.21, 767.32, -822.79), '#639457', '#fff5df', rim)
            for x, z, w, d, *_ in club['walkBeds']:
                draw.rectangle(rect(x-w/2, z-d/2, x+w/2, z+d/2), '#799462', '#f3f0da', rim)
            for a, b, w in club['beds']:
                draw.line(path([a, b]), '#749356', max(1, round(w*ppm)))
            for x, z, r in club['islands']:
                draw.ellipse(rect(x-r, z-r, x+r, z+r), '#668b4d', '#fbf0d3', rim)
            for j in range(32):
                draw.pieslice(rect(730.18, -800.02, 745.22, -784.98), j*11.25, (j+1)*11.25,
                              '#79b9a7' if j % 2 else '#9cd0ba')
            draw.ellipse(rect(730.18, -800.02, 745.22, -784.98), outline='#f3f3d7', width=rim)
            # Splash fort, strawberry tunnel, small chute and launch stair.
            draw.rectangle(rect(704.8, -805.75, 709.2, -802.31), '#f5cb56', '#ce4654', rim)
            draw.ellipse(rect(701.6, -811.4, 704.4, -808.6), '#ce4654', '#fbe0ad', rim)
            draw.line(path([[708.595, -802.311], [704.4, -799.36]]), '#e9894d', max(1, round(1.1*ppm)))
            draw.rectangle(rect(708.3, -789.91, 711.75, -787.45), '#f2e8ba', '#8f866c')
            draw.rectangle(rect(710.02, -787.45, 711.46, -779.55), '#eae9de', '#978f80')
            if ppm >= 3:
                for i in range(28):
                    z = -787.3+i*.282
                    draw.line(path([[710.02, z], [711.46, z]]), '#958975')
            # Match the 32 coloured sections of club-flume.js. Paint the
            # upper loops last so the lower turns tuck under the launch.
            curve = path(club['flume'])
            draw.line(curve, '#f6eed5', max(1, round(2*ppm)), joint='curve')
            for i in reversed(range(32)):
                draw.line(curve[7*i:7*i+8], rainbow[(i+4) % 7], max(1, round(1.58*ppm)), joint='curve')
    if wonderland := data.get('wonderland'):
        for p, ink in wonderland['pave']:
            draw.polygon(path(p), ink)
    if trees:
        for x, z, size, palm in data['trees']:
            px, py = point(x, z)
            radius = max(.9, size*ppm*(1.85 if palm else 2.65))
            if -radius <= px < width+radius and -radius <= py < height+radius:
                draw.ellipse((px-radius, py-radius, px+radius, py+radius),
                             '#63955a' if palm else '#598657')
    for style, levels, ring in data['buildings']:
        if style == 5 and levels == 0:
            draw.polygon(path(ring), '#c7b596', '#796857')
            continue
        fill = '#b27554' if style == 0 else '#475767' if levels >= 10 else '#86817c'
        draw.polygon(path(ring), fill, '#434843')
    if academy:
        # Pool-side wing and its curved awning, looking south to the theatre.
        draw.polygon(path([[345.65, -194], [378.65, -194], [378.65, -190.58],
                           [361, -185], [361, -184], [345.65, -184]]), '#c8c3b8', '#747069')
        draw.rectangle(rect(348, -196, 355, -194), '#c5a769')
        draw.rectangle(rect(375, -257, 386, -216), '#c1b5a5', '#84756c')
        if ppm >= 2:
            for j in range(1, 18):
                x = 375+11*j/18
                draw.line(path([[x, -257], [x, -216]]), '#938678')
            for z in (-247.5, -225.5):
                draw.rectangle(rect(375, z-.7, 386, z+.7), '#dbd5c4')
    if yard:
        # The northern eave overhangs the approach road. Draw it above the
        # street with a translucent-looking blue fill and narrow panel seams.
        for ring in yard['platformRings']:
            draw.polygon(path(ring), '#cae0e4', '#4e747a', max(1, round(.2*ppm)))
            a, b, c, d = ring
            n = round(math.dist(a, b)/4.5)
            for i in range(1, n):
                seam = [[u+(v-u)*i/n for u, v in zip(q, r)] for q, r in [(a, b), (d, c)]]
                draw.line(path(seam), '#99b6bc', max(1, round(.13*ppm)))
        for line, span, colour, edge in [
                (yard['gallery'], yard['galleryWidth'], '#cae0e4', '#4e747a'),
                (yard['yardLinkPlan'], 4.2, '#f4ead2', '#877866')]:
            for w, tint in [(span+.38, edge), (span, colour)]:
                draw.line(path(line), tint, max(1, round(w*ppm)), joint='curve')
        draw.rectangle(rect(407.8, -920.85, 438.2, -919.9), '#443d4d')
        for x in range(479, 496):
            draw.line(path([[x, -947.8], [x, -943.8]]), '#b4a38b')
    if office:
        # The lower terrace wraps the retained tower, then meets the covered bridge.
        draw.polygon(path(office['podium']), '#86817c', '#434843')
        draw.polygon(path(office['tower']), '#475767', '#35424f')
        for r, colour in [(8.26, '#d7cfc1'), (7.74, '#beb8aa'), (6.1, '#637842')]:
            draw.ellipse(rect(697.9-r, -937.23-r, 697.9+r, -937.23+r), colour)
        draw.rectangle(rect(676.5, -918.6, 683, -882.9), '#a4cdbb', '#456660', max(1, round(.16*ppm)))
        if ppm >= 2:
            for i in range(1, 12):
                z = -918.6+35.7*i/12
                draw.line(path([[676.5, z], [683, z]]), '#69908b', max(1, round(.13*ppm)))
    # The four tennis courts occupy the elevated deck above the club.
    if club:
        # The covered crossing, stair and southern span stay in place.
        draw.rectangle(rect(569.4, -834.17, 635.35, -829.83), '#a4cdbb', '#456660', max(1, round(.16*ppm)))
        draw.rectangle(rect(629.55, -829.83, 632.35, -817), '#e3dfd2', '#756e64')
        if ppm >= 3:
            for j in range(1, 37):
                z = -830+j*13/37
                draw.line(path([[629.55, z], [632.35, z]]), '#948878')
        sheets = [(683.6, -755.7, 21.5, 33.02)]
        if 'ovals' in club:
            sheets.extend([(667, -861.2, 23.4, 30.6), (698, -863.9, 37.88, 36.1)])
        for x, z, w, d in sheets:
            draw.rectangle(rect(x-w/2, z-d/2, x+w/2, z+d/2), '#e2dfd8', '#68665d')
            for j in range(1, math.ceil(d/3)):
                draw.line(path([[x-w/2, z-d/2+3*j], [x+w/2, z-d/2+3*j]]), '#afa99e')
        if 'hall' in club:
            for ring in club['hall']:
                draw.polygon(path(ring), '#a39c92', '#605d56')
            for a, b, c, d in [(681.97, -882.06, 718.89, -845.74), (656.12, -864.62, 680.36, -845.94),
                               (663.82, -870.61, 680.36, -865.48)]:
                draw.rectangle(rect(a, b, c, d), '#e2dfd8', '#68665d')
                draw.line(path([[a, (b+d)/2], [c, (b+d)/2]]), '#afa99e', max(1, round(.19*ppm)))
            draw.rectangle(rect(631.62, -814.25, 635.12, -803.15), '#ece3cb', '#95856d')
            draw.rectangle(rect(631.65, -814.27, 635.04, -803.13), '#afc9bd', '#6d8075')
        for deck in club['decks']:
            draw.polygon(path(deck), '#326e56', '#214e42')
        line = max(1, round(.14*ppm))
        for court in club['courts']:
            draw.polygon(path(court), '#305984', '#f6f8ec', line)
            x, z = (sum(axis)/4 for axis in zip(*court))
            draw.rectangle(rect(x-4.115, z-11.885, x+4.115, z+11.885), outline='ivory', width=line)
            draw.rectangle(rect(x-4.115, z-6.4, x+4.115, z+6.4), outline='ivory', width=line)
            draw.line(path([[x, z-6.4], [x, z+6.4]]), 'ivory', line)
            draw.line(path([[x-6.39, z], [x+6.39, z]]), 'ivory', line)
    if school:
        for canopy in school['canopies']:
            draw.polygon(path(canopy), '#c7c3ae', '#77776d')
        draw.rectangle(rect(1146.44, 275.61, 1155.56, 281.66), '#86817c', '#434843')
    for polygon in data.get('pitched', []):
        draw.polygon(path(polygon), '#bc5136', '#434843')
    for block in data.get('cuihuBlocks', []):
        draw.polygon(path(block), '#6d8184', '#364749')
    for group in data.get('terraceRoofs', []):
        # First and last edges enclose the shared roof from west to east.
        first, last = group[0], group[-1]
        outline = path([first[0], last[1], last[2], first[3]])
        draw.polygon(outline, '#b7563f')
        for home in group[1:]:
            draw.line(path([home[0], home[3]]), '#e9a28a', max(1, round(.2*ppm)))
        draw.line(outline+[outline[0]], '#454541', max(1, round(.32*ppm)))
    if wonderland:
        draw_wonderland(draw, wonderland, point, ppm)
    if data.get('terminal'):
        draw_terminal(draw, data['terminal'], point, ppm)
    if zones:
        for polygon in data['zones'] + data['estate']:
            if len(polygon) > 2:
                draw.line(path(polygon+[polygon[0]]), '#d38335', max(1, scale))
    return image.resize((width//2, height//2), Image.Resampling.LANCZOS)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('output', type=Path)
    parser.add_argument('--tiles', nargs=5, type=int, default=[15, 26697, 14234, 4, 3],
                        metavar=('ZOOM', 'X', 'Y', 'COLS', 'ROWS'))
    parser.add_argument('--scale', default=1, type=int, choices=[1, 2, 3, 4])
    parser.add_argument('--no-zones', action='store_true')
    parser.add_argument('--no-trees', action='store_true')
    parser.add_argument('--wonderland', choices=['before', 'after'], help='Draw the school crossing and shops on Hongfu Road')
    parser.add_argument('--terminal', choices=['before', 'after'], help='Draw the terminal roof and crossings in the selected game revision')
    parser.add_argument('--without-club', action='store_true', help='Use the earlier resort plan with two oval pools and one spiral')
    parser.add_argument('--without-mingwang', action='store_true', help='Use the earlier Mingwang plan without shop wings and sunken courts')
    parser.add_argument('--without-busyard', action='store_true', help='Use the previous plan west of Clifford Square')
    parser.add_argument('--without-office', action='store_true', help='Use the earlier headquarters outline and planting')
    parser.add_argument('--without-academy', action='store_true', help='Use the earlier Clifford School courtyards and pool')
    parser.add_argument('--without-hospital', action='store_true', help='Use the previous hospital, yard and Hujing plans')
    parser.add_argument('--without-estates', action='store_true', help='Use the earlier Estates School and Cultural Club plans')
    parser.add_argument('--without-yuxiu', action='store_true', help='Use the earlier Yuxiu, Mingjia, club and Kangyi plans')
    parser.add_argument('--without-mingdu', action='store_true', help='Use the earlier Clifford Landmark layout')
    parser.add_argument('--without-huoli', action='store_true', help='Use the earlier Dynamic Garden layout')
    parser.add_argument('--without-yuxian', action='store_true', help='Use the earlier school and south D plans')
    parser.add_argument('--without-breeze', action='store_true', help='Use the earlier 迎风阁 and 倚云居 gardens')
    parser.add_argument('--without-shore', action='store_true', help='Use the earlier 倚湖湾 and 天湖居 layouts')
    parser.add_argument('--without-equ', action='store_true', help='Use the earlier E区 layout')
    parser.add_argument('--without-aqu', action='store_true', help='Use the earlier A区 layout')
    parser.add_argument('--without-bqu', action='store_true', help='Use the earlier B区 layout')
    parser.add_argument('--without-cqu', action='store_true', help='Use the earlier C区 layout')
    parser.add_argument('--without-hujing', action='store_true', help='Use the earlier 湖景居 layout')
    parser.add_argument('--without-shanquan', action='store_true', help='Use the earlier 山泉居 layout')
    parser.add_argument('--without-yueming', action='store_true', help='Use the earlier 月明轩 layout')
    parser.add_argument('--without-haiqing', action='store_true', help='Use the earlier 海晴居 layout')
    parser.add_argument('--without-kangyi', action='store_true', help='Use the earlier 康怡雅园 layout')
    parser.add_argument('--indexed', action='store_true', help='Export the compact 128-colour web version')
    args = parser.parse_args()
    if args.tiles[3] < 1 or args.tiles[4] < 1 or args.tiles[0] < 0:
        parser.error('Tile dimensions must be positive and zoom nonnegative')
    helper = Path(__file__).with_suffix('.mjs')
    command = ['node', helper]
    if args.wonderland:
        command.append('--wonderland='+args.wonderland)
    if args.terminal:
        command.append('--terminal='+args.terminal)
    if args.without_club:
        command.append('--without-club')
    if args.without_mingwang:
        command.append('--without-mingwang')
    if args.without_busyard:
        command.append('--without-busyard')
    if args.without_office:
        command.append('--without-office')
    if args.without_academy:
        command.append('--without-academy')
    if args.without_hospital:
        command.append('--without-hospital')
    if args.without_estates:
        command.append('--without-estates')
    if args.without_yuxiu:
        command.append('--without-yuxiu')
    if args.without_mingdu:
        command.append('--without-mingdu')
    if args.without_huoli:
        command.append('--without-huoli')
    if args.without_yuxian:
        command.append('--without-yuxian')
    if args.without_breeze:
        command.append('--without-breeze')
    if args.without_shore:
        command.append('--without-shore')
    if args.without_equ:
        command.append('--without-equ')
    if args.without_aqu:
        command.append('--without-aqu')
    if args.without_bqu:
        command.append('--without-bqu')
    if args.without_cqu:
        command.append('--without-cqu')
    if args.without_hujing:
        command.append('--without-hujing')
    if args.without_shanquan:
        command.append('--without-shanquan')
    if args.without_yueming:
        command.append('--without-yueming')
    if args.without_haiqing:
        command.append('--without-haiqing')
    if args.without_kangyi:
        command.append('--without-kangyi')
    data = json.loads(subprocess.check_output(command))
    plan = render(data, args.tiles, args.scale, not args.no_zones, not args.no_trees)
    if args.indexed:
        plan = plan.quantize(128, dither=Image.Dither.NONE)
    meta = PngImagePlugin.PngInfo()
    meta.add_text('Copyright', data['attribution'])
    meta.add_text('XYZ', ' '.join(map(str, args.tiles)))
    plan.save(args.output, format='PNG', pnginfo=meta)
    print(args.output, plan.size, data['attribution'])
