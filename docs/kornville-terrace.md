# 康怡雅园 · the end terrace on row B

[Look through the iron fence from 福怡路](../index.html#survey/-499/390/274/-11/61/2.42), [look at the tiled cap and lanterns](../index.html#survey/-510/391/271/8/65/2.15) or [face the private parking pad](../index.html#survey/-508/384/183/-17/60/2.42).

This is the easternmost home in the model's B row, south of the lane ending at x −514.2, z 381.1. B and index 53 are internal references. The [villa survey](kangyi-villas-evidence.md) describes the detached homes inside this branch of 祈福新邨. The change, including the continuation of the [C gate fence](kornville-gate.md), fits between x −541 and −496, z 358 and 404 m. The rectangle is at least 491 m inside the estate. As at C, the actual ironwork stands east of the approximate villa district boundary.

## What is visible

* In the 3 May 2017 Baidu view from 福怡路, [the bonnet disappears behind a white pier](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705031014489059B&from=PC) and [vertical iron bars cross the windows and flank](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705031014489059B&from=PC). The grey saloon is on the garden side of the fence facing south. The short planted bank and taller folded leaves are on the boulevard side.
* [The upper view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705031014489059B&from=PC) shows a short clay cap, pale eave with dark uprights and three red pendants. [A second angle](https://mapsv0.bdimg.com/?qt=pdata&pos=3_14&z=5&sid=09004800011705031014469349B&from=PC) puts the pendants toward the lane end of the terrace. The window divisions, gutter run, support spacing and lamp construction fill in details obscured by foliage.
* The [2021](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227771/427175) and [2025](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227771/427175) releases show the end roofs and dense canopy over the gardens. They cannot establish whether the same car still parks here.

## Fitting and checks

The camera locations and villa grid differ by several metres. The model uses the villa walls and prior C fence as anchors. The six 3.42 m spans, 1.66 m terrace depth, pad at x −508.4, z 390.4 and short L-shaped return to the lane are estimates. The pad has no painted lines. One saloon represents the photographed parking, with estimated body type and paint. Its placement leaves both the street trees and the older palm template clear. Two generated garden trees move just beyond the drive and terrace without changing their order. The lane endpoint and roof outlines stay fixed.

Run `node --test tests/kornville-*.test.mjs tests/kangyi-*.test.mjs tests/parking-pose.test.mjs`. The checks sample the apron against the rider height, test the four tyre positions on the rendered pad, locate the porch posts inside the solid edge and verify that only this end home has the three pendants in the pair. The local ride check covered 1093, 1094, 476 and 477 plus the nearby parts of 649 and 224, at the centre and ±0.69 m in both directions.
