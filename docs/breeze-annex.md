# 迎风阁 · Outside the bend of road 14

[Approach from the south](../index.html#survey/-951/261/354/6/71/3.4) or [look over the low roof toward 毓秀小学](../index.html#survey/-954/271/0/-23/56/16). A pale building stands between the curve and the boundary behind the school hall. The west side of the building opens onto a small paved area. The game keeps the entrance closed and the walk outside the school fence continuous.

## Matching the site

The same shape appears across five Esri World Imagery Wayback editions. The adjoining tiles at zoom 19 meet across the west part of this roof. The numbers identify imagery editions. The [district dates](huoli-annex.md) provide approximate chronology, with no independent capture dates for this corner.

| Edition | West tile | East tile | Visible evidence |
| --- | --- | --- | --- |
| 239 | [427168](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227768/427168) | [427169](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227768/427169) | Pale edge around a dark rectangular roof. Short projections at the middle of each side. |
| 29260 | [427168](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227768/427168) | [427169](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227768/427169) | The oblique view separates a pale south wall from the roof and shows a row of vehicles to the west. |
| 45134 | [427168](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227768/427168) | [427169](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227768/427169) | A clear south apron and vehicles at the bend confirm the orientation. |
| 13192 | [427168](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227768/427168) | [427169](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227768/427169) | The roof is separate from the hall, with a strip of green between the two. |
| 12718 | [427168](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227768/427168) | [427169](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227768/427169) | Vehicles beside the west wall and on the south side give a scale check. |

I converted the Web Mercator tiles to local metres and checked the road curve and the hall to the north. The [roof plan](../estate-annexes.js) is 17.8 × 12.4 m at (−953.8, 234.6). Roof displacement between views and the difference between the two road alignments leave several metres of uncertainty. The [school entrance and track panoramas](yuxiu-evidence.md) locate the neighbouring school, but do not show the street face here. The closest camera in the local survey is about 145 m away.

The identification ends at the building outline. Its occupant, link to the school, interior levels and façade are unverified. The model uses a single shell with a roof 7.38 m above centre grade. The high windows, closed doors and trim are estimates. No name or independent public entrance is claimed. The paving adapts to the existing slope and meets the north footway of road 14. Existing parked vehicles stay in place.

## The west pavement

In [edition 239](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227768/427168) the pale strip extends from the vehicles along the west wall to the bend. [Edition 12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227768/427168) shows three vehicles facing the school boundary with open ground on the road side. The [Baidu return views and Bilibili skyline previews](breeze-evidence.md) do not resolve the paving pattern or door. The [west approach](../index.html#survey/-964.6/244.4/13/-14/72/1.83) now connects the hardstanding to the front apron and road 14 pavement. The width, paving material and 2.7 m transition to the footway are estimates. The model leaves the school boundary unchanged.

## Checks

The [tests](../tests/breeze-annex.test.mjs) compare the walking surface with the rendered paving at the vertices and triangle centres. Cutting the paving at terrain slopes and the two edges of the ramp reduced the batch from 177 to 26 quads. The 53 boxes are unchanged. On the [61.14 m walk](../tests/breeze-annex-walk.cjs) around the west wall and front door, the largest height change per tick fell from 18.6 cm to 7.0 cm in both desktop Chromium and touch WebKit. Each rendered 302 fewer triangles from the west approach with the same draw count.
