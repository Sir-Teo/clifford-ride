# The four-storey rows of 绿怡居

The compact houses south of 绿怡十一街 have shallow plans with short returns along their front or rear walls. In the [export](../data/world.json) there are 348 such outlines, each about 6–7 m deep. Their widths cluster around 7.2, 8.5, 11.1 and 14.3 m. The [source table](footprint-sources.md) identifies 288 ways with a four-level tag and 60 where the preparation tool supplied the district median of four. Three outlines on 绿怡一街 were trimmed to fit beside the road. None of the 348 matches a generated terrace yard.

The [2017 guide](https://www.sohu.com/a/193641579_692817) describes four floors, two homes per landing, gardens on both sides of the ground floor and roof terraces. [The Jiwu photograph from above](https://img13.jiwu.com/xqablum/20/201805/015/158391_m.jpg) shows short, projecting porches with red tiled roofs. In [a closer view](https://img13.jiwu.com/xqablum/20/201805/015/158389_m.jpg), square piers support an arched fanlight and a triangular pediment below the stair glazing. The game draws these elements from geometry. The photographs remain with the publisher.

The [neighbourhood comparison](qinglu-evidence.md) explains why the deeper paired footprints across street eleven are a separate group. The model assigns one entrance to each shallow outline. The photographs leave the exact addresses, entrance positions, number of homes behind each doorway and dimensions uncertain.

## Placement

[The site index](../luyi-site.js) matches the district polygon, use, storeys, roof code, shape and dimensions. It tests the lanes at each building's centreline and rejects those screened by other houses. Twelve homes face 绿怡南路. The rest face numbered streets. The result uses the clockwise wall order in the renderer.

- Each bay has separate clearance checks for flush windows and deeper projections. The current plans mark 582 wall edges as party walls because none of their bays has adequate clearance for an opening.
- 305 entrances face the selected street. The remaining 43 face the rear because the street leaves too little space. Seven of these are on street one, ten on street three, thirteen on street eight and thirteen on street eleven. These are inferred access choices. Rear paving extends at most 1.5 m into the gap between rows.
- The 187 longer front paths taper from the steps and turn through gaps between the mapped tree trunks and shrubs. They end about 28 cm from the lane. The planting positions and available space determine these routes. Paving width and finish are visual estimates.
- [The porch builder](../luyi-doors.js) adapts the depth to local road clearance. Two or three risers reach a level threshold. The path follows the ground, and the gable peak sits 3.59 m above the threshold. The entrance filter omits six generated shrubs. It leaves all cars, trees and lamps in place.

Run `node --test tests/luyi-site.test.mjs tests/luyi-doors.test.mjs`. Tests check the source match, garden independence, bay selection, road and neighbour clearance, separation between approaches, geometry winding and a 70,000-triangle limit across all entrances.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

The compact renderer [matches the 348 ordered outlines](../luyi-compact.js) to the same plans. The compact home sheet has one wood door in the lower strip. Each face starts at a column chosen to put that opening behind its three-dimensional porch. Party walls use solid plaster, and the six obstructing shrubs are also suppressed in compact mode. Look [west down 绿怡十街](../index.html?quality=compact#survey/92/-212.6/270/-7/62/2.42) or [toward the porch](../index.html?quality=compact#survey/88.5/-213.2/175/9/64/2.42). The common window sheet still simplifies framing, balcony depth and curtains.
