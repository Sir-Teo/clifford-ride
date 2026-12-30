# The four western lawns by the roundabout

Look towards the [green 2 at the cabinet](../index.html#survey/-114.5/14/33/6/61/1.72), [turn towards the clipped bed](../index.html#survey/-114.5/-1.1/75/1/70/1.91) or [look across the seats](../index.html#survey/-104/33.9/77/1/62/2.1). The four pairs at the southwestern end of 绿怡居 continue the [survey of the five northern pairs](luyi-west.md). The original roofs, entrances, numbered lanes, vehicle positions and the walkway through the shelter are unchanged.

## Walking across the lawn

Choose **Walk** in the seat view. The camera at (−104, 33.9) stands on grass between the stop and the two low seats. Walk east to (−79.4, 33.9) to pass both seats, then turn back towards the shelter pavement at (−112, 33.9). The [view through the trees](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030956085179B&from=PC) shows open grass. The model keeps the approach unpaved. The edges of the walkable strip are estimated to leave the bushes and private garden screens clear.

Run `node tests/lawn-walk.cjs` with the local source server. The [walk](../tests/lawn-walk.cjs) follows that line in both directions and returns to the starting point. Full Chromium and compact WebKit each covered 114.40 m with a largest height change of 8.98 cm per tick.

## Two different green plates

The views are Baidu panoramas from 3 May 2017. The [side view of the 2](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030956136389B&from=PC) places it past the right edge of the cabinet. The [clearer face](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030956123349B&from=PC) and [bins below](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030956123349B&from=PC) locate the plate on the residential side of the short drive.

| Camera metadata | Local camera x, z in m | NorthDir | Bearing towards the 2 |
|---|---|---:|---:|
| [Beside the avenue](https://mapsv0.bdimg.com/?qt=sdata&sid=09004800011705030956136389B&from=PC) | −126.15, 15.75 | 290.67° | about 82.7° |
| [On the bend](https://mapsv0.bdimg.com/?qt=sdata&sid=09004800011705030956123349B&from=PC) | −123.00, 22.17 | 299.06° | about 58.2° |

The bearings intersect near (−109.1, 13.6). This falls on the fitted carriageway. The [post](../cuiyi-signs.js) stands at (−109.73, 11.43), west of the two bins and clear of the kerb. Its bearing and height are estimates. The eastern plate stays where it was. The [祈福大道 plate](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030956157909B&from=PC) is distinct. Compare its [position across the drive](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030956172619B&from=PC). Those two views place it west of the residential district. This pass leaves the avenue itself alone.

## Corners and gardens

[Esri Wayback 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227765/427181), [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227765/427181) and the [tile to the south](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227766/427181) show the end roofs stepping away from the avenue and the broad gaps under the trees. The aerials differ by a few metres. The model uses the existing corners. These are zero-based source building indices.

| Homes | Evidence at eye level |
|---|---|
| 547 and 545 | [Air conditioner and narrow lights at Fifth](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030956232469B&from=PC), [wall and projecting corners](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030956218959B&from=PC), [light canopy towards Third](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030956193139B&from=PC). |
| 534 and 543 | [Opposite canopy](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030956172619B&from=PC), [clipped edge and red planting behind the boxy vehicle](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030956157909B&from=PC) and [shaded end by the cabinet](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030956136389B&from=PC). |
| 462 and 461 | The [two seats](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030956085179B&from=PC) and [pale crown](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030956085179B&from=PC) are visible through the opening by the shelter. [Behind the first seat](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030948234729B&from=PC) the tall screen meets a window stack at either end. |
| 459 and 457 | The [view north of the crossing](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030948198119B&from=PC) shows a solid wall beneath the trees, single end windows and a [low bed](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030948198119B&from=PC). [Near the green blind](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030952467759B&from=PC) the right-angled entrance is shared with 460. |

The [plan](../luyi-west-plan.js) checks the ordered corners of each pair. Three of these four pairs have eight corners per outline. Each of the short sides has its own direction. The [windows and brackets](../luyi-west.js) follow the measured tapers. Upper positions hidden by the canopy repeat the lower openings. Condenser counts, grille details, awning depths, planting shapes and seat locations are estimates.

[Site checks](../tests/luyi-west.test.mjs) cover all nine pairs, 72 end windows, nine rear partitions and 18 garden returns. Geometry stays inside the estate and the residential polygon. The checks cover the angle of the new plate, planting beside the cabinet, gate clearances, canopies, benches and the walk to 457. Local rides with parked vehicles covered the eight latest gate approaches, the private drive and the neighbouring streets in both directions. All 30 runs passed in each graphics mode.
