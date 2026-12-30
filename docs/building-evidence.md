# Building outline and floor review · first pass

The [full replay](footprint-sources.md) supersedes the counts below. It explains all 5,785 game records and raises the review list to 186. These notes preserve the original 183 for comparison. The [district investigation](floor-review.md) checks newer evidence for the three groups.

[Download the evidence table](building-evidence.json) to trace an exported building back to a candidate OpenStreetMap way. This is a developer audit. The game never loads the table and no geometry or floor counts change.

Of 5,785 records in [the world export](../data/world.json), **1,772** uniquely match a closed OSM building way after alignment. Of these, 1,694 retain every original vertex and 78 omit intermediate ones. The remaining 4,013 records have no link under this test. They can include simplified or clipped outlines, multipolygons, generated homes and hand-built additions. Count each record once, even when it represents a single terrace unit or one block of a larger complex.

## Which floors need a second source?

Among the 1,772 matched outlines, 1,100 ways lack `building:levels`, 489 agree with the export and **183 differ**. All differences fall into three groups. The examples link to live way histories. Check the version recorded in the table.

| District | Records to review | Game floors | OSM levels | Example game index and way |
| --- | ---: | ---: | ---: | --- |
| 康怡居 | 157 | 6 | 4 | 950 · [1427835417](https://www.openstreetmap.org/way/1427835417/history) |
| 倚湖湾 | 14 | 30 | 33 | 1124 · [1427849581](https://www.openstreetmap.org/way/1427849581/history) |
| 天湖居 | 12 | 17 | 18 | 1142 · [1427855994](https://www.openstreetmap.org/way/1427855994/history) |

Start with 康怡居. A single district rule accounts for 157 discrepancies. [The generator](../tools/prep.py) applies district overrides, and [the project notes](model-notes.md#what-is-real) cite sales records. This comparison does not independently verify those records or the OSM tags. None of the 1,939 complete closed building ways in these extracts carries a `height` tag. Matching numbers alone cannot establish measured height.

Before changing a district rule, check multiple identifiable blocks against dated, permitted street-level photographs or published plans. Record the source, date, reuse terms, building identifier, visible storeys and unresolved podium, roof or basement questions. Follow the [OSM level-count convention](https://wiki.openstreetmap.org/wiki/Key:building:levels) when comparing. Keep ambiguous counts unresolved and review exceptions individually. Do not copy the game’s estimates into OSM.

### What a second source changes

Listings can help pick the next building to inspect. These pages give district names without tying a listing to a specific outline. Several ads on one platform can share an upstream record. A stated total can include a podium or exclude a service floor.

- **康怡居** · A [six-storey listing](https://fangchan.toutiao.com/ershoufang/gz-7561764104621588518.html) supports keeping six as a plausible game estimate. Check whether the 157 outlines represent apartments, stair sections or whole buildings before counting homes.
- **倚湖湾** · [One listing](https://m.xflapp.com/ershoufang/gz-6950157912123670792.html) and [another](https://m.xflapp.com/ershoufang/gz-7206587383679025411.html) report 33, consistent with the map tags. [A third](https://m.xflapp.com/ershoufang/gz-7107127702498312479.html) reports five. Identify the tower, its base and the visible residential floors before replacing 30.
- **天湖居** · [Two](https://m.xflapp.com/ershoufang/gz-7584076341558181951.html) [listings](https://m.xflapp.com/ershoufang/gz-7699405667735437352.html) report 17, matching the game. A one-level difference is small enough for a counting convention to matter.

Treat the links as leads. They can expire. No photos, floor plans, personal details or commercial datasets are bundled. [GlobalBuildingAtlas](https://github.com/zhu-xlab/GlobalBuildingAtlas#license-notice) separates ODbL polygons from its CC BY-NC height and LoD1 products. A predicted height does not determine the number of storeys. No atlas data is included.

### Inspect a district

Run `python3 -B tools/building_review.py review.html` and open the generated file. Select a district, pick a highlighted building or use the previous and next controls. The map shows the exported game footprints in their adjusted positions. The record links to the source way history and reports any alignment offset. The HTML works offline except for external links. The current generator writes the 186 conflicts to a CSV with the same stem and the full inventory to a second CSV ending in `-all.csv`.

## Reading and reproducing the evidence

Each array in `rows` follows `columns`. Building and zone indices are zero-based in the pinned world export. The zone is a review aid from the exported outline centroid, with null for no unique zone. The way ID and version refer to the comparison snapshot. A way version alone cannot reconstruct the positions of its member nodes. The table stores the raw levels string, with null for missing tags and `unparsed` for unsupported formats.

The [tool](../tools/building_evidence.py) projects nodes using the world origin and the local scales in `prep.py`. It tries only the individual northward offsets in [layout.py](../tools/layout.py) and zero. The signed `shift_z_m` applies to the OSM way before rounding to decimetres. Of the matches, 949 use zero offset, 494 use −3 m, 327 use −7 m, and one each uses −5 m and −6 m. A matching offset is evidence of alignment, without proof that a particular edit was applied.

Every exported vertex must occur in cyclic order in the way, in either direction. Each omitted vertex must stay within 0.50 m of the corresponding segment, allowing for 0.35 m simplification and rounding. Duplicate vertices, ambiguous candidates and repeated claims to one way are rejected. The tool skips incomplete or open ways and does not reconstruct relations or courtyards. An exterior match gives no evidence for the interior, facade or current appearance.

Use Python 3.9+ from the repository root. The tests work without XML and verify the export hash, offsets, table consistency and review groups.

```sh
python3 -B -m unittest discover -s tests -p 'test_building*.py'
```

For an exact regeneration, use the original local OSM XML extracts. The JSON records their SHA-256 hashes and bounds in west, south, east, north order. Keep the XML outside the repository because it can contain contributor metadata. Filenames and order do not matter.

```sh
python3 -B tools/building_evidence.py --check west.osm east.osm
python3 -B tools/building_evidence.py --output /tmp/building-review.json west.osm east.osm
```

If the originals are unavailable, obtain a permitted OSM XML snapshot covering both listed boxes, including referenced nodes. [OSM download options](https://wiki.openstreetmap.org/wiki/Downloading_data) include regional extracts and local clipping. Fresh downloads can differ in geometry, tags, versions and file hashes. Treat them as a new comparison. Inspect the separate output first. To replace the table, omit `--output` and `--check`, review the diff, update the counts and tests, then rerun both checks. The tool makes no network requests.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived evidence table is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Preserve attribution when redistributing it.
