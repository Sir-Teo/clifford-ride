# 福怡路 × 绿怡南路 · the 青怡居 corner

[Turn toward the garden](../index.html#survey/-473.12/89.7/34/-9/83/2.28), [look up 福怡路](../index.html#survey/-480/91.3/355/-6/72/2.29) or [ride past the parking row](../index.html#survey/-475/68/355/-7/71/2.34). The [street directory](https://zhongguojiedao.openalfa.com/%E8%A1%97%E9%81%93/%E7%BB%BF%E6%80%A1%E5%8D%97%E8%B7%AF-%E7%A5%88%E7%A6%8F%E6%96%B0%E9%82%A8-%E9%92%9F%E6%9D%91%E8%A1%97%E9%81%93) links 绿怡南路 to 福怡路 and 青怡路 inside 祈福新邨. The [residential listing](https://mfang.58.com/gz/xinfang/xq100452926/xiangqing/) places 福怡路 along the west side of 青怡居. The junction rectangle (−493, 63) to (−452, 102) and parking rectangle (−480, 30) to (−466, 70) are respectively more than 392 m and 376 m inside the estate polygon.

## Reading the corner

The 3 May 2017 Baidu views follow the bus through the junction. The [east approach](https://map.baidu.com/@12616032.23,2611265.85,19z#panoid=09004800011705030958163129B&panotype=street&heading=300&pitch=-10) shows a curved brick footway with yellow diagonal hatching. Two black-and-yellow posts stand near the bus, one tilted. A third is on the other side of the turn next to the [garden drive](qingyi-west.md).

[Beside the crossing](https://map.baidu.com/@12616020.91,2611264.85,19z#panoid=09004800011705030958186259B&panotype=street&heading=346&pitch=-8), the low hedge bends around the lamp. The [middle view](https://map.baidu.com/@12616011.31,2611265.64,19z#panoid=09004800011705030958213999B&panotype=street&heading=339&pitch=-7) and [further west](https://map.baidu.com/@12615999.46,2611266.72,19z#panoid=09004800011705030958242819B&panotype=street&heading=29&pitch=-5) show the stripes continuing across the northbound carriageway.

The shadow of the trees hides much of the east shoulder. The archived [45134 north tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227765/427175) and [13192 north tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227765/427175) show vehicles by the eastern tree line. [South of the seam](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227766/427175) a pale band crosses the avenue.

## Reconstruction

* The two radii, brick colour, lamp height, hash spacing, post lean, tactile paving and precise crossing station are estimated. The [arc](../fuyi-turn.js) joins the retained paving at the same two points in both graphics modes. The post by the gate is clear of the last white bar.
* The game keeps its three parallel cars but shifts them 1.3 m toward the verge. A 30 m recess includes a taper at each end and carries the existing inlet onto its outer edge. Its 1.46 m depth is a clearance allowance. Exact bay count and orientation under the trees are uncertain.
* [Geometry tests](../tests/fuyi-turn.test.mjs) guard both corner joins, tyre heights, crossing clearances and the estate boundary. [Drain tests](../tests/drains.test.mjs) measure all four corners against the pavement in both modes. The routing lines are unchanged.

## Portable posts along the curve

[Stand beside the pair](../index.html#survey/-476/82.2/64/-12/51/1.21). At the east approach on 3 May 2017, the [nearest foot](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030958163129B&from=PC) has a yellow stripe on each visible face. The shaft starts yellow, alternates twice and ends with a short black cap. The [adjoining sector](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800011705030958163129B&from=PC) and [next camera beside the bus](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030958186259B&from=PC) show the upright post and its leaning neighbour. The stripe widths, wrap over the hidden faces and band heights are estimated. The three collision footprints and shaft endpoints stay fixed.

The [post check](../tests/fuyi-turn.test.mjs) holds each assembly at seven pieces. The linked angle submitted 5,828,663 triangles in 1,563 calls in desktop Chromium and 1,792,814 triangles in 1,408 calls in compact WebKit. The reference runs had the same draw counts and 10–12 fewer submitted triangles. The source module grew 89 bytes gzipped. Both browsers completed the [570.54 m junction walk](../tests/fuyi-school.cjs).
