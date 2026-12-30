# Commercial lanes west of 福怡路

The original map shows a broad paved area between 白山路 and the west arcade. The street cameras look along narrow passages between buildings. The [plan](../west-park-plan.js) fits **14 visible roof groups** between the existing streets. Joined premises sometimes share a roof, so this count does not establish how many businesses or separate addresses occupy them.

The model estimates three storeys and splits each building into two stepped slabs on the local grade. It uses the observed finishes, repeated window bays, a mix of entrances and shutters, and 250 representative parked cars. The number of storeys, opening pattern, tree locations, roof equipment and parked vehicles are approximations. Both graphics modes share the same lane clearances. The sloped pavers support the parked cars and the bike.

## Roof measurements

I traced the outer edges on [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9), level 19, columns 427168–427173 and rows 227756–227759. The three sample tiles below matched the decoded pixels of Wayback edition 12718. The metadata identifies a **2 April 2025** Vantor capture, with 0.5 m source resolution and 8.47 m nominal positional accuracy. The earlier Maxar capture dates to **4 March 2019**, with 0.31 m resolution and 10.16 m nominal accuracy.

| Plan rows, west to east | Visible dimensions in metres | Fitted width × length in metres | 2025 | 2019 |
| --- | --- | --- | --- | --- |
| 0–5, between roads 353 and 1016 | 23 × 69–70 | 22–22.4 × 62.1 | [West][w25] | [West][w19] |
| 6–9, between 353 and 1015 | 23–24 × 71–97 | 20–22.2 × 66.7–94 | [East][e25] | [East][e19] |
| 10–13, between 1015 and 782 | 14 or 23 × 51–52 | 12 or 21–22.5 × 49.7–51 | [South][s25] | [South][s19] |
| Capture details | | | [Vantor][m25] | [Maxar][m19] |

The first ten long axes point roughly 14–15° east of south. The last four run almost due south, with a narrow western end block. The earlier imagery shows a series of dark square openings about 6–7 m across. In the later capture a dark grid covers much of the northern roofs. The southern roofs remain pale with pairs of openings visible on the full-width blocks. The long separate shop strips along the outside edges are outside this count.

Coordinates use the ride's origin at 22.9652° N, 113.3230° E. At this latitude the displayed tile pixels span about 0.275 m. Each plan row gives the centre, width across, length along and yaw in radians. Local positive Z follows `[sin(yaw), cos(yaw)]` in the horizontal plane. Upper roof edges project across some narrow lanes in the image, so I centred the blocks between the road lines and shortened the ends. The dimensions are estimates. The smallest gap between the fitted rectangles and the adjacent 6.5 m streets is about 2.17 m, including the 2.1 m pavement. Along the 4.6 m service lanes the smallest clearance is about 1.56 m by row 10.

## What is visible from the road

The following Baidu panoramas date to 4 November 2019.

* Along the [western lane](https://map.baidu.com/@12615492.03,2611859.02,19z#panoid=09004800121911041505027868V&panotype=street&heading=345&pitch=0) and [near the dividing street](https://map.baidu.com/@12615624.32,2611897.85,19z#panoid=09004800121911041504081688V&panotype=street&heading=167&pitch=0), parked cars sit under projecting dark masonry and blue window bands. A narrow tree strip and perforated parking pavers meet the road.
* On the [eastern return](https://map.baidu.com/@12615720.75,2611902.27,19z#panoid=09004800121911041501370858V&panotype=street&heading=167&pitch=0), paired air-conditioning units sit above a shadowed parking bay opposite a roller shutter. The [next lane](https://map.baidu.com/@12615789.04,2611914.13,19z#panoid=09004800121911041502379958V&panotype=street&heading=167&pitch=0) shows the light horizontal slab edge below the dark tiles.
* The [central drive](https://map.baidu.com/@12615758.36,2611874.70,19z#panoid=09004800121911041503157928V&panotype=street&heading=92&pitch=0) and [southern corner](https://map.baidu.com/@12615722.52,2611806.62,19z#panoid=09004800121911041459408798V&panotype=street&heading=92&pitch=0) show pale upper walls, inset glazing, planted edges, short exterior stairs and ground-level parking. The panoramas do not establish present tenants.

[w25]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227758/427169
[w19]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227758/427169
[e25]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227757/427172
[e19]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227757/427172
[s25]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227759/427172
[s19]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227759/427172
[m25]: https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2026_r12/MapServer/4/query?geometry=113.314018%2C22.969457&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json
[m19]: https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2020_r16/MapServer/4/query?geometry=113.314018%2C22.969457&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json

## Looking up from the service lanes

[Look east over the cars on 1019](../index.html#survey/-750.7/-500.72/75.62/20/66/1.7). The [near view](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800121911041501370858V&from=PC) shows round fan grilles, short steel supports and a tall unit between lower cabinets. The [opposite edge of the panorama](https://mapsv0.bdimg.com/?qt=pdata&pos=1_0&z=4&sid=09004800121911041501370858V&from=PC) continues the narrow horizontal masonry courses. Compare the [next lane](https://mapsv0.bdimg.com/?qt=pdata&pos=1_5&z=4&sid=09004800121911041502379958V&from=PC) with two units side by side. Both cameras date to 4 November 2019.

Using the [local projection](estate-north-gaps.md), the camera centres fall near (−748, −506) and (−685, −517). The model puts the banks along the facing walls of rows 7 and 8. The exact bays, cabinet spacing and repetition of the pairs and trios are estimates.

The twenty units reuse the existing nearby condenser model. Removing eight static trays, sixteen boxes and their front panels saves 320 static triangles. Each visible close unit adds 186 triangles per pass. At (−756.46, −523.21) facing east with shadows refreshed, desktop draw calls rose from 1,757 to 1,759 and triangles from 5,694,258 to 5,699,198. The masonry still uses the same 64 px texture allocation.

[The walk](../tests/west-park-walk.cjs) follows lanes 1019, 1015 and 1017 between the two views, then retraces the route. Desktop Chromium and touch WebKit each completed 522.12 m with a maximum step of 2.84 cm and no WebGL errors.
