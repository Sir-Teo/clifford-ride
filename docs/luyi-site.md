# The four-storey rows of 绿怡居

The compact houses south of 绿怡十一街 have shallow plans with short returns along their front or rear walls. In the [export](../data/world.json) there are 348 such outlines, each about 6–7 m deep. Their widths cluster around 7.2, 8.5, 11.1 and 14.3 m. The [source table](footprint-sources.md) identifies 288 ways with a four-level tag and 60 where the preparation tool supplied the district median of four. Three outlines on 绿怡一街 were trimmed to fit beside the road. None of the 348 matches a generated terrace yard.

The [2017 guide](https://www.sohu.com/a/193641579_692817) describes four floors, two homes per landing, gardens on both sides of the ground floor and roof terraces. [The Jiwu photograph from above](https://img13.jiwu.com/xqablum/20/201805/015/158391_m.jpg) shows short, projecting porches with red tiled roofs. In [a closer view](https://img13.jiwu.com/xqablum/20/201805/015/158389_m.jpg), square piers support an arched fanlight and a triangular pediment below the stair glazing. The game draws these elements from geometry. The photographs remain with the publisher.

The [neighbourhood comparison](qinglu-evidence.md) explains why the deeper paired footprints across street eleven are a separate group. The model assigns one inner door to each shallow outline. Twenty pairs on 绿怡十街 and six pairs on 绿怡南路 share outer arches, giving 322 gables for 348 doors. The photographs leave the exact addresses, entrance positions, number of homes behind each doorway and dimensions uncertain.

## Placement

[The site index](../luyi-site.js) matches the district polygon, use, storeys, roof code, shape and dimensions. It tests the lanes at each building's centreline and rejects those screened by other houses. Twelve homes face 绿怡南路. The rest face numbered streets. The result uses the clockwise wall order in the renderer.

- Each bay has separate clearance checks for flush windows and deeper projections. The current plans mark 582 wall edges as party walls because none of their bays has adequate clearance for an opening.
- All 348 entrances face the selected street, including the ten central homes along [绿怡三街](luyi-three.md) where the earlier road line left too little room for a front entrance. The bay choices are inferred.
- The site index finds 238 longer front walks. These paths can turn around trees and narrow near the kerb. Where a separate parking apron runs along the street, the renderer stops the path at the apron and connects it across the kerb opening.
- [The porch builder](../luyi-doors.js) adapts the depth to local road clearance. Two or three risers reach a level threshold. The path follows the ground, and the standard gable peak sits 3.59 m above the threshold. The taller shared arches on 绿怡十街 rise 4.27 m. The fitted garden openings now clear all the mapped shrubs, trees and lamps. On street one the [kerb planting](luyi-streets.md) follows the adjusted road before the entrance checks.

Run `node --test tests/luyi-site.test.mjs tests/luyi-doors.test.mjs`. Tests check the source match, garden independence, bay selection, road and neighbour clearance, separation between approaches, geometry winding and a 70,000-triangle limit across all entrances.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

The compact renderer [matches the 348 ordered outlines](../luyi-compact.js) to the same plans. The compact home sheet has one wood door in the lower strip. Each face starts at a column chosen to put that opening behind its three-dimensional porch. Party walls use solid plaster. Look [west down 绿怡十街](../index.html?quality=compact#survey/94.7/-214.1/261/1/69/2.4) or [toward the porch](../index.html?quality=compact#survey/-103.8/-216.42/176/14/62/2.32). The common window sheet still simplifies framing, balcony depth and curtains.

## Walking the gates of 绿怡十街

Start at the [20 sign and arrow](https://map.baidu.com/@12616634.69,2611593.63,19z#panoid=09004800011705030944357399B&panotype=street&heading=265&pitch=-8&l=19&tn=B_NORMAL_MAP) on the eastern corner. The [mint canopy](https://map.baidu.com/@12616625.31,2611591.83,19z#panoid=09004800011705030944392719B&panotype=street&heading=314&pitch=-8&l=19&tn=B_NORMAL_MAP) has pale steel members, a green roof and dark translucent panels under it. The [open arch and lanterns](https://map.baidu.com/@12616614.21,2611591.92,19z#panoid=09004800011705030944422959B&panotype=street&heading=8&pitch=-8&l=19&tn=B_NORMAL_MAP) face an asymmetric lane with narrow paths, cars on the south and continuous planting on the north. The [clothes rails](https://map.baidu.com/@12616562.2,2611591.68,19z#panoid=09004800011705030944517499B&panotype=street&heading=358&pitch=-8&l=19&tn=B_NORMAL_MAP) and [more open courts](https://map.baidu.com/@12616519.56,2611592.04,19z#panoid=09004800011705030944597729B&panotype=street&heading=0&pitch=-8&l=19&tn=B_NORMAL_MAP) give way to the [tighter western group](https://map.baidu.com/@12616443.38,2611592.22,19z#panoid=09004800011705030945138429B&panotype=street&heading=270&pitch=-8&l=19&tn=B_NORMAL_MAP) and the [last gables](https://map.baidu.com/@12616421.48,2611592.27,19z#panoid=09004800011705030945172989B&panotype=street&heading=270&pitch=-8&l=19&tn=B_NORMAL_MAP).

The [twenty shared gates](luyi-ten.md) sit at the joins between forty outlines. The adjusted centreline leaves space for the southern garden walls and angled parking. The two paths, individual trunk positions, glass tint and canopy depths are estimates.

## From the western lawn to the paired entrances

The [walking map](../luyi-paths.js) connects Second Street to First Street through the [shelter](luyi-first-stop.md). A short branch crosses the [grass beside the two seats](luyi-lawns.md). It represents a walk across the lawn. The map follows the outer pavement of the roundabout and leaves the island clear.

The approach from 绿怡东路 follows the bend opposite the [green 9 plate](luyi-nine.md). The forty short approaches on Ninth and twenty on [Tenth](luyi-ten.md) use the fitted rows. The two sides are staggered. Each map start faces the gate, and walkers can turn around at any point. The small marks on either side of each opening follow the 3D jambs. Two enlarged red marks show the [lanterns at the east end](luyi-ten-east.md).

The lengths, clear widths and stopping points are estimates for walking through the game. Where the entrance narrows, the route ends in front of the screen. The map does not establish access to individual homes. Check the geometry with `node --test tests/luyi-paths.test.mjs` and run `node tests/luyi-paths.cjs` against the local source server for landing and HUD checks in both browser profiles.

### Matching the other rows

The walking map includes all 322 fitted garden entrances. [First Street and South Road](luyi-one.md) have 24 individual gates and six shared entrances respectively. On [Second and Third](luyi-three.md) the bamboo blind and green awning mark opposite sides of the streets. On [Fifth and Sixth](luyi-six.md) the longer approaches switch sides with the parking. On [Seventh](luyi-seven.md) a path passes east of a blue bin. At the [Eighth Street bend](luyi-eight.md) the path follows the narrow ramp west of the gate centre. On [Eleventh](luyi-nine.md) only the south side belongs to these garden rows.

The map uses road 4 for the six South Road approaches. The other row keys refer to street numbers. Positions along the modelled gates, including the two small lateral offsets and the places to pause for a view, are inferred for game clearance. The original street network and vehicle routing stay in place.
