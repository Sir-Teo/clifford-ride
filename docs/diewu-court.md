# 蝶舞十街 · the western walk beside 青怡路

Path 480 sits between 青怡路 and the [last apartment on the north side of 十街](diewu-west.md). The previous three angled parking spaces occupied part of the 1.5 m walk and projected about 2.7 m into the 5.5 m driving lane. Following the line 65 cm to the right of centre required a correction of up to 66 cm on the walk.

## Placement

The [Esri Wayback 45134 tile at the intersection](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227766/427177) continues [on the tile immediately south](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227767/427177). Together they show three closely spaced vehicles along the west side of 青怡路 immediately south of the wide apartment roof, near perpendicular to the drive. [Baidu in May 2017](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030957596149B&from=PC) establishes the adjacent fence and driveway. It does not resolve the walking surface behind the cars.

| Feature | Game placement in metres | Basis |
| --- | --- | --- |
| Three-bay row | X −318.7 at Z 127.4, 130.1 and 132.8 | Grouping and orientation from the aerial view. The spacing of 2.7 m and the narrow concrete joints are estimates. |
| Last diagonal space on 十街 | X −326.7, Z 136.7 | Moved west one opening to clear the returning path, keeping the angle and the original survey reference. The tree and low shrub on either side move 2.5 and 1 m respectively. |
| Western edge of the walk | Centre reaches X −322.98 and turns back before Z 141.33 | The pavement bends are inferred to retain a continuous route between the bodies of the cars and the apartment fence. Both endpoints, the width and the line north of Z 115.4 are unchanged. |

The path length increases from 54.80 to 56.72 m. The game and the baked map both use this alignment. The 5.2 by 2.4 m car envelopes clear both roads. Graded concrete ends sit slightly under the road edges for a continuous surface. Neither car count nor road count changes.

## Verification

Run `node --test tests/diewu-*.test.mjs tests/parking-pose.test.mjs tests/map-snapshot.test.mjs`. The court checks cover both the estate and zone 7, the retained garden rails, all four vehicles, pad heights and the width of the walk. The move is skipped if a matching car, planting or reference bay is missing.

In each graphics mode, rides with fixed vehicles in place and moving traffic suppressed covered 480, 481 and the adjacent portion of 85 in both directions. The maximum departure from the 65 cm offset on the walk was 25 cm at the bends, with no retry. The test of 青怡路 also extended south of 十街, where the next existing diagonal was outside this pass.
