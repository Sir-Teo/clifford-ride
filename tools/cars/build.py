#!/usr/bin/env python3
"""Builds models/cars.json and the two vehicle atlases from bodies.py.

    python tools/cars/build.py [names] [--out DIR]

Needs numpy, scipy, scikit-image, meshoptimizer and Pillow.
"""
import argparse, base64, ctypes, json
from pathlib import Path
import numpy as np
from PIL import Image
from skimage.measure import marching_cubes
from meshoptimizer._loader import lib
import bake, parts
from bodies import BODIES
from shape import Car

ROOT = Path(__file__).resolve().parents[2]


def reach(car):
    e = dict(x1=car.s['width'] / 2, y0=.10, y1=float(car.YR.y.max()) + .02, z0=-float(car.NR.y.max()) - .012, z1=float(car.NF.y.max()) + .012)
    e.update(car.s.get('extent', {}))
    return e


def clip(p, t, d, *extra):
    """The part of a mesh where d is positive, cut exactly along d = 0."""
    d = np.where(np.abs(d) < 1e-5, 1e-5, d)
    k = d[t] > 0
    full, some = t[k.all(1)], t[k.any(1) & ~k.all(1)]
    new, rows, ids = [], [], {}
    def cross(i, j):
        key = (min(i, j), max(i, j))
        if key not in ids:
            f = d[i] / (d[i] - d[j]); ids[key] = len(p) + len(new); new.append(p[i] + (p[j] - p[i]) * f)
        return ids[key]
    for tri in some.tolist():
        out = []
        for a in range(3):
            i, j = tri[a], tri[(a + 1) % 3]
            if d[i] > 0: out.append(i)
            if (d[i] > 0) != (d[j] > 0): out.append(cross(i, j))
        rows += [(out[0], out[i - 1], out[i]) for i in range(2, len(out))]
    p = np.concatenate([p, np.array(new).reshape(-1, 3)]); t = np.concatenate([full, np.array(rows, int).reshape(-1, 3)])
    ids, inv = np.unique(t, return_inverse=True)
    return p[ids], inv.reshape(-1, 3)


def shell(car, h=.0125):
    """The left half of the skin, cut along the middle and the arches."""
    a = car.extent
    x = np.arange(-2.4 * h, a['x1'] + .04, h)
    y = np.arange(a['y0'] - .04, a['y1'] + .05, h)
    z = np.arange(a['z0'] - .05, a['z1'] + .05, h)
    f = np.empty((len(x), len(y), len(z)), np.float32)
    for i, v in enumerate(x):
        f[i] = car.solid(v, y[:, None], z[None, :])
    p, t, _, _ = marching_cubes(f, 0., spacing=(h, h, h))
    p, t = clip(p + np.array([x[0], y[0], z[0]]), t, p[:, 0] + x[0])
    for zw, r in car.wheels:
        d = np.hypot(p[:, 1] - r, p[:, 2] - zw) - car.arch
        p, t = clip(p, t, np.where(p[:, 0] > car.well - .05, d, 1))
    return p, t


def wells(car, seg):
    """A rolled lip, then the dark liner behind it."""
    m = parts.Mesh()
    for zw, r in car.wheels:
        a = np.linspace(-np.pi * .68, np.pi * .68, seg + 1); c, s = np.cos(a), np.sin(a)
        y, z = r + car.arch * c, zw + car.arch * s
        ok = y > float(car.YB(zw)) - .03
        y, z, c, s = y[ok], z[ok], c[ok], s[ok]
        x = parts.outside(car, y, z); n = len(y)
        lip = [(x, 0.), (x - .022, .006)]
        P = np.concatenate([np.stack([xx, y + c * o, z + s * o], 1) for xx, o in lip]); N = np.concatenate([np.stack([c * 0, -c, -s], 1)] * 2)
        m.add(P, N, parts.facing(P, N, parts.grid(2, n)), 6 if 'cladding' in car.s else 5, parts.plain(.014, .7))
        P = np.concatenate([np.stack([xx, y + c * o, z + s * o], 1) for xx, o in ((x - .022, .006), (x * 0 + car.well - .03, .03))])
        m.add(P, N, parts.facing(P, N, parts.grid(2, n)), 6, parts.plain(.008, .95))
        P = np.array([(car.well - .03, r, zw)] + [(car.well - .03, yy + cc * .03, zz + ss * .03) for yy, zz, cc, ss in zip(y, z, c, s)]); N = np.tile([1., 0, 0], (len(P), 1))
        m.add(P, N, parts.facing(P, N, [(0, i, i + 1) for i in range(1, n)]), 6, parts.plain(.006, .95))
    return m


def simplify(car, p, t, faces, weight=.12):
    """Quadric simplification that also respects the shading normals."""
    V, Z = ctypes.c_void_p, ctypes.c_size_t
    f = lib.meshopt_simplifyWithAttributes
    f.argtypes = [V, V, Z, V, Z, Z, V, Z, V, Z, V, Z, ctypes.c_float, ctypes.c_uint, V]; f.restype = Z
    p = np.ascontiguousarray(p, np.float32); i = np.ascontiguousarray(t, np.uint32).ravel()
    n = np.ascontiguousarray(car.normal(*p.astype(float).T), np.float32)
    w = np.full(3, weight, np.float32); out = np.zeros(i.size, np.uint32)
    m = f(out.ctypes.data, i.ctypes.data, i.size, p.ctypes.data, len(p), 12, n.ctypes.data, 12, w.ctypes.data, 3, None, 3 * faces, .5, 0, None)
    k = out[:m].reshape(-1, 3); ids, inv = np.unique(k, return_inverse=True)
    return p[ids], inv.reshape(-1, 3)


def half_lod(car, p, t, faces):
    q, k = simplify(car, p, t, faces)
    q = q.astype(float); q[np.abs(q[:, 0]) < .0005, 0] = 0
    return q, k


def sort_out(car, lay, ink, q, k, slack):
    """Which drawing each face reads, or -1 for the dark wells and floor."""
    c = q[k].mean(1)
    g = np.cross(q[k[:, 1]] - q[k[:, 0]], q[k[:, 2]] - q[k[:, 0]])
    n = g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-12)
    # Prefer the drawing that faces the surface, as long as it was not
    # hidden there by something in front of it.
    face = np.stack([n[:, 0] * 1.12, n[:, 1], n[:, 2], -n[:, 2]], 1)
    for w, name in enumerate(('side', 'top', 'nose', 'tail')):
        a, b, u0, u1, v0, v1 = lay[0][name]
        depth, hit = ink[name][2][[0, 1, 2, 2][w]], ink[name][4]
        H, W = hit.shape
        i = np.clip(((c[:, b] - v0) / (v1 - v0) * H).astype(int), 0, H - 1); j = np.clip(((c[:, a] - u0) / (u1 - u0) * W).astype(int), 0, W - 1)
        gap = np.abs(depth[i, j] - c[:, [0, 1, 2, 2][w]])
        face[~hit[i, j] & (face[:, w] < .8), w] -= 1
        face[(gap > slack + .03 * np.sqrt(np.clip(1 - face[:, w].clip(0, 1) ** 2, 0, 1))), w] -= 2
    view = face.argmax(1)
    dark = n[:, 1] < -.75
    view[dark | (face.max(1) < .1)] = -1
    return view


def place(car, flank):
    """Where each drawing sits within the tile: offset and scale, in texels."""
    v = bake.views(car); T = bake.TEXEL
    size = {k: (int(round((a[3] - a[2]) / T)), int(round((a[5] - a[4]) / T))) for k, a in v.items()}
    G = 3
    at = dict(side=(G, G), top=(G, size['side'][1] + 3 * G),
              nose=(flank + 3 * G, G), tail=(flank + size['nose'][0] + 5 * G, G))
    return v, size, at


def spread(lays):
    """Two cars to a row, tall with tall. Returns each corner and the sheet."""
    w = max(l[2]['tail'][0] + l[1]['tail'][0] for l in lays) + 4
    tall = lambda l: max(l[2]['top'][1] + l[1]['top'][1], l[1]['nose'][1]) + 4
    order = sorted(range(len(lays)), key=lambda i: -tall(lays[i])); at, y = {}, 0
    for r in range(0, len(order), 2):
        for c, i in enumerate(order[r:r + 2]):
            at[i] = (c * w, y)
        y += tall(lays[order[r]])
    return at, w, (4 * -(-w * min(2, len(lays)) // 4), 4 * -(-y // 4))


def uv(car, lay, origin, sheet, view, q):
    v, size, at = lay
    name = ['side', 'top', 'nose', 'tail'][view]
    a, b, u0, u1, v0, v1 = v[name]
    U = origin[0] + at[name][0] + (np.abs(q[:, a]) if a == 0 else q[:, a] - 0 * u0) * 0
    s = (np.abs(q[:, a]) if a == 0 else q[:, a])
    t = (np.abs(q[:, b]) if b == 0 else q[:, b])
    U = origin[0] + at[name][0] + (s - u0) / (u1 - u0) * size[name][0]
    V = origin[1] + at[name][1] + (t - v0) / (v1 - v0) * size[name][1]
    return np.stack([U / sheet[0], V / sheet[1]], 1)


def dress(car, ink, lay, origin, sheet, q, k, slack):
    """Split the shell by drawing and mirror it into a whole car."""
    m = parts.Mesh(); view = sort_out(car, lay, ink, q, k, slack)
    # The ledge inside a grille faces up, where the top drawing shows the
    # bonnet above it. Leave it plain.
    c = q[k].mean(1); ledge = (view == 1) & (c[:, 2] > 1.2) & (c[:, 1] < np.mean([y for _, y in car.s['headlamp']]))
    if ledge.any():
        f = car.finishes(*c[ledge].T)
        view[np.nonzero(ledge)[0][(f[1] > -.004) & (f[2] < 0)]] = -1
    for w in (-1, 0, 1, 2, 3):
        f = k[view == w]
        if not len(f):
            continue
        ids, inv = np.unique(f, return_inverse=True)
        p = q[ids]; f = inv.reshape(-1, 3)
        n = car.normal(*[p[:, i] for i in range(3)])
        if w < 0:
            m.add(p, n, f, 6, parts.plain(.006, .95))
        else:
            # The fraction of the kind names the drawing and carries the shelter.
            ao = bake.shelter(car, [p[:, i] for i in range(3)], n)
            m.add(p, n, f, 0, uv(car, lay, origin, sheet, w, p))
            m.k[-1] = w / 4 + .0005 + .24 * ao
    return m


def lamps(car, lay, origin, sheet, p, t, faces):
    """Clear covers cut from the full-resolution skin along the lamp outline."""
    near = (p[:, 2] > 1.0) | (p[:, 2] < -1.0)
    d = np.full(len(p), -1.)
    d[near] = car.finishes(p[near, 0], p[near, 1], p[near, 2])[2]
    d[p[:, 0] < -1e-4] = -1
    ids, K = clip(p, t, d)
    m = parts.Mesh()
    if not len(K): return m
    for front in (True, False):
        c = ids[K].mean(1)[:, 2] > 0
        f = K[c == front]
        if not len(f): continue
        q, f = simplify(car, ids, f, min(faces, len(f)), .05)
        q = q.astype(float)
        q[np.abs(q[:, 0]) < .004, 0] = 0
        n = car.normal(*[q[:, i] for i in range(3)])
        q = q + n * .0035
        # The cover reads the flank drawing where it wraps round the corner.
        fn = n[f].mean(1)
        view = np.where(fn[:, 0] > .75, 0, 2 if front else 3)
        for w in np.unique(view):
            g = f[view == w]; i2, inv = np.unique(g, return_inverse=True)
            m.add(q[i2], n[i2], inv.reshape(-1, 3), 2, uv(car, lay, origin, sheet, w, q[i2]))
    return m


def pack(one, half, lods, blob, mn, mx):
    """Corners that exist once, then corners of the left half.

    Each level is [offset, count, mirrored from]. The loader repeats the
    half with x reversed, so a car costs little more than half its size.
    """
    p, n, u, k = [np.concatenate([a, b]) for a, b in zip(one, half)]
    s = mx - mn
    def put(a):
        while len(blob) % 4: blob.append(0)
        o = len(blob); blob.extend(a.tobytes()); return [o, a.size]
    # The fourth position word is the fraction of the kind.
    P = np.zeros((len(p), 4), np.uint16); P[:, :3] = np.round((p - mn) / s * 65535).clip(0, 65535); P[:, 3] = np.round((k % 1) * 65535)
    N = np.zeros((len(p), 4), np.int8); N[:, :3] = np.round(n * 127); N[:, 3] = np.floor(k)
    U = np.round(u.clip(0, 1) * 65535).astype(np.uint16)
    g = dict(n=len(p), once=len(one[0]), mn=mn.tolist(), s=s.tolist(), p=put(P), nn=put(N), u=put(U), lod=[])
    for a, b in lods:
        i = np.concatenate([a, b + len(one[0])]).astype(np.uint16).reshape(-1)
        g['lod'].append(put(i) + [int(a.size)])
    return g


def reorder(i):
    """Keep neighbouring triangles together for the vertex cache."""
    return i[np.argsort(i.min(1), kind='stable')]


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('names', nargs='?', default=','.join(BODIES)); ap.add_argument('--out', default=str(ROOT / 'models'))
    ap.add_argument('--h', type=float, default=.0125)
    a = ap.parse_args(); names = a.names.split(','); out = Path(a.out); out.mkdir(exist_ok=True)
    cars = []
    for name in names:
        cars.append(Car(**BODIES[name])); cars[-1].extent = reach(cars[-1])
    flank = max(int(round((c.extent['z1'] - c.extent['z0']) / bake.TEXEL)) for c in cars)
    lays = [place(c, flank) for c in cars]
    corners, tile, sheet = spread(lays)
    A = np.full((sheet[1], sheet[0], 4), .5); B = np.zeros((sheet[1], sheet[0], 4))
    blob = bytearray(); head = []
    for i, name in enumerate(names):
        car, lay, origin = cars[i], lays[i], corners[i]
        vol = bake.volume(car, .02)
        ink = bake.bake(car, vol)
        for k, (a_, b_, *_r) in ink.items():
            x, y = origin[0] + lay[2][k][0], origin[1] + lay[2][k][1]
            h, w = a_.shape[:2]
            edge = ((3, 3), (3, 3), (0, 0))
            A[y - 3:y + h + 3, x - 3:x + w + 3] = np.pad(a_, edge, 'edge'); B[y - 3:y + h + 3, x - 3:x + w + 3] = np.pad(b_, edge, 'edge')
        p, t = shell(car, a.h)
        single, half = parts.Mesh(), parts.Mesh(); man = parts.driver(car); cab = parts.cabin(car)
        single.join(man, cab); marks = [(0, man.c), (man.c, single.c)]; spans = []
        for level, n in enumerate((1900, 520, 110)):
            q, k = half_lod(car, p, t, n)
            a1, h1 = single.c, half.c
            left = parts.Mesh().join(wells(car, (18, 8, 4)[level]))
            for zw, r in car.wheels:
                left.join(parts.wheel(car, car.track / 2, zw, level))
            if level < 2:
                once, pair = parts.fittings(car, level)
                single.join(once); left.join(pair)
            left.join(dress(car, ink, lay, origin, sheet, q, k, (.012, .03, .09)[level]), lamps(car, lay, origin, sheet, p, t, (70, 24, 8)[level]))
            half.join(left); spans.append(((a1, single.c), (h1, half.c)))
        A1, H1 = single.arrays(), half.arrays()
        def faces(m, span):
            i = m[4]; x = i.max(1); return i[(x >= span[0]) & (x < span[1])]
        lods = []
        for level, (s1, h1) in enumerate(spans):
            c = [faces(A1, s1)] if s1[1] > s1[0] else []
            # The near body draws driver and cabin first, then the glass over them.
            if level == 0: c = [faces(A1, marks[0]), reorder(faces(A1, marks[1]))] + c
            b = faces(H1, h1)
            if level == 0:
                # Faces that hold glass come last, so they can be drawn again over the cabin.
                skin = H1[3][b].max(1) < 1; q = H1[0]; z = np.zeros(len(b), bool)
                mid = [q[b[skin]].mean(1)] + [q[b[skin]][:, i] for i in range(3)] + [q[b[skin]][:, [i, (i + 1) % 3]].mean(1) for i in range(3)]
                z[skin] = np.max([car.finishes(*m_.T)[0] for m_ in mid], 0) > -.006
                b = np.concatenate([reorder(b[~z]), reorder(b[z])]); panes = int(z.sum()) * 3
            lods.append((np.concatenate(c) if c else np.zeros((0, 3), int), b))
        both = np.concatenate([A1[0], H1[0], H1[0] * [-1, 1, 1]])
        mn, mx = both.min(0), both.max(0); mn[1] = 0
        g = pack(A1[:4], H1[:4], lods, blob, mn, mx)
        g['panes'] = panes
        g['driver'] = len(man.arrays()[4]) * 3
        head.append(dict(name=name, geo=g))
        print(name, 'corners', g['n'], 'triangles', [len(a) + 2 * len(b) for a, b in lods], 'size', np.round(mx - mn, 3).tolist())
    (out / 'cars.json').write_text(json.dumps(dict(head=dict(cars=head, split=(flank + 6) / tile), data=base64.b64encode(bytes(blob)).decode()), separators=(',', ':')))
    half = lambda a: a.reshape(a.shape[0] // 2, 2, a.shape[1] // 2, 2, 4).mean((1, 3))
    # Panels bend slowly, so the normals hold up at half the size. The
    # outlines only go that small on a phone.
    A = half(A); A[..., 2:] = bake.fold(A[..., :2])
    for img, f in ((A, 'cars'), (B, 'cars-trim'), (half(B), 'compact-cars-trim')):
        im = Image.fromarray(np.round(img.clip(0, 1) * 255).astype(np.uint8), 'RGBA')
        im.save(out / (f + '.webp'), lossless=True, method=6, exact=True)
        print(f, im.size, (out / (f + '.webp')).stat().st_size)
    print('bytes', len(blob), (out / 'cars.json').stat().st_size)


if __name__ == '__main__':
    main()
