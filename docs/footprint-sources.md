# Where the 5,785 building records came from

[The complete table](footprint-sources.json) traces every exterior ring in the pinned [game export](../data/world.json) to a matching output of the project's geometry pipeline. The replay matches vertex order and decimetre coordinates exactly. The resulting locations, dimensions, roof details and heights remain approximations of the real neighbourhood. Several exported units can share a real block.

## Explore the records offline

Run `python3 -B tools/building_review.py review.html`. Open the HTML file. The **New** tab focuses on three additional conflicts found by replaying road trimming. **All buildings** lets you enter an export index, move between records or pick a nearby footprint. The same command writes `review.csv` for all 186 floor differences and `review-all.csv` for all 5,785 sources. The viewer and tests use Python's standard library. Only the optional links to OSM histories need a connection.

| Source | Game records | What the replay checked |
| --- | ---: | --- |
| OpenStreetMap ways | 1,908 | Projected, simplified and adjusted exterior rings |
| OpenStreetMap relations | 5 | Polygons assembled from member ways |
| [layout.rows](../tools/layout.py) | 3,441 | Back-to-back terraces derived from street intersections, district spans and a seeded layout |
| [layout.extra](../tools/layout.py) | 419 | Additional villas, blocks, halls and other placements |
| [places.CAMPUS](../tools/places.py) | 7 | Clifford School shapes |
| [places.ESTATE](../tools/places.py) | 5 | Clifford Estates School shapes |

The 3,441 terraces split into 986 in 湖景居, 820 in C区, 623 in A区, 611 in B区, 352 in E区 and 49 in 绿怡花园. Counts describe game units only.

## What changes for floor review

The [first pass](building-evidence.md) identified 1,772 ways from retained vertices. The replay confirms all those matches and adds 136 ways whose edges were cut back for a road, plus five relations. In total 137 OSM footprints had road trimming, including one that the first pass already identified.

Of the 1,913 OSM records, 493 have matching level tags, 1,234 lack the tag, and 186 disagree. The three additions to the previous 183 conflicts are in 康怡居. Each was shifted seven metres north and trimmed beside a road.

| Export index | OSM history | Game floors | Tagged levels |
| ---: | --- | ---: | ---: |
| 1026 | [1427835493](https://www.openstreetmap.org/way/1427835493/history) | 6 | 4 |
| 1029 | [1427835496](https://www.openstreetmap.org/way/1427835496/history) | 6 | 4 |
| 1062 | [1427835529](https://www.openstreetmap.org/way/1427835529/history) | 6 | 4 |

That brings the game’s combined 康怡居 zone to 160 conflicts. Use the two [street filters](floor-review.md) to review 68 north of 蝶舞七街 and 92 south. 倚湖湾 retains 14 and 天湖居 12. Check individual blocks against dated plans or permitted street views before changing the game. Avoid applying any game estimates to OSM.

The replay follows [prep.py](../tools/prep.py) in export order using the estate flag in each record, original pre-trim footprint areas and seed 7. It reproduces every OSM floor count. The final applicable rule assigns 493 from OSM, 478 by seeded choice from area bands, 667 by district and tower overrides, 60 by district median, 197 by use defaults, 11 by manual correction and seven by the large-building cap. These are explanations of how values arose. A measured height would require separate evidence. The 3,872 local records also match style, levels, estate flag, name and roof code from their generators.

## Table conventions

The JSON has two sections. Each `osm` row follows `columns`. A negative `shift_z_m` means a northward correction. `zone_index` uses the exported centroid when that selects a single district. The original district used to assign floors can differ after shifting. Versions identify source objects at the comparison snapshot. Reconstructing a polygon also requires its member nodes.

Each `generated` row follows `generated_columns`. Both ranges are inclusive and zero-based. For example, index 5773 is candidate 0 from `places.CAMPUS`. The source candidate for any index in a run equals its offset from the first index plus the first candidate number. Terrace districts come from the generator. For other local records the viewer reports an unambiguous centroid district when available. A candidate number is local to that function and snapshot.

## Reproduce the geometry replay

The `tools/prep.py` checksum was refreshed after commit `539e9ed` changed the lake and island planting offsets. The footprint logic, exported world and source rows were unchanged. This checksum refresh did not rerun the XML replay.

Use the two original XML snapshots identified by their SHA-256 hashes in [the first table](building-evidence.json). Keep the extracts outside Git because they can include contributor metadata. The developer tool rejects unexpected hashes or ambiguous rings. Refresh and review the earlier evidence first when changing inputs.

The checked run used Linux x86-64, CPython 3.12, NumPy 2.3.5 and the Shapely 2.0.7 wheel with GEOS 3.11.4. Geometry engine versions matter. A comparison with Shapely 2.1.2 left seven road-trimmed rings unmatched. Do not widen spatial tolerances to force a match.

```sh
python3 -m venv /tmp/clifford-geometry
/tmp/clifford-geometry/bin/python -m pip install numpy==2.3.5 shapely==2.0.7
/tmp/clifford-geometry/bin/python -B tools/footprint_sources.py --check west.osm east.osm
python3 -B -m unittest discover -s tests -p 'test_*sources.py'
```

Omit `--check` to write the table. [The replay](../tools/footprint_sources.py) reconstructs pre-trimming roads from the XML using the project's alignment and width rules. It assembles OSM building and district polygons, applies location corrections and cuts back eligible corners. The terrace and extra generators run in a single sequence with seed 12. The replay compares all candidates to the final export, without claiming to reproduce which collision or water filter rejected each absent candidate. It uses the exported district order and estate boundary. It does not need the original elevation tiles or modify the game.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived evidence and map tables are available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Retain attribution with redistributed data.
