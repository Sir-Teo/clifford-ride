# 青怡六街 · Entrance to 青怡居

[Look west from 祈福大道](../index.html#survey/-154/-244/270/0/69/2.32) · [Read the entrance stone](../index.html#survey/-166.5/-248/270/-2/62/1.72) · [See both lanes from above](../index.html#survey/-178/-248/0/-80/67/21.2)

## What the cameras show

In the [3 May 2017 Baidu view](https://map.baidu.com/@12616361.75,2611618.13,19z#panoid=09004800011705030947092289B&panotype=street&heading=286&pitch=0&l=19&tn=B_NORMAL_MAP), a low island of clipped leaves stands between two approaches. The [entrance detail](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800011705030947092289B&from=PC) shows the dark 青怡居 lettering on a pale slab, a white booth with a broad flat cornice and round lamps, raised arms on yellow boxes and a slotted drain. The smaller lettering is indistinct and has been omitted.

From [farther north](https://map.baidu.com/@12616361.75,2611629.31,19z#panoid=09004800011705030947078079B&panotype=street&heading=270&pitch=0&l=19&tn=B_NORMAL_MAP), cars stand against a white wall with dark metal railings to the right of the gate. The [reverse angle](https://map.baidu.com/@12616361.76,2611602.04,19z#panoid=09004800011705030947112299B&panotype=street&heading=321&pitch=0&l=19&tn=B_NORMAL_MAP) puts the white sign at the tip of the island and the booth at its other end.

## How the placement was estimated

The small square roof appears near the right edge of the Esri World Imagery Wayback tiles in [December 2021](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227761/427179), [April 2022](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227761/427179) and [April 2025](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227761/427179). The [tile to the east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227761/427180) continues the island towards the avenue.

The roof spans about 13 pixels at roughly 0.275 m per pixel. The [model](../qingyi-sixth.js) fits a 3.54 m roof between the two lanes, about 11 m west of the sign. Registration varies by a few metres. The exact dimensions, fence spacing, control boxes, drain locations, side door, lettering style and planting are estimates. The second lane is a local paved connection. The [fit inside the gate](qingyi-east.md) keeps the entrance alignment and all connected points.

## Bike clearance

Eleven angled parking spaces along the [eastern arm of 六街](qingyi-lanes.md) met the bicycle line 65 cm right of centre. The [two fitted parking rows](qingyi-east.md) now absorb those cars and leave open gaps at all six porch paths. Two more spaces that would occupy the hedge move to the north edge of the forecourt. The [placement check](../tests/qingyi-sixth.test.mjs) covers the parked cars, vegetation, both approaches, mesh orientation and the boundary of 祈福新邨. The same geometry is used in both graphics modes.

## South fence camera

[Face the south fence](../index.html#survey/-169/-243.6/225/4/73/1.65). The 3 May 2017 Baidu [upper panel](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030947092289B&from=PC) shows a light camera on an arm over a grey cabinet. Its [lower panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030947092289B&from=PC) places the post between the kerb and the iron fence on the left of the booth. The [reverse view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030947112299B&from=PC) and [base](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030947112299B&from=PC) show the same arrangement. The post reuses the model at 六街2栋 with the arm facing the other lane. Its exact location, height, tilt and cabinet vents are estimates.

The walk from (−169, −242.7) past the post and booth to (−189, −244) and back covered 40.88 m with a maximum step of 0.90 cm in both modes. The post adds ten boxes and one ten-sided cylinder in existing materials. The linked view changed from 815 to 814 calls and 3,792,418 to 3,796,892 triangles in full Chromium, and stayed at 349 calls with 814,105 then 814,659 triangles in compact WebKit. These are whole-scene figures during parallel changes.

## Booth facing 祈福大道

[Approach the raised arm](../index.html#survey/-175.75/-245.15/295/0/51/1.92). Two adjoining tiles in the 3 May 2017 panorama show the [dark opening between broad white piers](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030947092289B&from=PC) and [barrier detail](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030947092289B&from=PC). The avenue window now has one uninterrupted pane. The opening width of 1.34 m and the overhang of each pale barrier cap are estimates. The side and rear screens retain their divisions.

`tests/qingyi-sixth-booth.cjs` covers 41.07 m out and back alongside the island. Chromium and mobile WebKit both cleared the lane with a maximum step of 0.90 cm. With only the booth module swapped in the linked view, the change saved 24 triangles at the same draw count in both full and compact modes.
