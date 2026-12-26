"""Bake the existing Rocketbox data into static binary packs, preserving model order.

Run with Python 3.8+ after changing tools/people.json. No external packages.
The original model licence is in models/ROCKETBOX-LICENSE.txt.
"""
import argparse
import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
# These six models are also used on touch devices. Keep the mix of adults and children.
BASE = {"female_adult_02", "female_adult_05", "male_adult_01",
        "male_adult_06", "male_adult_09", "male_child_01"}


def bake(source):
    pack = json.loads(source)
    header = pack["head"]
    data = base64.b64decode(pack["data"], validate=True)
    parts = [bytearray(), bytearray()]
    if not BASE <= {person["name"] for person in header["who"]}:
        raise ValueError("Update the base avatar list to match the source")

    for person in header["who"]:
        section = person["part"] = int(person["name"] not in BASE)
        output = parts[section]

        def copy(span, stride):
            start, count = span
            end = start + stride * count
            if start < 0 or end > len(data) or count <= 0:
                raise ValueError(f"Invalid data span in {person['name']}")
            output.extend(bytes(-len(output) % 4))
            span[0] = len(output)
            output.extend(data[start:end])

        geometry = person["geo"]
        for field, stride in (("p", 2), ("nn", 1), ("u", 2)):
            copy(geometry[field], stride)
        for lod in geometry["lod"]:
            copy(lod, 2 if geometry["n"] < 65536 else 4)
        copy(person["j"], 1)
        copy(person["w"], 1)
        copy(person["anim"], 2)

    header["sizes"] = list(map(len, parts))
    return {
        "people-base.bin": parts[0],
        "people-extra.bin": parts[1],
        "people-index.json": json.dumps(header, separators=(",", ":")).encode(),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check the shipped files without writing")
    args = parser.parse_args()
    for name, contents in bake((ROOT / "tools/people.json").read_bytes()).items():
        path = ROOT / "models" / name
        if args.check:
            if not path.exists() or path.read_bytes() != contents:
                raise SystemExit(f"Outdated avatar pack: {name}. Run python3 tools/pack_people.py.")
        else:
            path.write_bytes(contents)
        print(f"{name}: {len(contents):,} bytes")
