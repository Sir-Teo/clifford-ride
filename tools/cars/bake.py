"""Bakes each body's shading and finishes, and cuts its meshes."""
import numpy as np
from scipy.ndimage import distance_transform_edt
from shape import Car, step

TEXEL = .0100
PAD = 5


def views(car):
    """Plan, flank and both ends of the left half, in metres."""
    a = car.extent
    return dict(side=(2, 1, a['z0'], a['z1'], a['y0'], a['y1']), top=(2, 0, a['z0'], a['z1'], 0, a['x1']),
                nose=(0, 1, 0, a['x1'], a['y0'], a['y1']), tail=(0, 1, 0, a['x1'], a['y0'], a['y1']))


def volume(car, h=.0125):
    a = car.extent
    x = np.arange(-2 * h, a['x1'] + .03, h)
    y = np.arange(a['y0'] - .04, a['y1'] + .04, h)
    z = np.arange(a['z0'] - .04, a['z1'] + .04, h)
    f = np.empty((len(x), len(y), len(z)), np.float32)
    for i, v in enumerate(x):  # a slice at a time keeps memory small
        f[i] = car.solid(v, y[:, None], z[None, :])
    return f, x, y, z


def cast(car, vol, name):
    f, x, y, z = vol
    u, v, u0, u1, v0, v1 = views(car)[name]
    w, h = int(round((u1 - u0) / TEXEL)), int(round((v1 - v0) / TEXEL))
    U = u0 + (np.arange(w) + .5) / w * (u1 - u0)
    V = v0 + (np.arange(h) + .5) / h * (v1 - v0)
    V, U = np.meshgrid(V, U, indexing='ij')
    axis = {'side': 0, 'top': 1, 'nose': 2, 'tail': 2}[name]
    line = [x, y, z][axis]
    sign = -1 if name == 'tail' else 1
    P = [None] * 3
    P[u], P[v] = U, V
    inside = np.moveaxis(f, axis, -1) < 0
    others = [i for i in range(3) if i != axis]
    idx = [np.clip(np.round((P[o] - [x, y, z][o][0]) / (x[1] - x[0])).astype(int), 0, f.shape[o] - 1) for o in others]
    col = inside[idx[0], idx[1]]
    hit = col.any(-1)
    k = (col.shape[-1] - 1 - np.argmax(col[..., ::-1], -1)) if sign > 0 else np.argmax(col, -1)
    lo = line[k] - sign * .02      # inside
    hi = line[k] + sign * .03      # outside
    for _ in range(14):
        m = (lo + hi) / 2
        P[axis] = m
        v_ = car.solid(*P) < 0
        lo, hi = np.where(v_, m, lo), np.where(v_, hi, m)
    P[axis] = (lo + hi) / 2
    return P, hit


def shelter(car, P, n):
    ao = np.ones(P[0].shape)
    for d, w in ((.03, .30), (.09, .26), (.22, .24), (.45, .2)):
        q = [P[i] + n[..., i] * d for i in range(3)]
        ao -= w * np.clip(1 - np.minimum(car(*q), np.maximum(q[1], 0) + .02) / d, 0, 1)
    return np.clip(ao, 0, 1)


def fold(v):
    return 1 - np.abs(v * 8 % 2 - 1)


def fill(img, hit):
    i = distance_transform_edt(~hit, return_distances=False, return_indices=True)
    return img[i[0], i[1]]


def bake(car, vol):
    """Two RGBA tiles per car: shading and finishes."""
    parts = {}
    for name in ('side', 'top', 'nose', 'tail'):
        P, hit = cast(car, vol, name)
        n = car.normal(*P)
        pair = dict(side=(1, 2), top=(0, 2), nose=(0, 1), tail=(0, 1))[name]
        g, t, l, a, b = car.finishes(*P)
        code = lambda d: np.clip(.5 + d / .08, 0, 1)
        # Eight bits leave steps in a slow curve, where a reflection would
        # show them. A folded copy at sixteen times the slope fills them in.
        # The bumper cuts run below the lamps, so the lamps share their channel.
        c = [n[..., i] * .5 + .5 for i in pair]
        A = np.stack(c, -1); A = np.concatenate([A, fold(A)], -1)
        B = np.stack([code(g), code(a), code(np.maximum(b, l)), code(t)], -1)
        parts[name] = (fill(A, hit), fill(B, hit), P, n, hit)
    return parts
