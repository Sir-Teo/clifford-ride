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

## Checks

The [tests](../tests/breeze-annex.test.mjs) compare survey, collision and rendered extents and sample the whole pavement joint. Desktop Chromium and touch WebKit traversed the approach, turned at the door, continued around the west wall and returned to the bend with the same walker. Largest vertical change was 10.7 cm and both WebGL checks were clean. The model uses 177 paving quads and 53 boxes, up to 990 triangles, with existing materials.
