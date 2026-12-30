# 山泉居 · Parking on the southern bend

[Turn into the shade](../index.html#survey/-1183.5/380.49/304/-12/72/2.32) and follow the concrete road north to [九街](shan-ninth-road.md). [Look back across the turn](../index.html#survey/-1191.4/368.22/190/-8/76/2.35) to see the tapered bank of grass pavers below the apartments.

## What is visible

* On 3 May 2017, the [westward Baidu camera](https://map.baidu.com/@12615240.63,2610966.17,19z#panoid=09004800011705031034537989B&panotype=street&heading=304&pitch=-11) showed a blue car and a dark one occupying separate angles on the outer shoulder. A third car faced out from the shadow of the trees. White inserts divide patches of open-cell paving.
* The [camera around the corner](https://map.baidu.com/@12615234.63,2610970.46,19z#panoid=09004800011705031034519079B&panotype=street&heading=293&pitch=-12) resolves two round covers between the cars, a tree against the end wall, a dark green cabinet, low planting and a bent-arm streetlamp beside the bins. The [reverse view](https://map.baidu.com/@12615232.05,2610979.44,19z#panoid=09004800011705031034493149B&panotype=street&heading=159&pitch=-7) shows the slope of the pavers and the canopy between the apartments.
* [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227770/427165) corroborates the turn and the direction of the parked vehicles. Tree cover obscures part of the inner edge. The imagery captures different vehicles over time.

## Fit and limits

Three stalls follow two short tangents within the existing mapped bend. Seven tapered panels fill the land between the pads. The [surface and bike support](../shan-bend.js) use the same triangles. The road, its drains and its speed table retain their previous positions. The dark cabinet has no legible number. Its use, depth and internal arrangement are unknown.

The [tests](../tests/shan-bend.test.mjs) check the two outer covers, the inner square, parked directions, terrain contact and the extent of the crowns against both 祈福新邨 and 山泉居. A 9.5 m buffer of the whole bend reaches past the district line on the southern side. This pass leaves that side and the fence beyond it alone. The precise stall widths, vehicle types and paint, trees, foliage, lamp height and cabinet details are estimates.

## Inner bay and departures on 22

From the [camera looking across the inner bay](https://mapsv0.bdimg.com/?qt=pdata&pos=2_4&z=4&sid=09004800011705031034537989B&from=PC), a dark square sits at an angle to the grid beside the shaded car. A [second view from the north](https://mapsv0.bdimg.com/?qt=pdata&pos=2_4&z=4&sid=09004800011705031034493149B&from=PC) confirms the dotted lines following the curve. Both are dated 3 May 2017. The [game view](../index.html#survey/-1183.5/380.49/21/-29/64/2.32) places the cover relative to the adjacent car and the rear of the parking fan. Its 75 cm width, rotation and exact position are estimates. The frame and centre use ten triangles in the existing plain material. The dividers use the edges of the existing grass-block texture.

Run `node tests/west22-drive.cjs` against the local source build. The [check](../tests/west22-drive.cjs) starts on foot with the other parked cars in place and passing traffic paused. All three pull forward and turn right. The two on the outside straighten earlier and continue east. The inner driver holds the turn longer and continues north towards 九街. Both full Chromium and touch WebKit finished with displacements of 38.50 m, 42.42 m and 39.32 m respectively. Each car stopped with both ends in road 22 and space to get out.

Base geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Baidu and Esri imagery was used for comparison only.
