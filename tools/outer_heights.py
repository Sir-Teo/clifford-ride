"""Extract 2018 GHSL gross and net building heights for the 20 km square at Qifu."""

import argparse
import base64
import math
from pathlib import Path
from struct import unpack_from
from urllib.request import Request, urlopen
import zlib

import numpy as np


# Same east and south axes as prep.py. Source is World Mollweide, ESRI:54009.
LAT, LON = 22.9652, 113.3230
SIZE, STEP = 200, 100
URL = ("https://jrc-ghsl.s3.eu-central-1.amazonaws.com/ghs-built-h-{product}/"
       "r2023a/54009/100m/2018/GHS_BUILT_H_{code}_E2018_GLOBE_R2023A_54009_100_V1_0.tif")


def fetch(cache, code, start, stop):
    """Read a byte interval from the JRC cloud-optimised GeoTIFF."""
    path = cache / f"{code}-100-{start}-{stop}.bin"
    if not path.exists():
        url = URL.format(product=code.lower(), code=code)
        request = Request(url, headers={"Range": f"bytes={start}-{stop - 1}"})
        with urlopen(request, timeout=30) as response:
            expected = f"bytes {start}-{stop - 1}/"
            if not response.headers.get("Content-Range", "").startswith(expected):
                raise ValueError(f"Expected byte range {expected}")
            data = response.read()
        if len(data) != stop - start:
            raise ValueError(f"Incomplete GHSL range for {code}")
        path.write_bytes(data)
    return path.read_bytes()


def project():
    """Project each target cell centre to World Mollweide metres."""
    m = (np.arange(SIZE) + .5 - SIZE / 2) * STEP
    lon = np.radians(LON + m / (111320 * math.cos(math.radians(LAT))))
    lat = np.radians(LAT - m / 110750)
    # Solve 2t + sin(2t) = pi sin(latitude). The source sphere uses the
    # WGS84 semi-major axis. Easting depends on both longitude and latitude.
    t = lat.copy()
    for _ in range(5):
        t -= (2 * t + np.sin(2 * t) - np.pi * np.sin(lat)) / (2 + 2 * np.cos(2 * t))
    r = math.sqrt(2) * 6378137
    return (2 * r / np.pi) * np.outer(np.cos(t), lon), r * np.sin(t[:, None])


def directory(header):
    # The gross product is BigTIFF and the net product is classic TIFF.
    if header[:4] == b"II+\0":
        at = unpack_from("<Q", header, 8)[0]
        count = unpack_from("<Q", header, at)[0]
        start, step, fmt = at + 8, 20, "<HHQQ"
    elif header[:4] == b"II*\0":
        at = unpack_from("<I", header, 4)[0]
        count = unpack_from("<H", header, at)[0]
        start, step, fmt = at + 2, 12, "<HHII"
    else:
        raise ValueError("Expected a little-endian TIFF or BigTIFF")
    tags = {}
    for k in range(count):
        tag, typ, _, value = unpack_from(fmt, header, start + k * step)
        tags[tag] = typ, value
    if ([tags[k][1] for k in (256, 257, 258, 259, 277, 317, 339)]
            != [360820, 180000, 32, 8, 1, 1, 3] or b"World_Mollweide" not in header):
        raise ValueError("Expected the 100 m DEFLATE float32 World Mollweide grid")
    return tags


def sample(cache, code):
    header = fetch(cache, code, 0, 4096)
    tags = directory(header)
    dx, dy, _ = unpack_from("<3d", header, tags[33550][1])
    _, _, _, west, north, _ = unpack_from("<6d", header, tags[33922][1])
    if (dx, dy, west, north) != (100, 100, -18041000, 9000000):
        raise ValueError("Unexpected GHSL grid registration")
    east, up = project()
    col = np.floor((east - west) / dx).astype(int)
    row = np.floor((north - up) / dy).astype(int)
    tw, th = tags[322][1], tags[323][1]
    stride = math.ceil(tags[256][1] / tw)
    left, right = col.min() // tw, col.max() // tw
    top, bottom = row.min() // th, row.max() // th
    first, last = top * stride + left, bottom * stride + right

    def entries(tag):
        typ, base = tags[tag]
        size = {4: 4, 16: 8}[typ]
        raw = fetch(cache, code, base + first * size, base + (last + 1) * size)
        return np.frombuffer(raw, dtype=f"<u{size}").tolist()

    offsets, lengths = entries(324), entries(325)
    grid = np.empty(((bottom - top + 1) * th, (right - left + 1) * tw), dtype="<f4")
    for j in range(bottom - top + 1):
        a, b = j * stride, j * stride + right - left
        data = fetch(cache, code, offsets[a], offsets[b] + lengths[b])
        for k in range(a, b + 1):
            begin = offsets[k] - offsets[a]
            block = zlib.decompress(data[begin:begin + lengths[k]])
            r, c = j * th, (k - a) * tw
            grid[r:r + th, c:c + tw] = np.frombuffer(block, dtype="<f4").reshape(th, tw)
    return grid[row - top * th, col - left * tw]


def generate(cache):
    # Gross volume per square metre, then mean height over built area.
    heights = np.stack([sample(cache, code) for code in ("AGBH", "ANBH")], axis=-1)
    heights[~np.isfinite(heights)] = 0
    pairs = np.clip(np.rint(heights * [4, 2]), 0, 255).astype(np.uint8)
    data = base64.b64encode(pairs.tobytes()).decode("ascii")
    yield "// European Commission Joint Research Centre, GHS-BUILT-H R2023A (2018)."
    yield "// CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · https://registry.opendata.aws/ghs-built-h/"
    yield "// Reprojected and quantised by tools/outer_heights.py. See docs/ridges.md."
    yield f"export const outerHeights='{data}';"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path, help="Cache directory for GHSL byte ranges")
    parser.add_argument("output", type=Path, help="Output module, normally data/outer-heights.js")
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    args.output.write_text("\n".join(generate(args.cache)) + "\n", encoding="utf-8")
