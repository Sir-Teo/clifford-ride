# 绿怡花园 · Parking along the east lane

[Look south between the villa roofs and 学院路](https://teozeng.dev/clifford-ride/#schoolside). Two of the short groups are visible to the south. One starts about 28 m south of 十八街. The next sits between 十五街 and 十三街. The [three vehicles near the gate](garden-lane.md) have their own positions and paving.

## North from the junction

[Look out from the balcony](https://teozeng.dev/clifford-ride/#garden) past the no-entry sign. The more recent photographs show the rear of a white car and a grey car facing back towards the junction. The model places those two beyond the black Infiniti on the same side of the service lane, with the white car closer to the junction. Their positions and the exact body styles are estimates. This is a different parking snapshot from the earlier balcony view.

The two cars stand on a single unmarked strip about 12 m long. Its crossfall tapers to meet the Infiniti’s paving at the same height. The small tree belt continues between the cars and the boundary fence.

## Reading the two southern groups

The supplied aerial shows vehicles under the trees along the eastern edge of the service lane. Esri World Imagery Wayback release 13192 resolves two groups well enough to estimate spacing. Use tile column 427185 at zoom 19 and read from the top left.

| Stretch | Image | Approximate centres in tile pixels |
| --- | --- | --- |
| 十八街 to 十七街 | [Row 227758](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227758/427185) | x ≈ 190, y ≈ 51, 91, 115, 151 |
| 十五街 to 十三街 | [Row 227760](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227760/427185) | x ≈ 194, y ≈ 105, 126, 153, 178 |

The [placement checks](../tests/luyi-verge.test.mjs) interpolate between the adjoining cross streets. In release [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227758/427185) foliage obscures much of the first group. Two bright points farther south on [row 227759](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227759/427185) could be roof reflections or gaps in the trees. That stretch remains open in the model.

## In the ride

[All three shoulders](../luyi-verge.js) follow the east side of road 635. The original generated diagonal parking would occupy part of its 5.5 m carriageway. The longer axes of the vehicles in the two images follow the lane. The model keeps each vehicle outside the full road width, drops the east kerb along all three approaches and carries the affected planting to the garden edge. The extent and finish of the paving, vehicle types, colours and directions are estimates. Occupancy can change.

Run `node --test tests/luyi-verge.test.mjs` to check the vehicle outlines, vegetation, kerbs and tyre heights.

## The turn from 十八街

Look [north along the shoulder](../index.html#survey/220/-540/31/-15/67/2.3) or [south from the corner](../index.html#survey/220/-525/157/-12/67/2.3). Two adjacent Baidu views from 3 May 2017 show the [checkpoint](https://map.baidu.com/@12616787.09,2611912.61,19z#panoid=09004800011705030929547629B&panotype=street&heading=272) and [approach](https://map.baidu.com/@12616787.10,2611902.60,19z#panoid=09004800011705030929577499B&panotype=street&heading=263). The [28 December 2022 view](https://map.baidu.com/@12616789.74,2611930.48,19z#panoid=09004800122212280820464996P&panotype=street&heading=258) shows planting screening the residential lane. Those cameras are on the 学院路 side of the boundary. The balcony, [phone pan](garden-lane.md) and aerials above remain the references for parking inside. No vehicle opening through the fence is inferred.

The fitted 635 junction with 628 is at (221.22, −520.70). The two nearest gutter edges now follow the revised 60.90 and 60.30 m approaches instead of using the old junction 3.3 m farther north. Compact mode previously drew the cars without these three concrete strips. It now uses 346 triangles for the same footprint, compared with 4,282 in full mode. The wheel and walking surfaces share the estimated 124–138 mm crossfall and meet the Infiniti apron at 124 mm above terrain.

Chromium and touch WebKit each completed 20 low-speed turns between 625, 626, 627, 628 and 635 with moving traffic paused. Turning left into 十八街 from the south requires a wide exit around the green SUV. Starting 1.155 m right of centre, the test sedan exited 1.75 m left of the westbound centre line. The foreground vehicles retain the positions from the phone pan. Walks in both directions from the white car across the apron seam, along 628 and onto 626 measured a maximum step under 1 cm.
