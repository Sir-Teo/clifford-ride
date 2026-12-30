# 康怡居 · gates, garden walk and parking edges

Ride [toward the gate on 康怡三街](../index.html#survey/-157/647/271/-12/64/2), [look west along 康怡一街](../index.html#survey/-154/808.3/267/0/61/2) or [follow the garden fence toward 康怡二街](../index.html#survey/-165/713/177/-1/65/2). The five surveyed streets and the added geometry lie inside the first 祈福新邨 polygon in the game data.

## Reading the avenue edge

The westbound views below are from the 3 May 2017 Baidu panorama run along 祈福大道. The number of each street follows the game road survey. The numbered entrances are associated with these views by their positions along the avenue. No present-day access rules or unit numbers are inferred.

| Street | Road | Evidence and treatment |
| --- | ---: | --- |
| 康怡一街 | 494 | [South gate](https://map.baidu.com/@12616367.34,2610483.35,19z#panoid=09004800011705030950317409B&panotype=street&heading=269&pitch=0) shows dark paired leaves, two white posts with wide caps, a low clipped hedge, yellow crossed lines and a striped cone. |
| 康怡二街 | 492 | [Between the parked cars](https://map.baidu.com/@12616367.35,2610573.09,19z#panoid=09004800011705030950211319B&panotype=street&heading=263&pitch=0) a pale bench sits on a slim walk. Planting and ironwork continue across the view. The road ends behind this fence. |
| 康怡三街 | 490 | [Gate and path](https://map.baidu.com/@12616366.47,2610658.97,19z#panoid=09004800011705030950094729B&panotype=street&heading=268&pitch=0) show a high pair of posts, a metal gate, a black and white marker on the yellow box and a footpath curving under trees. |
| 康怡五街 | 488 | [Fifth Street verge](https://map.baidu.com/@12616365.56,2610739.54,19z#panoid=09004800011705030949597039B&panotype=street&heading=274&pitch=0) shows another pale bench, a channel at the edge of the angled parking and planting in front of an iron fence. |
| 康怡六街 | 496 | The shorter lane ends at 康怡径 well west of the avenue. The [west](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227772/427176) and [east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227772/427177) Esri tiles show heavy tree cover. The [second release](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227772/427176) also leaves most of the lane obscured. Six angled bays come from the existing game survey. The channel behind them borrows the drainage detail from Fifth Street and the [garden path photograph](https://image.kfangcdn.com/prod/garden/c76b4cab573f46409e5241aaff9b1be4.jpg-f800x600w). Its location is an estimate. |

[Andy’s aerial at 03:00](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=180) and the [earlier site review](kangyi-evidence.md) help distinguish 康怡居 from 康怡雅园. The gate on the main paired approach [near the pools](https://map.baidu.com/@12616365.53,2610829.75,19z#panoid=09004800011705030949467359B&panotype=street&heading=270&pitch=2) is a different location from the end of Sixth Street.

## Model and checks

The [street model](../kangyi-streets.js) turns the two pairs of closed gates back along their inside verges and puts each cone on the shoulder. These are gameplay choices to preserve the existing routes. The 1.48 m footpath bends around retained tree trunks. The fence continues through the stretches between photographs. Distances, heights, post spacing, path curves and the small fittings are estimates.

Twelve groups of angled bays share a 2.9 m pitch fitted to the generated car centres. The 48 places include 33 retained cars. White dividers, paving, cuts in the avenue kerb and tyre heights follow the same layout. The spaces between groups preserve palms and both gates. Ten generated shrubs previously stood on the avenue walk or in those bays.

## Keeping Fifth and Sixth rideable

On [Fifth Street](../index.html#survey/-448/568/90/-4/63/2) the generated parking row stood only 1.6 m south of the centreline. The first car stopped a rider 6.98 m into the street. Moving the row farther south would occupy the entrance steps, which reach to within 3.29 m of the centreline. The [parking layout](../kangyi-parking.js) instead places the same 25 parallel cars on paved pads on the north verge, about 4.3 m off centre. On [Sixth Street](../index.html#survey/-385/482/270/-8/63/2) each angled car and slab sits 1.5 m east and 2.7 m north of its kerb opening. The [stair approaches](kangyi-upper.md) shift the two end spaces and their openings farther east and space the parallel cars around the gardens on Fifth. The drain follows the rear edges. These are estimated adjustments for rideability. The imagery does not resolve individual spaces under the trees.

The two rows retain their car headings and move 91 generated trees and shrubs into gaps on their own verges. Road centrelines, building footprints and roofs stay unchanged.

Run `node --test tests/kangyi-*.test.mjs tests/parking-*.test.mjs tests/road-wear.test.mjs`. The [street tests](../tests/kangyi-streets.test.mjs) check the estate boundary, gates, fences, benches and 256 tyre contacts on rendered surfaces in each mode. The [parking tests](../tests/kangyi-parking.test.mjs) check that the padded cars clear the carriageways and that trees and paving agree. In Chrome, the bike travelled from 1 m inside each street to within 1.5 m of the far end, keeping 0.69 m right of centre. All 20 runs finished in both directions across both modes with moving traffic disabled and less than 1 cm of deviation.

## Fence pier geometry

The 58 piers keep the original coping and raised grey shoulder. Removing both buried undersides and the face under each coping saves 348 triangles across the boundary. The [pier test](../tests/kangyi-streets.test.mjs) checks all four outward sides of each shaft and plinth, the shoulder height and the upward normal.

[Looking south near 康怡二街](../index.html#survey/-165/713/177/-1/65/2), Chromium rendered 1,121,883 triangles at 272 draw calls and compact WebKit rendered 256,058 at 104 calls. Both views lost 156 triangles with unchanged draw counts and byte-identical before and after JPEG captures. Both browsers followed the pavement bends from z = 555 m to 820 m in a single 265.71 m walk. The largest step at the gate crossings was 11.12 cm.
