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

## Seventeenth entrance and parked cars

[Face north from the street](../index.html#survey/693.35/-2.5/357/1/63/1.72). The May 2, 2017 Baidu view resolves the [pitched frame](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800121705021643242799B&from=PC) over the [metal double doors](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021643242799B&from=PC) on the right and [three bins](https://mapsv0.bdimg.com/?qt=pdata&pos=5_6&z=5&sid=09004800121705021643242799B&from=PC) on the left. The neighbouring [west](https://map.baidu.com/@12617274.87,2611357.97,19z#panoid=09004800121705021643213779B&panotype=street&heading=65&pitch=-5) and [east](https://map.baidu.com/@12617297,2611357.66,19z#panoid=09004800121705021643263669B&panotype=street&heading=300&pitch=-5) views help place the opening between the house rows but foliage obscures the fittings. The 2.98 m gate at (695.81, −8.23), canopy pitch, threshold and offset of the bins from the hedge are estimates. The doors stay closed. The photographs do not establish the use of the space behind them or today's bin positions. These fittings add 52 boxes, at most 624 triangles, to the path budget above. Both profiles reuse the existing materials.

The initial straight-line check on road 258 flagged 19 full and 21 compact bays with less than 4 m available in either direction. The simplified wall at x 628.85 and 676.86 comes about 19 cm closer to the parked cars. Turning early clears both versions. No walls or vehicles were removed.

Run `node tests/seventeenth-departures.cjs` with Playwright and `RIDE_URL` set to the local server. This places a walker at a clear door or end of each vehicle, checks selection, enters, steers away and stops on 258 with the original adjoining bays occupied. The close pairs at x 489.78 and 544.85 need a short reverse. The nose-in car at x 984.4 brakes earlier to avoid reversing into the next bay. All 63 departures per profile passed in desktop Chromium and touch WebKit with the stopped centre at least 1.99 m inside the carriageway and no WebGL errors. This isolates static clearance by pausing traffic and restoring each slot between runs.

## Raised lids at Sixteenth

[Look up the path from Sixteenth](../index.html#survey/692.6/-44.6/9/-12/65/1.78). In the 2 May 2017 panorama the [north-facing panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021650327799B&from=PC) places a clipped hedge between the walk and white wall. [One panel down](https://mapsv0.bdimg.com/?qt=pdata&pos=5_0&z=5&sid=09004800121705021650327799B&from=PC) the blue lid stands open on the right of the paving. The [adjoining panel](https://mapsv0.bdimg.com/?qt=pdata&pos=5_1&z=5&sid=09004800121705021650327799B&from=PC) shows the charcoal lid beside it. The [opposite opening](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021650327799B&from=PC) has a tricycle and a railing. Both bins are on the north side of the street. The lid angles and hinge heights are estimated. Loose bags and branches from that day are omitted to keep the route clear.

Two dark inset faces add four triangles. The view above stayed at 952 calls in desktop Chromium and 416 in compact WebKit. The walk from Thirteenth to Seventeenth and back covered 244.40 m in both browsers.

## Find the garden walks on the map

Search for **花园步道** or **Garden walk** and pick the district. The five results cover about 482 m of paths and crossings. These are descriptive search names. The [map and rotating minimap](../garden-paths.js) use the same lines, while the vehicle network keeps the original streets.

- [A区](ac-unmatched.md) has the link from First to Second, the garden loop and its shorter cross paths, and the passage from Fifteenth to Sixteenth. The three beds and bench use the same positions as the [modeled lawn](../aqu-lawn.js).
- [B区](../index.html#explore/692.118/-65.048/6) follows the planted path through the gaps between terrace rows. The slight diagonal matches the paving. The search result sits between Fifteenth and Sixteenth.
- [C区](cqu-links.md) joins the four tiled links from First to Sixth. The map line shifts at the crossings to follow the next opening. The modeled paving is 1.7 m wide. A 1.2 m walking corridor leaves room for the player beside the bin pads. The search result starts on the first link since the midpoint of the whole walk falls on Third Street.

The widths, garden arrangement and continuation between visible entrances are estimates. The [two-way walk test](../tests/villa-walk-map.test.mjs) checks the paths against existing paving and street edges. The [3D test](../tests/villa-walk-land.cjs) checks that choosing a spot on a path keeps the player there.
