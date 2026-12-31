# The bend beside 倚湖湾 1座

The small pale building faces the curve on 倚湖路 opposite [1座](yihu-one.md). Its roof falls within both the 祈福新邨 outline and the 倚湖湾 neighbourhood polygon in the game. The [site plan](../yihu-bend-plan.js) stops at the enclosure. It leaves the larger compound beyond the wall alone.

## Following the May 2017 cameras

- At the [brick junction](https://map.baidu.com/@12616663.27,2610402.3,19z#panoid=09004800121705021555337189B&panotype=street&heading=165&pitch=0) the surface changes from red paving to a narrow grey lane. A 20 sign sits on a pale green post, with a low wall, hazard stripes and a no-entry disk on the other side. The [next position](https://map.baidu.com/@12616665.82,2610394.11,19z#panoid=09004800121705021555317349B&panotype=street&heading=345&pitch=-14) shows a white arrow on the lane.
- The [north end](https://map.baidu.com/@12616670.11,2610381.96,19z#panoid=09004800121705021555291909B&panotype=street&heading=235&pitch=2) has a dogleg behind the tiled wall. A narrow concrete walk through the plants leads to a side door. White globe lamps continue around the bend.
- The [front](https://map.baidu.com/@12616673.54,2610372.25,19z#panoid=09004800121705021555271869B&panotype=street&heading=250&pitch=5) and [following view](https://map.baidu.com/@12616677.23,2610366.34,19z#panoid=09004800121705021555257559B&panotype=street&heading=269&pitch=6) show a projecting ledge, vented metal doors between tiled piers, yellow plates and two bands of grilles above. A striped cone stands by the break in the hedge.
- From the [lawn](https://map.baidu.com/@12616683.86,2610359.74,19z#panoid=09004800121705021555237689B&panotype=street&heading=289&pitch=1), a cover in the grass, low dark path lights, red foliage and a kerb drain are visible.

The [Esri aerial](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227778/427184) and [earlier layer](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227778/427184) give a rough roof position between the trees and 1座. Tree cover hides part of the edge. The [model](../yihu-bend.js) uses an estimated 21.8 × 8.75 m rectangle, two levels, one narrow bay and five wider ones. The exact door widths, blade count, lighting and planting are inferred. The yellow plates are too small to read reliably. They carry an abstract mark and the building stays unnamed.

## Plates and lower louvres

[Look along the doors](../index.html#survey/123.94/920.03/231/-1/62/1.82). The 2 May 2017 [upper panel](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021555271869B&from=PC) shows a nearly square yellow plate on the left leaf, two groups of smaller marks near its lower edge and a dark label opposite. The [panel immediately below](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021555271869B&from=PC) resolves the latch and lighter lower louvres. The [next street position](https://mapsv0.bdimg.com/?qt=pdata&pos=3_10&z=5&sid=09004800121705021555257559B&from=PC) confirms the arrangement on another bay. The colour contrast could partly reflect daylight. Applying the same tints and 56 × 48 cm plates to all six pairs is an estimate.

The marks now sit on the plates as 78 flat faces in the existing plain batch. Replacing 90 solid blocks saves 924 triangles in each profile. The source grows 196 bytes at gzip level 9. No new textures or changes to the path, enclosure or collision edges are needed. The [39.52 m walk](../tests/yihu-bend-walk.cjs) enters through the hedge gap, heads north along the doors and returns along the same route.

[Geometry checks](../tests/yihu-bend.test.mjs) cover the boundary, map outline, kerb opening and access paths in both modes. [Crossing checks](../tests/crossing-sites.test.mjs) protect the nearest pedestrian approach on 湖景路.

[See the front from the road](https://teozeng.dev/clifford-ride/#survey/126.8/906.7/240/7/62/1.85)

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Photographs remain with their publishers.
