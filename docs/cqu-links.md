# C区 · Four footpaths between the terrace rows

Walk south from [福华一街](../index.html#survey/519/-575/180/-5/60/1.9). The gaps between the middle and eastern groups line up across 二街, 三街 and 五街, ending at 六街. [Look north](../index.html#survey/519/-493/0/-8/52/2.1) from 三街 for three blue bins, then [turn south](../index.html#survey/519/-493/180/-8/52/2.1) towards the globe lamps.

## Evidence

Baidu's 2 May 2017 cameras show separate paved openings at the ends of these four blocks.

* [一街 looking south](https://map.baidu.com/@12617099.08,2611976.24,19z#panoid=09004800121705021728032639B&panotype=street&heading=194) and [二街 looking north](https://map.baidu.com/@12617097.31,2611936.80,19z#panoid=09004800121705021613377799B&panotype=street&heading=0) show square paving, trees, pots and two dark bins beside one blue one.
* [Facing south on 二街](https://map.baidu.com/@12617097.31,2611936.80,19z#panoid=09004800121705021613377799B&panotype=street&heading=180) the tiles continue between the end walls. The [reverse view](https://map.baidu.com/@12617101.58,2611892.06,19z#panoid=09004800121705021612207389B&panotype=street&heading=0) shows three blue bins at the entrance and low groundcover.
* [三街 looking south](https://map.baidu.com/@12617092.24,2611891.87,19z#panoid=09004800121705021612182049B&panotype=street&heading=180) shows the paired globe lamps. [Looking back from 五街](https://map.baidu.com/@12617091.39,2611847.17,19z#panoid=09004800121705021615507389B&panotype=street&heading=35) shows the tree, lamps and blue, black and blue bins.
* [From 六街](https://map.baidu.com/@12617091.42,2611803.12,19z#panoid=09004800121705021614542239B&panotype=street&heading=32) the narrow walk goes north past another group. A car obscures the return on [五街](https://map.baidu.com/@12617100.77,2611847.11,19z#panoid=09004800121705021615482509B&panotype=street&heading=218).

[Wayback from 6 April 2022](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227758/427189) places the break near the eastern edge of the tile. The [local metadata](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2025_r12/MapServer/4/query?geometry=113.328046,22.969526&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json) gives 0.5 m resolution. The [north](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227757/427189) and [south](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227759/427189) tiles confirm the roof gaps. Aligning each Baidu camera with its street axis corrects up to about 5 m of northward displacement. The game follows the [fitted roof ends](../cqu-site.js) at x 518.73–519.72.

The estimated 1.7 m paving, exact alignment under canopy, 16 smaller trees, globe heights and bin pads are illustrative. Bins sit to the side for clearance. The links are pedestrian surfaces within the continuous world. The road graph stays unchanged. On 263 and 684–686 only the junctions had close survey views in this pass. The [二十二街 photo](cqu-evidence.md) shows the frontage. It cannot establish equivalent cross links there.

## Checks

The [tests](../tests/cqu-links.test.mjs) check both district boundaries, road clearance and the walking surface. A continuous trip from (519.04, −575.10) to (519.72, −411.84) and back covered 326.54 m in desktop Chromium and touch WebKit. Both retained the same walker, with peak step 0.1094 m at the 二街 kerb and zero WebGL errors. Compact Chromium at 1032 × 632 looking north from 三街 rose from 574 calls and 884,665 triangles to 579 and 927,057. The [module](../cqu-links.js) is 1.6 KiB gzipped and reuses existing materials.

## Northern circuit and Fifth Street garden

The [new circuit](../tests/cqu-north-walk.cjs) starts at the north end of the four links. Walk west on First, then alternate east and west along Second, Third, Fifth and Sixth, using 福荫路 and 福华路 to change streets. Return north along all four paths. The 1,012.42 m test preserves the walker and checks the estate boundary every 20 cm. Chromium and mobile WebKit both measured a maximum step of 10.98 cm, down from 21.35 cm over the same line. Five transitions previously exceeded 17 cm.

The shared streets have parallel walking lines inside the kerb, narrower on the parked side. The two avenues use the pavement. On 福荫路 the east line bends out around a pinch point near station 877. The new strips of four paving stones make an intermediate step between the avenue pavement and the garden approach on the inner corners. Their width, material, raised surface at 14.5 cm and precise locations are design estimates for the game. They are not visible on a measured survey. [Check the first turn](../index.html#survey/424/-576/223/-26/77/3.4).

On 2 May 2017, [the camera by the footpath](https://mapsv0.bdimg.com/?qt=pdata&pos=4_3&z=5&sid=09004800121705021615482509B&from=PC) shows low front walls, planting and gates on Fifth Street. Farther east the [pink cloth](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800121705021615434319B&from=PC) hangs over the boundary beside [two garden pinwheels](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021615434319B&from=PC). The latter camera at Baidu Mercator (12617119.51, 2611847.25) falls near (539, −453) in the [local fit](estate-west.md). The model uses the north row and [nearby entrance](../index.html#survey/539/-452/0/-6/78/1.7). The exact doorway, cloth pattern, height and blade count are inferred. These are historical details, with no claim that the objects remain there.

At (537, −452) facing north, the garden adds 82 triangles to both profiles using the existing metal batch. Draw calls held at 756 and 372. The landings added 378 visible triangles with 689 calls unchanged in the compact first-turn view.
