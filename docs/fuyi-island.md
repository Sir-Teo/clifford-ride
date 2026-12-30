# The planted island beside 祈福消防救援站

[Approach from the west](../index.html#survey/-495.54/846.54/104/-11/57/2.29) or [look south from 福怡路](../index.html#survey/-481.63/838.2/189/-9/59/2.29). Follow the right arrows around road 648 and take 湖景一街 east toward [the fire station](fire-station.md).

Desktop previously showed a tiered fountain above the sloping lawn. Phone users saw grass. Both now see a low circular bed with a pale yellow-green border, dark pointed leaves, four lighter crowns, two small blue and white direction boards and two access covers.

## Evidence and placement

* On 3 May 2017 the [west approach](https://map.baidu.com/@12615995.35,2610439.89,19z#panoid=09004800011705031016031169B&panotype=street&heading=105) showed [the board and covers](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800011705031016031169B&from=PC). The [next angle](https://map.baidu.com/@12615996.19,2610432.39,19z#panoid=09004800011705031016047489B&panotype=street&heading=74) separates the two lids from the sign legs.
* The [northern camera](https://map.baidu.com/@12616010.47,2610448.91,19z#panoid=09004800011705031016156699B&panotype=street&heading=188) shows the face of the second board and the back of the first. The [east angle](https://map.baidu.com/@12616016.7,2610440.61,19z#panoid=09004800011705031016128499B&panotype=street&heading=240) distinguishes four rounded crowns above the bed. These views show no lamp poles on the island.
* Compare Esri Wayback [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227777/427175), [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227777/427175) and [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227777/427175). Despite variations in foliage colour, the concentric bed and lawn persist. The [current tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427175) agrees with 12718 and counts as the same view. These images establish the planting. They cannot confirm whether the small boards remain.

Baidu links retain their native camera coordinates. The [model](../fuyi-island.js) locates the centre at (−482.9, 849.8) in game metres from the ring road. It estimates the planted radius at 3.91 m and each sign face at 1.28 × 0.42 m. Plant heights, marker angles, the covers and their finish are inferred. The soil and foliage follow the existing slope.

[Regression checks](../tests/fuyi-island.test.mjs) keep the bed, arrows and covers within the estate and away from moving vehicles. The first version used 788 triangles in existing batches. Removing the old fountain also retires its 13 separate spray meshes. With passing traffic disabled, Chromium desktop and mobile WebKit each walked from (−507, 849.8) around the island twice and back, 184.36 m with 3.42 cm maximum height change per tick. Driving checks in both directions on 20, 647 and 648 passed without retries in both profiles.

## Inside kerb and grass shoulder

Compare the [west kerb](https://mapsv0.bdimg.com/?qt=pdata&pos=5_9&z=5&sid=09004800011705031016031169B&from=PC), [next view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800011705031016047489B&from=PC) and [east shoulder](https://mapsv0.bdimg.com/?qt=pdata&pos=5_9&z=5&sid=09004800011705031016128499B&from=PC). Grass reaches the inside kerb. The [north view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705031016156699B&from=PC) shows the right chevrons, lime border and leaves projecting above it. The old tiled inner pavement has been replaced with grass and a continuous kerb following the 22 road segments. The kerb width of 17 cm, fall toward the two grey-green covers and lid seams are estimates. The outside pavement, sign positions, collision walls and driving line are unchanged.

The new rim uses 220 triangles. Comparing road builds with and without the replacement, the inner edge saves 408 triangles on desktop and 68 on compact. The cover seams add four triangles, for net savings of 404 and 64. The west view stayed at 614 draw calls in Chromium and 248 in mobile WebKit. The lawn uses the existing hedge texture at a smaller scale.

## Walking to 湖景一街

From [福怡路 looking southeast](../index.html#survey/-477/839/133/-9/66/3.5), the trees and standpipe mark the [station side](fire-station.md#the-court-facing-湖景一街). The four adjacent camera positions above establish the order of the arms. Road 648 is a closed driving loop. The [walking routes](../fire-corners.js) use four separate corners outside that loop.

| Approach | Pavement joined |
| --- | --- |
| West road 20, south side | Southern stub 646 |
| Southern stub 645 | Station side of 湖景一街, road 647 |
| Opposite side of 湖景一街 | Northbound 福怡路, road 224 |
| Southbound 福怡路, road 649 | West road 20, north side |

The turn coordinates, southern turnarounds and ramp are fitted to in-game road edges and clearances. They are estimates. The 20 m intervals in the code index four walking lines and do not represent surveyed distances around the ring. Pedestrians can walk into the corners from either end. New pedestrians start on the arms, keeping them off the grass and out of the circulating lane.

* The [pedestrian checks](../tests/fire-corners.cjs) exercise both directions at two speeds per corner. The [player checks](../tests/fire-corners-walk.cjs) cover four out-and-back trips totalling 500.21 m in each browser. These are independent walks. None assumes an unmarked crossing between the four corners.
* The return between the low tree walk and the high kerb had a 22.69 cm vertical step in one simulation tick. The [sloped paving](../lakeview-verges.js) brings the largest step on the station walk down to 5.44 cm. The north side originally stepped down about 13 cm at road 498. The [graded returns](station-return.md) now bring that down to 3.91 cm per tick.
* The [drive](../tests/fire-island-drive.cjs) uses normal steering around the island in two separate trips, 169.56 m from 649 to 647 and 148.59 m from 647 to 224. Moving traffic is off and parked cars remain solid. The westbound line stays near the road centre past the three parked cars at x −375.5, −381.7 and −387.9. This checks one vehicle's passage. It does not establish two-way clearance.
