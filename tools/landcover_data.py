"""Generate the 40 m ground cover grid for the plain beyond Qifu."""

import argparse
import base64
from io import BytesIO
import math
from pathlib import Path
from urllib.request import Request, urlopen
import zlib

import numpy as np
from PIL.TiffImagePlugin import ImageFileDirectory_v2


# Same local coordinates as prep.py and ridge_data.py, increasing east and south.
LAT, LON = 22.9652, 113.3230
SIZE, STEP, SUB = 512, 40, 4
CODES = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 100]
URL = ("https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/"
       "ESA_WorldCover_10m_2021_v200_N21E111_Map.tif")


def fetch(cache, start, end):
    """Cache only the GeoTIFF header and the required runs of compressed tiles."""
    path = cache / f"N21E111-v200-{start}-{end}.bin"
    if not path.exists():
        request = Request(URL, headers={"Range": f"bytes={start}-{end-1}"})
        with urlopen(request, timeout=30) as response:
            expected = f"bytes {start}-{end-1}/"
            if not response.headers.get("Content-Range", "").startswith(expected):
                raise ValueError(f"Expected byte range {expected}")
            payload = response.read()
        if len(payload) != end - start:
            raise ValueError("Incomplete ESA WorldCover tile range")
        path.write_bytes(payload)
    return path.read_bytes()


def sample(cache):
    # Read the full-resolution TIFF directory alone. The full image is 1.3 Gpx.
    header = BytesIO(fetch(cache, 0, 32768))
    tags = ImageFileDirectory_v2(header.read(8))
    header.seek(tags.next)
    tags.load(header)
    if (tags[256], tags[257], tags[258], tags[259], tags[317]) != (36000, 36000, (8,), 8, 1):
        raise ValueError("Expected the 8-bit DEFLATE WorldCover 2021 grid")
    dx, dy, _ = tags[33550]
    _, _, _, west, north, _ = tags[33922]
    # Sample the owner of each 10 m subcell centre. WorldCover pixels represent
    # areas in geographic coordinates and have slightly different X and Y spans.
    m = (np.arange(SIZE * SUB) + .5 - SIZE * SUB / 2) * (STEP / SUB)
    x = np.floor((LON + m / (111320 * math.cos(math.radians(LAT))) - west) / dx).astype(int)
    z = np.floor((north - LAT + m / 110750) / dy).astype(int)
    tw, th = tags[322], tags[323]
    offsets, lengths = tags[324], tags[325]
    stride = math.ceil(tags[256] / tw)
    left, right = x[0] // tw, x[-1] // tw
    top, bottom = z[0] // th, z[-1] // th
    grid = np.empty(((bottom - top + 1) * th, (right - left + 1) * tw), dtype=np.uint8)
    for j in range(top, bottom + 1):
        first, last = j * stride + left, j * stride + right
        base = offsets[first]
        row = fetch(cache, base, offsets[last] + lengths[last])
        for k in range(first, last + 1):
            a = offsets[k] - base
            block = zlib.decompress(row[a:a + lengths[k]])
            r, c = (j - top) * th, (k - first) * tw
            grid[r:r + th, c:c + tw] = np.frombuffer(block, dtype=np.uint8).reshape(th, tw)
    return grid[np.ix_(z - top * th, x - left * tw)]


def generate(cache):
    values = sample(cache)
    if not np.isin(values, CODES[1:]).all():
        raise ValueError("Missing or unknown WorldCover class in the sample area")
    # A tied vote goes to the lower ESA code. Pack the western cell first.
    blocks = values.reshape(SIZE, SUB, SIZE, SUB)
    votes = np.stack([(blocks == code).sum(axis=(1, 3)) for code in CODES])
    indices = np.argmax(votes, axis=0).astype(np.uint8)
    packed = (indices[:, ::2] << 4) | indices[:, 1::2]
    data = base64.b64encode(packed.tobytes()).decode("ascii")
    yield "// © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium"
    yield "// CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · https://esa-worldcover.org"
    yield "// Reprojected and reduced to 40 m by tools/landcover_data.py. See docs/ridges.md."
    yield f"export const coverCodes=[{','.join(map(str, CODES))}];"
    yield f"export const coverBase64='{data}';"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path, help="Cache directory for WorldCover GeoTIFF byte ranges")
    parser.add_argument("output", type=Path, help="Output module, normally data/landcover.js")
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    args.output.write_text("\n".join(generate(args.cache)) + "\n", encoding="utf-8")
