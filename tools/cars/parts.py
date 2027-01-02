"""Wheels, mirrors, handles, lamps, cabin and driver as light meshes.

kind: 0 body shell, 2 lamp cover, 3 turns with the wheel, 4 number plate,
5 painted part, 6 trim, 7 cabin, 8 driver.
For kinds 3 and 6 to 8 the two texture coordinates hold grey and roughness.
"""
import numpy as np


class Mesh:
    def __init__(self):
        self.p, self.n, self.u, self.k, self.i, self.c = [], [], [], [], [], 0

    def add(self, p, n, tri, kind, uv=(.1, .8)):
        p = np.asarray(p, float).reshape(-1, 3)
        n = np.asarray(n, float).reshape(-1, 3)
        n = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        uv = np.broadcast_to(np.asarray(uv, float), (len(p), 2))
        self.p.append(p); self.n.append(n); self.u.append(uv)
        self.k.append(np.full(len(p), kind)); self.i.append(np.asarray(tri, int).reshape(-1, 3) + self.c)
        self.c += len(p)
        return self

    def mirror(self):
        """The same parts on the other side."""
        q = Mesh()
        if self.c:
            p, n, u, k, i = self.arrays()
            f = np.array([-1, 1, 1])
            for v in np.unique(k):
                pass
            q.p, q.n, q.u, q.k, q.i, q.c = [p * f], [n * f], [u], [k], [i[:, ::-1]], self.c
        return q

    def arrays(self):
        return tuple(np.concatenate(a) for a in (self.p, self.n, self.u, self.k, self.i))

    def join(self, *others):
        for o in others:
            if not o.c:
                continue
            p, n, u, k, i = o.arrays()
            self.p.append(p); self.n.append(n); self.u.append(u); self.k.append(k); self.i.append(i + self.c)
            self.c += len(p)
        return self


def grid(a, b, closed=False):
    """Triangles of an a-by-b lattice. closed wraps the second axis."""
    t = []
    for i in range(a - 1):
        for j in range(b if closed else b - 1):
            k = (j + 1) % b
            t += [(i * b + j, i * b + k, (i + 1) * b + j), (i * b + k, (i + 1) * b + k, (i + 1) * b + j)]
    return t


def facing(p, n, tri):
    """Wind every triangle to agree with its normals."""
    p, n, t = np.asarray(p, float).reshape(-1, 3), np.asarray(n, float).reshape(-1, 3), np.asarray(tri, int).reshape(-1, 3)
    g = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]])
    flip = (g * n[t].sum(1)).sum(1) < 0
    t[flip] = t[flip][:, ::-1]
    return t[np.linalg.norm(g, axis=1) > 1e-9]


def lathe(m, profile, seg, kind, uv, centre, axis=0):
    """Turn (offset along x, radius, normal x, normal r) about the axle."""
    a = np.arange(seg) / seg * 2 * np.pi
    p, n, uvs = [], [], []
    for x, r, nx, nr, *c in profile:
        p.append(np.stack([np.full(seg, x), r * np.cos(a), r * np.sin(a)], 1))
        n.append(np.stack([np.full(seg, nx), nr * np.cos(a), nr * np.sin(a)], 1))
        uvs.append(np.tile(c if c else uv, (seg, 1)))
    p, n, uvs = np.concatenate(p), np.concatenate(n), np.concatenate(uvs)
    m.add(p + np.array(centre), n, facing(p, n, grid(len(profile), seg, True)), kind, uvs)


def box(m, size, at, kind, uv, rot=None, r=0., taper=(1, 1)):
    """A box with softened shading. taper narrows the top in x and z."""
    s = np.array(size) / 2
    p, n, t = [], [], []
    for ax in range(3):
        for sg in (-1, 1):
            b, c = [(1, 2), (2, 0), (0, 1)][ax]
            base = len(p)
            for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                v = np.zeros(3); v[ax] = sg; v[b] = i; v[c] = j
                q = v * s
                if v[1] > 0:
                    q[0] *= taper[0]; q[2] *= taper[1]
                e = np.zeros(3); e[ax] = 1; e[b] = i * r; e[c] = j * r
                e = e * np.array([1, 1, 1]); e[ax] = sg
                p.append(q); n.append(e)
            t += [(base, base + 1, base + 2), (base, base + 2, base + 3)]
    p, n = np.array(p), np.array(n)
    t = facing(p, n, t)
    if rot is not None:
        p, n = p @ rot.T, n @ rot.T
    m.add(p + np.array(at), n, t, kind, uv)


def rx(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


def ry(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def rz(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def blob(m, size, at, kind, uv, rot=None, seg=(7, 10), e=.5):
    """A superellipsoid: e=1 is round, small e is boxy."""
    a, b = seg
    th = np.linspace(-np.pi / 2, np.pi / 2, a)
    ph = np.arange(b) / b * 2 * np.pi
    f = lambda v, k: np.sign(v) * np.abs(v) ** k
    T, F = np.meshgrid(th, ph, indexing='ij')
    u = np.stack([f(np.cos(T), e) * f(np.cos(F), e), f(np.sin(T), e), f(np.cos(T), e) * f(np.sin(F), e)], -1).reshape(-1, 3)
    n = np.stack([f(np.cos(T), 2 - e) * f(np.cos(F), 2 - e), f(np.sin(T), 2 - e), f(np.cos(T), 2 - e) * f(np.sin(F), 2 - e)], -1).reshape(-1, 3)
    s = np.array(size) / 2
    p, n = u * s, n / s
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    t = facing(p, n, grid(a, b, True))
    if rot is not None:
        p, n = p @ rot.T, n @ rot.T
    m.add(p + np.array(at), n, t, kind, uv)


def tube(m, pts, r, seg, kind, uv, ends=False):
    pts = np.array(pts, float)
    p, n = [], []
    for i, q in enumerate(pts):
        d = pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]
        d /= np.linalg.norm(d)
        a = np.cross(d, [0, 1, 0] if abs(d[1]) < .9 else [1, 0, 0]); a /= np.linalg.norm(a)
        b = np.cross(d, a)
        R = r[i] if hasattr(r, '__len__') else r
        for j in range(seg):
            w = j / seg * 2 * np.pi
            e = a * np.cos(w) + b * np.sin(w)
            p.append(q + e * R); n.append(e)
    m.add(p, n, facing(p, n, grid(len(pts), seg, True)), kind, uv)


# Albedo of the finishes, as linear grey.
RUBBER, ALLOY, DARK, CHROME = (.018, .93), (.46, .30), (.03, .50), (.62, .14)
enc = lambda g, r: (.5 + .5 * np.sqrt(g), r)
plain = lambda g, r: (np.sqrt(g), r)


def wheel(car, x, z, level):
    """A tyre and rim on the left side, standing on the ground at z."""
    m = Mesh(); R, rim, w = car.radius, car.rim, car.tyre
    o = x + w / 2      # outer face
    c = (0, R, z)
    style, count = car.wheel_style
    tr = enc(*RUBBER); al = enc(*ALLOY); dk = enc(*DARK)
    if level == 2:
        lathe(m, [(o - w, R * .97, 0, 1), (o - .01, R, .3, 1), (o, rim * 1.02, 1, .1)], 8, 3, tr, c)
        lathe(m, [(o - .004, rim * 1.02, 1, 0), (o - .006, .01, 1, 0)], 8, 3, enc(.14, .45), c)
        return m
    if level == 1:
        s = 14
        lathe(m, [(o - w, R * .96, -.4, 1), (o - .02, R, .35, 1), (o - .002, R * .9, 1, .5), (o - .004, rim, 1, 0)], s, 3, tr, c)
        lathe(m, [(o - .03, rim, 0, -1), (o - .05, .02, 1, 0)], s, 3, enc(.035, .5), c)
    else:
        s = 32
        # The uv of the tyre carries its own profile: u below .5 selects it.
        prof = [(o - w + .012, rim * 1.0, -1, -.2), (o - w, R * .86, -1, .15), (o - w + .012, R * .965, -.6, .8), (o - w + .035, R, -.12, 1),
                (o - .035, R, .12, 1), (o - .012, R * .965, .6, .8), (o, R * .86, 1, .15), (o - .006, (R * .86 + rim) / 2, 1, -.05), (o - .014, rim * 1.005, .8, -.6)]
        k = len(prof)
        lathe(m, [q + ((.02 + .44 * i / (k - 1)), 0.) for i, q in enumerate(prof)], s, 3, None, c)
        # Barrel, lip, disc and hub.
        lathe(m, [(o - .012, rim * 1.005, 1, 0), (o - .006, rim * .965, .8, -.5), (o - .03, rim * .935, .1, -1), (o - w + .03, rim * .90, 0, -1)], s, 3, al, c)
        lathe(m, [(o - .075, rim * .74, 1, .1), (o - .075, rim * .36, 1, 0), (o - .05, rim * .30, .4, 1), (o - .048, .02, 1, 0)], 20, 3, enc(.30, .28), c)
        lathe(m, [(o - .105, rim * .93, 1, 0), (o - .105, rim * .72, 1, 0)], 16, 3, enc(.012, .9), c)
    face = o - .016
    if style == 'cover':
        # A flush disc with slots, as fitted to small electric cars.
        if level == 0:
            lathe(m, [(face - .002, rim * .95, 1, .3), (face + .004, rim * .6, 1, .1), (face + .006, .004, 1, 0)], 24, 3, al, c)
        else:
            lathe(m, [(face, rim * .95, 1, .2), (face + .004, .01, 1, 0)], 10, 3, al, c)
        for i in range(count):
            a = i / count * 2 * np.pi
            bar(m, face + .007, rim * .56, rim * .88, a, rim * .07, rim * .12, c, enc(.015, .6), 0)
        return m
    for i in range(count):
        a = (i + .5) / count * 2 * np.pi
        if style == 'pair':
            for d in (-.16, .16):
                bar(m, face, rim * .12, rim * .96, a + d * .55, rim * .075, rim * .055, c, al, .018 if level == 0 else 0, twist=d * .5)
        elif style == 'turbine':
            bar(m, face, rim * .14, rim * .96, a, rim * .10, rim * .20, c, al, .02 if level == 0 else 0, twist=.28)
        else:
            bar(m, face, rim * .12, rim * .96, a, rim * .115, rim * (.10 if count > 6 else .17), c, al, .02 if level == 0 else 0)
    if level == 0:
        lathe(m, [(face - .01, rim * .24, .3, 1), (face + .004, rim * .2, 1, .4), (face + .005, .003, 1, 0)], 14, 3, al, c)
        for i in range(5):
            a = (i + .5) / 5 * 2 * np.pi
            q = (face + .004, c[1] + rim * .15 * np.cos(a), z + rim * .15 * np.sin(a))
            lathe(m, [(q[0], .009, .4, 1), (q[0] + .001, .001, 1, 0)], 6, 3, enc(.05, .5), (0, q[1], q[2]))
    return m


def bar(m, x, r0, r1, a, w0, w1, c, uv, depth, twist=0.):
    """One spoke: a ridged wedge from hub to rim."""
    p, n = [], []
    for r, w, t in ((r0, w0, 0), (r1, w1, twist)):
        d = np.array([0, np.cos(a + t), np.sin(a + t)]); e = np.array([0, -np.sin(a + t), np.cos(a + t)])
        o = np.array([x - (.010 if r == r0 else 0), 0, 0])
        for s, nx in ((-1, .55), (1, .55)):
            p.append(o + d * r + e * w / 2 * s); n.append(np.array([1, 0, 0]) * nx + e * s * (.45 if depth else 0) + d * 0)
    t = [(0, 1, 2), (1, 3, 2)]
    if depth:
        for j, s in ((0, -1), (1, 1)):
            for q in (j, j + 2):
                e = (p[q] - p[q - j + (1 - j)]); e /= np.linalg.norm(e)
                k = len(p); p.append(p[q] * 1.); n.append(e + np.array([.15, 0, 0])); p.append(p[q] - np.array([depth, 0, 0])); n.append(e)
            k = len(p) - 4
            t += [(k, k + 1, k + 2), (k + 1, k + 3, k + 2)]
    p, n = np.array(p), np.array(n)
    m.add(p + np.array([0, c[1], c[2]]), n, facing(p, n, t), 3, uv)


def outside(car, y, z, hi=1.3):
    """x of the left skin at a height and station."""
    y, z = np.broadcast_arrays(np.asarray(y, float), np.asarray(z, float))
    lo, up = np.zeros(y.shape), np.full(y.shape, hi)
    for _ in range(24):
        m = (lo + up) / 2
        s = car.solid(m, y, z) < 0
        lo, up = np.where(s, m, lo), np.where(s, up, m)
    return lo


def fittings(car, level):
    """Wipers and plates, which exist once, then mirrors, handles and rails."""
    m = Mesh(); zc, yc = car.mirror
    left = Mesh()
    x = float(outside(car, yc + .02, zc - .05))
    tip = car.extent['x1']
    w = tip - x - .02
    size, at = (w, .125, .105), (tip - w / 2, yc + .065, zc - .02)
    if level == 0:
        blob(left, size, at, 5, plain(.1, .3), ry(-.12), (7, 12), .55)
        box(left, (w * .82, .095, .004), (at[0], at[1], at[2] - .052), 6, plain(.35, .05), ry(-.10))
        box(left, (.10, .025, .05), (x + .02, yc + .02, zc), 6, plain(.02, .5), rz(.3))
        for z, y in car.handles:
            hx = float(outside(car, y, z))
            if car.s.get('flush_handles'):
                box(left, (.006, .024, .17), (hx + .001, y, z), 5, plain(.1, .3), r=.3)
            else:
                box(left, (.008, .036, .10), (hx - .002, y - .002, z), 6, plain(.012, .6))
                blob(left, (.034, .027, .19), (hx + .013, y + .004, z), 5, plain(.1, .3), None, (5, 10), .55)
    else:
        box(left, size, at, 5, plain(.1, .3), r=.45)
    if level == 0:
        # Two blades rest along the foot of the screen.
        for x0, x1 in ((.52, .02), (-.04, -.50)):
            pts = []
            for t in np.linspace(0, 1, 5):
                xx = x0 + (x1 - x0) * t
                yy = car.windscreen[0] + .012 + .035 * t + .06 * xx * xx
                z = car.screen[0] - car.screen_bow * xx * xx - (yy - car.screen[1]) / np.tan(car.rake)
                pts.append((xx, yy + .014, z + .012))
            tube(m, pts, .006, 4, 6, plain(.01, .6))
    if car.s.get('rails'):
        for s in (1,):
            z0, z1 = car.tailgate[0] + .30, car.screen[0] - .95
            pts = []
            for z in np.linspace(z1, z0, 7 if level == 0 else 3):
                y = float(car.YR(z)) - .02; x = float(car.WC(y)) - .055
                e = min(1, 9 * min(z - z0 + .02, z1 - z + .02))
                pts.append((s * x, float(car.YR(z)) - car.crown * x * x + .004 + .026 * e, z))
            tube(left, pts, .013, 5 if level == 0 else 3, 6, plain(.05, .45))
    if car.s.get('taxi'):
        # A roof lamp that only the taxis unfold.
        z = .12; y = float(car.YR(z))
        if level == 0: blob(m, (.50, .125, .17), (0, y + .065, z), 9, plain(.8, .4), None, (5, 10), .35)
        else: box(m, (.48, .12, .15), (0, y + .06, z), 9, plain(.8, .4))
    for (y, lean), sg in zip(car.plates, (1, -1)):
        z = sg * (car.extent['z1'] if sg > 0 else -car.extent['z0'])
        lo, up = (0., 3.)
        for _ in range(24):
            q = (lo + up) / 2
            inside = min(car(np.array(0.), np.array(y + .07), np.array(sg * q)), car(np.array(0.), np.array(y - .07), np.array(sg * q)),
                         car(np.array(.18), np.array(y), np.array(sg * q))) < 0
            lo, up = (q, up) if inside else (lo, q)
        z = sg * (lo + .006)
        p = [(-.22 * sg, y - .07, z), (.22 * sg, y - .07, z), (.22 * sg, y + .07, z), (-.22 * sg, y + .07, z)]
        # Viewed from outside the characters run left to right.
        m.add(p, [(0, 0, sg)] * 4, facing(p, [(0, 0, sg)] * 4, [(0, 1, 2), (0, 2, 3)]), 4, [(0, 1), (1, 1), (1, 0), (0, 0)])
        if level == 0:
            box(m, (.455, .155, .006), (0, y, z - sg * .006), 6, plain(.02, .5))
    return m, left


def tuck(car, m, gap=.03):
    """Press anything that would pierce the skin back inside it."""
    for i, p in enumerate(m.p):
        for _ in range(3):
            f = car.solid(*p.T) + gap
            n = car.normal(*p.T)
            p = p - n * np.maximum(f, 0)[:, None]
        m.p[i] = p
    return m


def cabin(car):
    """Seats, dash, wheel, screen, door cards and floor behind clear glass."""
    m = Mesh(); zs, ys = car.seat
    cloth, trim, pale = plain(car.s.get('cloth', .035), .9), plain(.02, .8), plain(car.s.get('lining', .30), .95)
    half = float(car.WC(.95)) - .05
    sx = min(.37, half - .33)
    def seat(x, y, z, w=.50, h=.62, lean=.38):
        blob(m, (w, .17, .52), (x, y - .07, z + .05), 7, cloth, rx(.10), (5, 10), .45)
        blob(m, (w * .96, h, .15), (x, y + h * .44, z - .24 - h * .17), 7, cloth, rx(-lean), (6, 10), .45)
        blob(m, (.25, .17, .085), (x, y + h * .44 + h * .5 * np.cos(lean) + .09, z - .25 - h * .17 - h * .5 * np.sin(lean) - .02), 7, cloth, rx(-lean * .6), (6, 10), .7)
    for s in (1, -1):
        seat(s * sx, ys, zs)
    for zr in car.s.get('rows', [zs - .84]):
        if car.s.get('captain'):
            for s in (1, -1):
                seat(s * sx, ys + .03, zr)
        else:
            blob(m, (half * 1.86, .17, .50), (0, ys - .04, zr + .05), 7, cloth, rx(.08), (5, 12), .3)
            blob(m, (half * 1.86, .58, .15), (0, ys + .25, zr - .33), 7, cloth, rx(-.42), (5, 12), .3)
            for x in (-sx, 0, sx):
                blob(m, (.24, .13, .08), (x, ys + .58, zr - .47), 7, cloth, rx(-.3), (5, 10), .7)
    # Dash follows the foot of the screen.
    zd = car.screen[0] - .16
    top = car.screen[1] + .0
    prof = [(zd + .12, top - .02), (zd - .12, top + .005), (zd - .32, top - .02), (zd - .40, top - .09), (zd - .36, top - .24), (zd - .20, top - .42)]
    p, n = [], []
    for i, (z, y) in enumerate(prof):
        a, b = prof[max(i - 1, 0)], prof[min(i + 1, len(prof) - 1)]
        d = np.array([b[0] - a[0], b[1] - a[1]]); d /= np.linalg.norm(d)
        for x in np.linspace(-1, 1, 7):
            p.append((x * (half - .02), y - .0 * abs(x), z - car.screen_bow * .6 * (x * half) ** 2)); n.append((0, -d[0], d[1]))
    n = np.array(n)
    if n[0][1] < 0:
        n = -n
    m.add(p, n, facing(p, n, grid(len(prof), 7)), 7, trim)
    box(m, (.28, .17, .012), (0, top + .035, zd - .37), 7, plain(.004, .15), rx(-.12))
    box(m, (.24, .07, .03), (sx, top + .015, zd - .30), 7, plain(.006, .2), rx(-.3))
    # Steering wheel: rim, boss and spokes.
    c = np.array([sx, top - .09, zd - .50]); R = rx(-.45)
    a = np.linspace(0, 2 * np.pi, 19)
    tube(m, [c + R @ np.array([.18 * np.cos(t), .18 * np.sin(t), 0]) for t in a], .014, 5, 7, trim)
    box(m, (.14, .09, .04), c, 7, trim, R)
    box(m, (.34, .03, .015), c + R @ np.array([0, .01, .0]), 7, plain(.06, .5), R)
    box(m, (.21, .26, .95), (0, ys - .13, zs + .12), 7, trim, r=.2)
    # Floor, lining and door cards close the view.
    z0, z1 = car.tailgate[0] + .10, car.screen[0] - .1
    def sheet(pts, nrm, uv):
        m.add(pts, [nrm] * 4, facing(pts, [nrm] * 4, [(0, 1, 2), (0, 2, 3)]), 7, uv)
    fy = ys - .22
    sheet([(-half, fy, z0), (half, fy, z0), (half, fy, z1), (-half, fy, z1)], (0, 1, 0), plain(.012, .95))
    # Behind the rear seat: parcel shelf or boot wall.
    zb = min(car.s.get('rows', [zs - .84])) - .50
    sheet([(-half, ys + .36, zb), (half, ys + .36, zb), (half, ys + .36, z0 - .1), (-half, ys + .36, z0 - .1)], (0, 1, 0), plain(.02, .95))
    zz = np.linspace(z0 + .05, z1 + .02, 9)
    for s in (1, -1):
        p, n = [], []
        for y in (fy, .68, float(car.dlo[0][1]) - .02, ):
            for z in zz:
                x = min(float(outside(car, y, z)) - .05, half + .06) - (.05 if y < .7 else .0)
                p.append((s * x, y, z)); n.append((-s, .25, 0))
        m.add(p, n, facing(p, n, grid(3, 9)), 7, plain(.03, .9))
    # Roof lining, a hand below the skin.
    zz = np.linspace(-2.5, 1.6, 300); deep = car.solid(zz * 0, car.YR(zz) - .05, zz) < -.045
    zr = np.linspace(zz[deep].min(), zz[deep].max(), 6)
    p, n = [], []
    for z in zr:
        y = float(car.YR(z)) - .05
        w = float(car.WC(y)) - .05
        for x in np.linspace(-1, 1, 5):
            p.append((x * w, y - car.crown * (x * w) ** 2 - .05 * abs(x) ** 3, z)); n.append((0, -1, 0))
    m.add(p, n, facing(p, n, grid(6, 5)), 7, pale)
    return tuck(car, m)


def driver(car):
    """A seated adult with both hands on the wheel. uv.x picks the finish."""
    m = Mesh(); zs, ys = car.seat
    half = float(car.WC(.95)) - .05
    sx = min(.37, half - .33)
    zd, top = car.screen[0] - .16, car.screen[1]
    SKIN, HAIR, SHIRT, LEG = (.1, .5), (.3, .5), (.6, .5), (.9, .5)
    hy = ys + .70
    if hy + .13 > float(car.YR(zs - .15)) - .05:
        hy = float(car.YR(zs - .15)) - .19
    zt = zs - .20
    blob(m, (.40, .56, .23), (sx, (ys + hy) / 2 - .05, zt), 8, SHIRT, rx(-.22), (7, 12), .75)
    blob(m, (.155, .225, .19), (sx, hy + .01, zt - .02), 8, SKIN, None, (8, 12), .95)
    blob(m, (.175, .18, .205), (sx, hy + .065, zt - .038), 8, HAIR, rx(.25), (7, 12), .95)
    tube(m, [(sx, hy - .17, zt - .05), (sx, hy - .07, zt - .03)], .055, 8, 8, SKIN)
    c = np.array([sx, top - .09, zd - .50])
    for s in (1, -1):
        sh = np.array([sx + s * .19, hy - .26, zt - .02]); ha = c + np.array([s * .165, .07, -.03])
        el = (sh + ha) / 2 + np.array([s * .07, -.13, -.02])
        tube(m, [sh, el], [.060, .045], 8, 8, SHIRT); tube(m, [el, ha], [.042, .030], 8, 8, SKIN)
        blob(m, (.08, .08, .09), ha, 8, SKIN, None, (5, 8), .9)
        tube(m, [(sx + s * .10, ys + .06, zs - .05), (sx + s * .14, ys + .11, zs + .38)], [.085, .07], 8, 8, LEG)
    return m
