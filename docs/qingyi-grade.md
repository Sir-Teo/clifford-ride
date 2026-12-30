# 青怡十街 · East landing at 1栋

[Look up from 十街](../index.html#survey/-185.8/-553.5/185/11/66/1.71) · [Look down from the door](../index.html#survey/-185.65/-544.45/1/-15/68/1.68) · [Follow the final climb](../index.html#survey/-203/-553.6/90/0/65/1.68)

## Why the entrance tilted

The [east row and compound limits](qingyi-outer.md) place 十街1栋 at the end of the southern row, roof 454. Esri Wayback [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227757/427179) and [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227757/427179) show trees between this row and the shorter group to its north. They support keeping the access and uphill bank within the residential grounds. The trees obscure parts of the approach. Its width, level, steps and gradients are estimates. No camera or engineering survey establishes the exact elevation of this door.

A 12 m terrain interval beneath the approach rose from 10.40 to 15.15 m at z = −556. That put most of the elevation change between the two sides of the footpath. Eight metres out from the door, the old difference was **74.3 cm across 1.88 m**. The two edges now differ by **4.9 cm**.

## Fit

The replacement surface uses 1.5 m triangles. The 6 m wide landing spans x = −188.5 to −182.5. Local eastward rise on the landing is 2.7%. The last 19 m of the lane has a 2.4% crossfall. From x = −205 to the endpoint at −180, the centre line still climbs 2.24 m, with a peak uphill grade below 12.4%. The rest of the rise is on the planted bank east of the path. The outer boundary meets the original terrain at x = −172. Grass beyond the paved area still has a steep slope.

The modified triangles fit between x = −205 and −172, z = −563.5 and −530.5, entirely inside 青怡居 and 祈福新邨. The southwest corner tapers off before 3栋. The northern apartments, fence, surrounding roads and adjoining roofs keep their levels. The exposed foundation at 1栋 keeps the same floor datum, three entrance steps and glazed landing.

## Checks

Run `node --test tests/qingyi-{grade,outer}.test.mjs` and `node tools/compact-map.mjs --check`. The grade test checks every triangle centre against both the bicycle height function and saved map. It also checks the paving above the soil, the two facing approaches, nearby foundations and both polygons. The compact roof file is unchanged. The saved map needs the Qingyi terrain flag to reconstruct the same triangles.

## Following the entrance paving on foot

The [paving index](../qingyi-lanes.js) follows the 1.88 m approach from the first step to the address lane. A walker on this paving stands 55 mm above the terrain. The HUD uses the approach's own street. The index is built from the same fitted strips as the visible paving and leaves the road graph unchanged.

[The strip checks](../tests/qingyi-lanes.test.mjs) sample the centre and both edges of 163 full-detail approaches every 19 cm and check that the doorstep and nearby grass remain outside the strip. The compact layout uses 159 of these approaches and four separately fitted walks in 二街. On both profiles the [十街 test](../tests/lawn-walk.cjs) walks from 1栋 to the lane, heads west and returns 48.58 m in total. The largest change in height per simulation step was 3.27 cm.

The same 12 m grid narrows the search for trees, parked cars and other objects that overlap a path during loading. With the original 122,374 survey items, counting calls to the rotated rectangle test in `qingyiPaths` gave 347,564 before and 1,443 after. All 228 exclusions matched individually. These counts describe one stage of scene construction.
