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
