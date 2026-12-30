# The south end of the 祈福大道 median

[Look north from 湖景一街](../index.html#survey/-135.9/857.6/355/-3/53/2.91). The no-entry disc faces drivers approaching the southbound arm. A 20 sign and a faded blue arrow mark the northbound side. Between them a short arm carries a camera above the hedge.

## Reading the corner

* The 3 May 2017 [junction panorama](https://map.baidu.com/@12616375.04,2610434.68,19z#panoid=09004800011705031018102479B&panotype=street&heading=10) places the [pale mast](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800011705031018102479B&from=PC) beside the pair of discs. The terminal and its bus are on the other side of the intersection.
* The [southbound approach](https://map.baidu.com/@12616369.91,2610450.48,19z#panoid=09004800011705030950378159B&panotype=street&heading=110) resolves the [red disc and short camera arm](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705030950378159B&from=PC). The [lower tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030950378159B&from=PC) shows a continuous dark hedge.
* Across the median, compare the [upper sign and cabinet](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030950455039B&from=PC) with the [lower disc, stone lip and three planting colours](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030950455039B&from=PC). The arrow direction is inferred from the faint diagonal. The [aerial](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227777/427180) shows the offset between the two road arms. It does not resolve the current signs or prove the 2017 planting survives.

The panorama links preserve Baidu coordinates. The [model](../hujing-median.js) fits the bed to game roads 17, 18 and 647. The centre (−137.37, 840.67), 8.72 × 5.04 m oval, pole heights and colours are estimates. One generated car formerly intersected the bed. Its new bay is 11.6 m farther north on the same diagonal row.

## Checks

* [Geometry](../tests/hujing-median.test.mjs) checks the bed against the estate limits and road edges, all four tyre locations on the apron and a budget of 800 triangles. The model uses 770 before batching with existing materials.
* The [parking test](../tests/hujing-median-drive.cjs) samples the walk at z 843.95 every 5 cm. In desktop Chromium and compact WebKit the player entered the relocated car, reversed 12.32 m, stopped and got out on road 17. Moving traffic was disabled.
* At [the comparison camera](../index.html#survey/-136/854/0/-7/64/2.18) the full view went from 1,887 to 1,888 calls and 7,217,124 to 7,219,852 submitted triangles. Compact went from 659 to 660 calls and 1,141,193 to 1,144,122 triangles. The view includes both rows of trees all the way down the avenue. Figures reflect visibility and concurrent work.

## From the fire station to the parking court

The [continuous walk](../tests/hujing-link-walk.cjs) follows the roundabout approach, turns north onto 祈福大道, doubles back across the stripes and heads east to the [rear court](lakeview-south.md). Both browsers covered 1,280 m in 7,486 steps. A short ramp now bridges a 21 cm drop at the end of the tree walk near x −405. The largest height change along the route was 9.4 cm per test step. The game steers pedestrians around the corners and keeps new walkers out of the divider.

The [traffic check](../tests/hujing-turn-traffic.cjs) tests ten turns with cars and coaches. The curves meet the lanes shifted around the parked cars, including the return between the two sides of the avenue. The separate [player drives](../tests/hujing-turn-drive.cjs) cover 606 m with moving traffic disabled. These trajectories are gameplay estimates.
