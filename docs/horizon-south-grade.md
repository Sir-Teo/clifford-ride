# 天湖居 · Road level at 7座

Follow [祈福天湖一街 past the shared court](../index.html#survey/1349.81/431.07/117/-7/73/1.73) to the [entrance of 7座](../index.html#survey/1368.17/441.85/19/-8/73/1.73). Look [back along the kerb](../index.html#survey/1376.63/446.67/296/-8/68/1.73) before reaching the rubber strip. At the steepest point opposite the entrance, the previous elevation model put one edge of the lane 70 cm above the other across 4.6 m. The new difference is 12 cm.

## Evidence and limits

Baidu's 2 May 2017 views [from the shared garden](https://map.baidu.com/@12618001.22,2610882.86,19z#panoid=09004800121705021700042739B&panotype=street&heading=119), [across the landing](https://map.baidu.com/@12618025.06,2610868.64,19z#panoid=09004800121705021700102199B&panotype=street&heading=334) and [back from the side road](https://map.baidu.com/@12618036.98,2610864.14,19z#panoid=09004800121705021700132819B&panotype=street&heading=296) show level-looking parked cars, a shallow gutter, a paved apron and three steps up to the portico. They support reducing the exaggerated tilt. They cannot establish exact gradients or absolute elevations. A short plane supports the rubber modules together across the final three-metre road cell. The control heights, connecting curves and nominal 2.8% fall towards the entrances are estimates. The existing centreline, widths, kerb openings and stair levels remain fixed.

The outer grass bank becomes steeper over a short distance. The real parking beyond that side of the street extends outside the available district depth. The [parking notes](horizon-parking.md) explain the limit. The fit eases back before the road 242 junction. It leaves the residual crossfall at the speed strip, the side road, the checkpoint, the [garage ramp](horizon-south-drive.md) and the existing east walk in place.

## Comparison

Distances increase from the west around the southern bend. Crossfall is the absolute difference between the two edge heights divided by 4.6 m. The section used here is normal to the road centreline.

| Station on 241 | Previous | Fitted |
| --- | ---: | ---: |
| 321 m | 13.36% | 2.68% |
| 330 m | 13.98% | 2.67% |
| 339 m | 13.42% | 2.69% |
| 347.8 m | 15.27% | 2.64% |
| 351 m | 14.40% | 3.85% |
| 358.5 m | 14.10% | 12.00% |
| 363 m | 13.82% | 13.82% |

From stations 330 to 349 m, the peak falls from 15.27% to 2.69%. Across the full 7座 entrance opening from 343.356 to 350.953 m it stays below 3.9%. The transition back to road 242 increases the local longitudinal slope to 7.92% near the outside edge. No grading was applied to the two lanes of 242.

## Checks

The [height field](../horizon-grade.js) uses the same 1 m triangular fit as the [north bend](horizon-grade.md), with separate samples for each stretch. Including the [continuation past 5座 and 6座](horizon-shoulder.md), 2,379 of 3,336 local triangles change height. Their union covers 1,189.5 m² and clears the estate boundary by 8.78 m and the 天湖居 boundary by 8 cm. Before clipping the parking spaces the net terrain increase is 3,293 triangles and 1,830 vertices. The map reconstructs the same heights from the existing road points.

[Tests](../tests/horizon-south-grade.test.mjs) sample the road every centimetre, verify that road 242 and the garage deck keep their heights, and check both entrances and the tiled paths at 7,520 grid crossings. The narrowest clearance there is 4.8 cm. The two profiles completed the 184 courtyard and garage runs. Roads 240 and 241 passed in both directions without a retry with moving traffic disabled.

Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Photographs remain with Baidu.
