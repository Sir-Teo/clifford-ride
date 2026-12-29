# B区 · The walk from 十三街 to 十七街

[Look north from Fifteenth](../index.html#survey/692.05/-85.45/0/-5/65/1.82). Trees shade a narrow path between the white side walls. The low railing and short awning are on the left. Turn around to continue south, cross [Sixteenth beside the paired bins](../index.html#survey/692.2/-44.6/0/-7/68/1.8) and follow the last pair of clipped beds to [Seventeenth](../index.html#survey/692.34/-3.88/0/-5/67/1.82).

## Six ends, four streets

The underlying road numbers are 701, 700, 699 and 258, in that order. The May 2, 2017 Baidu camera records go directly from 第十三街 to 第十五街. The game uses the [local 福临 names](bqu-evidence.md).

- [Thirteenth, looking south](https://map.baidu.com/@12617288.43,2611491.38,19z#panoid=09004800121705021737593309B&panotype=street&heading=180&pitch=-5) shows the paving through the hedge, beside a yellow car and a scooter. [The next camera west](https://map.baidu.com/@12617279.91,2611491.42,19z#panoid=09004800121705021738013589B&panotype=street&heading=140&pitch=-5) helps separate the gap from a house entrance.
- [Fifteenth, looking north](https://map.baidu.com/@12617285.89,2611446.92,19z#panoid=09004800121705021739028689B&panotype=street&heading=0&pitch=-5) resolves the row of flags, dark ironwork, canopy and trees. The [opposite mouth](https://map.baidu.com/@12617285.89,2611446.92,19z#panoid=09004800121705021739028689B&panotype=street&heading=180&pitch=-5) is partly hidden by parked vehicles. The game keeps each street crossing open.
- [Sixteenth, facing north](https://map.baidu.com/@12617287.64,2611401.96,19z#panoid=09004800121705021650327799B&panotype=street&heading=0&pitch=-7) shows blue and dark bins to one side. [Facing south](https://map.baidu.com/@12617287.64,2611401.96,19z#panoid=09004800121705021650327799B&panotype=street&heading=180&pitch=-6), the next section is visible behind the parked tricycle.
- [Seventeenth, looking north](https://map.baidu.com/@12617287.67,2611357.7,19z#panoid=09004800121705021643242799B&panotype=street&heading=0&pitch=-5) shows a long low bed beside the narrow paving. There is another opening on the south side of this street. This pass ends at Seventeenth.

[Esri Wayback 239](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227764/427192), [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227764/427192) and [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227764/427192) show repeated gaps between roof groups. Check the adjoining [north](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227763/427192) and [south](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227765/427192) tiles for the two ends. These are edition identifiers. Tree cover obscures much of the ground.

The [Baidu-to-game fit](estate-west.md) puts the four cameras within about two metres of local x 692. The game follows the axis of the gap in the modelled roof rows. Path width of 1.64 m, hedge profile, exact tree and bin positions, slab joints, rail spacing and awning size are estimates. Continuity under the trees is inferred from both ends. This is a pedestrian connection in the game. The street graph and automatic driving routes stay unchanged.

## Checks

[Tests](../tests/bqu-walk.test.mjs) check each paving corner against the walk surface, the six street joints and three parallel lines clear of trees, walls and cars. Desktop Chromium and touch WebKit both completed the 244 m out-and-back without a change of walker or a WebGL error. The largest height change in a simulation step was 7.9 mm.

The three links share 596 quads and 11 boxes per profile, up to 1,324 triangles plus 18 instances of existing trees. No texture or image downloads were added. The view north from Sixteenth measured 4,309,073 submitted triangles and 1,154 draws on desktop at 1060 × 642, and 769,135 triangles and 476 draws on touch WebKit at 390 × 844.
