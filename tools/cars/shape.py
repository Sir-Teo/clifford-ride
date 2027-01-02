"""Car bodies as implicit solids.

A body is the smooth intersection of a side profile, a plan and a section,
with a cabin blended on top and wheel arches cut out. Everything is in
metres: x towards the left door, y up from the tyre contact, z to the nose.
Shapes are generic. They follow the proportions of a class of vehicle and
no maker's design.
"""
import numpy as np
from scipy.interpolate import PchipInterpolator


class Curve:
    """A smooth curve through points, tabulated for quick lookup."""
    def __init__(self, pts, n=2048):
        pts = sorted(pts)
        a = np.array([p[0] for p in pts], float)
        b = np.array([p[1] for p in pts], float)
        self.x = np.linspace(a[0], a[-1], n)
        self.y = PchipInterpolator(a, b)(self.x)
        self.d = np.gradient(self.y, self.x)
        self.lo, self.hi = a[0], a[-1]

    def __call__(self, t):
        return np.interp(t, self.x, self.y)

    def slope(self, t):
        return np.interp(t, self.x, self.d)


def smax(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.maximum(a, b) + h * h * k * .25


def smin(a, b, k):
    return -smax(-a, -b, k)


def step(a, b, t):
    t = np.clip((t - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def poly(pts, u, v, r=0.):
    """Signed distance to a closed polygon, negative inside, corners rounded."""
    P = np.array(pts, float)
    d = np.full(np.broadcast(u, v).shape, 1e9)
    s = np.ones(d.shape)
    n = len(P)
    for i in range(n):
        a, b = P[i], P[i - 1]
        e = b - a
        wx, wy = u - a[0], v - a[1]
        t = np.clip((wx * e[0] + wy * e[1]) / (e @ e), 0, 1)
        dx, dy = wx - e[0] * t, wy - e[1] * t
        d = np.minimum(d, dx * dx + dy * dy)
        c1, c2 = v >= a[1], v < b[1]
        c3 = e[0] * wy > e[1] * wx
        flip = (c1 & c2 & c3) | (~c1 & ~c2 & ~c3)
        s = np.where(flip, -s, s)
    d = s * np.sqrt(d)
    return d if not r else d  # rounding is applied by shrink()


def shrink(pts, r):
    """Inset a convex-ish polygon by r, so poly(...)-r has round corners."""
    P = np.array(pts, float)
    n = len(P)
    area = .5 * sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(n))
    sg = 1 if area > 0 else -1
    out = []
    for i in range(n):
        p0, p1, p2 = P[i - 1], P[i], P[(i + 1) % n]
        a = (p1 - p0) / np.linalg.norm(p1 - p0)
        b = (p2 - p1) / np.linalg.norm(p2 - p1)
        na, nb = sg * np.array([-a[1], a[0]]), sg * np.array([-b[1], b[0]])
        m = na + nb
        m /= max(.35, 1 + na @ nb)
        out.append(p1 + m * r)
    return out


def rpoly(pts, u, v, r):
    return poly(shrink(pts, r), u, v) - r


class Car:
    def __init__(self, **s):
        self.__dict__.update(s)
        self.s = s
        C = Curve
        self.W, self.S = C(s['plan']), C(s['section'])
        self.NF, self.NR = C(s['nose']), C(s['stern'])
        self.YT, self.YB = C(s['top']), C(s['under'])
        self.YR, self.WC = C(s['roof']), C(s['glass_section'])
        self.PC = C(s.get('glass_plan', [(-3, 0), (3, 0)]))
        self.wheels = [(s['front'], s['radius']), (-s['rear'], s['radius'])]
        self.lines = [(C(l['y']), l) for l in s.get('creases', [])]
        # A convex car has its pillars on the lines between screen and doors.
        self.rake, self.tail = np.radians(s['screen'][2]), np.radians(s['tailgate'][2])

    def half(self, y, z):
        """Half-width of the lower body, with its pressed lines."""
        w = self.W(z) - self.S(y)
        for c, l in self.lines:
            t = (y - c(z)) / np.where(y > c(z), l.get('up', .05), l.get('down', .12))
            fade = step(l['z'][0], l['z'][0] + l.get('fade', .35), z) * (1 - step(l['z'][1] - l.get('fade', .35), l['z'][1], z))
            w = w + l['a'] * fade * np.maximum(1 - np.abs(t), 0) ** 2
        R = self.arch
        for zw, r in self.wheels:
            q = np.hypot(y - r, z - zw)
            w = w + self.flare * np.clip(1 - (q - R) / self.flare_w, 0, 1) ** 2 * (q > R * .8)
        return w

    def screen_plane(self, x, y, z):
        zc, yc, _ = self.screen
        return (z - zc + self.screen_bow * x * x) * np.sin(self.rake) + (y - yc) * np.cos(self.rake)

    def tail_plane(self, x, y, z):
        zt, yt, _ = self.tailgate
        return (zt - z + self.tail_bow * x * x) * np.sin(self.tail) + (y - yt) * np.cos(self.tail)

    def cabin(self, x, y, z):
        side = np.abs(x) - self.WC(y) - self.PC(z)
        roof = (y - self.YR(z) + self.crown * x * x) / np.sqrt(1 + self.YR.slope(z) ** 2)
        f = smax(side, roof, self.k_rail)
        f = smax(f, self.screen_plane(x, y, z), self.k_screen)
        f = smax(f, self.tail_plane(x, y, z), self.k_tail)
        return np.maximum(f, self.s.get('cabin_floor', self.YT(z) - .10) - y)

    def relief(self, x, y, front):
        d = 0.
        for p in self.s.get('front_relief' if front else 'rear_relief', []):
            d = d + p['d'] * step(.0, p.get('w', max(.02, p['d'])), -rpoly(p['pts'], np.abs(x), y, p.get('r', .02)))
        return d

    def body(self, x, y, z):
        ax = np.abs(x)
        side = ax - self.half(y, z)
        u = ax / .9
        front = z - self.NF(y) + self.bow[0] * u ** self.bow[1] + self.relief(x, y, True)
        rear = -z - self.NR(y) + self.bow_rear[0] * u ** self.bow_rear[1] + self.relief(x, y, False)
        slope = self.YT.slope(z)
        top = y - self.YT(z) + self.bonnet_crown * x * x
        if 'bonnet_rib' in self.s:
            xr, a, w = self.bonnet_rib
            top = top - a * np.exp(-((ax - xr - .05 * (1.6 - z)) / w) ** 2) * step(.75, 1.1, z)
        top = top / np.sqrt(1 + slope * slope)
        f = smax(side, front, self.k_front)
        f = smax(f, rear, self.k_rear)
        f = smax(f, top, self.k_top)
        return smax(f, self.YB(z) - y, .05)

    def solid(self, x, y, z):
        return smin(self.body(x, y, z), self.cabin(x, y, z), self.k_belt)

    def __call__(self, x, y, z):
        f = self.solid(x, y, z)
        for zw, r in self.wheels:
            q = np.hypot(y - r, z - zw)
            f = np.maximum(f, np.minimum(self.arch - q, np.abs(x) - self.well))
        return f

    def normal(self, x, y, z, h=.0035):
        f = self.solid
        g = np.stack([f(x + h, y, z) - f(x - h, y, z),
                      f(x, y + h, z) - f(x, y - h, z),
                      f(x, y, z + h) - f(x, y, z - h)], -1)
        return g / np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-9)

    # Finishes, as distances that are positive inside.
    def bonnet_foot(self):
        """The bonnet's side seam runs into the headlamp and ends inside it."""
        bx, foot = self.s['bonnet'][0], self.s['bonnet'][3]
        P = self.s['headlamp']; ys = []
        for (x0, y0), (x1, y1) in zip(P, [*P[1:], P[0]]):
            if min(x0, x1) <= bx <= max(x0, x1) and x0 != x1:
                ys.append(y0 + (y1 - y0) * (bx - x0) / (x1 - x0))
        return max(foot, (min(ys) + max(ys)) / 2) if ys else foot

    def finishes(self, x, y, z):
        ax = np.abs(x)
        wc = self.WC(y) + self.PC(z)
        s = self.s
        mid = .5 * (self.screen[0] + self.tailgate[0])
        y0, y1, pillar = s['windscreen']
        ws = np.minimum(np.minimum(wc - pillar - ax, y - y0 - .06 * x * x), np.minimum(y1 - .05 * x * x - y, z - mid))
        y0, y1, pillar = s['rear_glass']
        rw = np.minimum(np.minimum(wc - pillar - ax, y - y0 - .02 * x * x), np.minimum(y1 - .06 * x * x - y, mid - z))
        dlo = -rpoly(s['dlo'], z, y, s.get('dlo_r', .03))
        dlo = np.minimum(dlo, ax - wc + .10)
        side = dlo.copy()
        for zb, w, lean in s['posts']:
            side = np.minimum(side, np.abs(z - zb - lean * (y - 1)) - w)
        glass = np.maximum(np.maximum(ws, rw), side)
        trim = np.maximum(dlo + s.get('dlo_edge', .016), np.maximum(ws, rw) + .012)
        if s.get('black_roof'):
            trim = np.maximum(trim, y - self.YR(z) + s['black_roof'])
        if 'cladding' in s:
            h, lip = s['cladding']
            trim = np.maximum(trim, h - y)
            for zw, r in self.wheels:
                trim = np.maximum(trim, self.arch + lip - np.hypot(y - r, z - zw))
        else:
            trim = np.maximum(trim, s.get('sill', .2) - y)
        for p in s.get('front_black', []):
            trim = np.maximum(trim, np.minimum(.006 - rpoly(p['pts'], ax, y, p.get('r', .02)), z - 1.2))
        for p in s.get('rear_black', []):
            trim = np.maximum(trim, np.minimum(-rpoly(p['pts'], ax, y, p.get('r', .02)), -1.2 - z))
        lamp = np.minimum(-rpoly(s['headlamp'], ax, y, s.get('lamp_r', .02)), z - s['lamp_reach'][0])
        lamp = np.maximum(lamp, np.minimum(-rpoly(s['taillamp'], ax, y, s.get('tail_r', .02)), -s['lamp_reach'][1] - z))
        sidey = ax - wc + .25
        a = np.minimum(-rpoly(s['front_door'], z, y, .05), sidey)
        bonnet = np.minimum(np.minimum(s['bonnet'][0] - ax - .0 * z, z - s['bonnet'][1] - .10 * x * x),
                            np.minimum(s['bonnet'][2] - .12 * x * x * 2 - z, y - self.bonnet_foot()))
        a = np.maximum(a, bonnet)
        t = s['tail_lid']
        lid = np.minimum(np.minimum(t[0] - ax, t[1] - z + .0 * ax), y - t[2])
        a = np.maximum(a, lid)
        if 'flap' in s:
            a = np.maximum(a, np.minimum(-rpoly(s['flap'], z, y, .03), x))
        b = np.minimum(-rpoly(s['rear_door'], z, y, .05), sidey) if 'rear_door' in s else a * 0 - 1
        for sg, zz, yy, lean in ((1, *s['bumpers'][0]), (-1, *s['bumpers'][1])):
            yy = min(yy, min(q[1] for q in s['headlamp' if sg > 0 else 'taillamp']) - .025)
            # The bumper skins meet the wings at the arch and run under the lamps.
            b = np.maximum(b, np.minimum(sg * z - zz - lean * (y - .5), yy + .0 * ax - y))
        return glass, trim, lamp, a, b
