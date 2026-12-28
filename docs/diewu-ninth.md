# 蝶舞九街 · the ten gardens and the widened junction

## What changed at 青怡路

At approximately (−312.64, 227.59) the two streets meet in a broad paved area. Five editions of the same Esri tile show a change in the centre. The numbers below identify Wayback editions. Labels for the years follow the [nearby imagery series](hospital-court.md).

| Editions | Visible evidence |
| --- | --- |
| [239](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227768/427178) and [29260](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227768/427178) | In 2017 and 2019 a circular feature occupies the centre, with a much wider apron around it. |
| [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227768/427178) and [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227768/427178) | By 2021 and 2022 the centre is clear, with cars perpendicular to the drive on the west side. |
| [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227768/427178) and [the adjoining western tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227768/427177) | The 2025 coverage shows the open surface, with vehicles around the outside. |

The game follows the later layout. Four rounded concrete shoulders meet the two existing carriageways. An estimated 7.91 m outer radius leaves space for the garden entrances. The two through lines retain their course. Six existing angled car and pad pairs move onto the west side, perpendicular to 青怡路. Exact occupancy and pavement finish are estimates, with no assumed painted stripes. Tree and shrub positions shift within the verge to clear the apron and gates.

## East and west ends

The May 2017 Baidu [view at Z 246.21](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030949057579B&from=PC) looks west through the trees at the recessed east wall of building 1073. [The adjacent tile](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030949057579B&from=PC) shows the short elevated railing in front of the outer wing. [The view at Z 258.74](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030949083159B&from=PC) shows the projecting air conditioner, pale piers and long lower garden fence. The [view farther south](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030949097069B&from=PC) shows clipped green planting and bands of pink flowers. These details inform the service windows, grilles and border inside the district. The canopy obscures much of the upper wall, so the lower window spacing is repeated above. The retained tree occupies a break in the low hedge.

At the [western end](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705031014247429B&from=PC) the foreground planting and trees obscure the private gardens. The blue sign position is a gameplay adjustment. At X −448.48 the post stood in the approach to 1072. Moving it 3 m west on the same kerb leaves the gate clear.

## Residential row

From west to east the six-storey export rings are 1072, 1082, 1083, 1091, 1090, 1077, 1076, 1074, 1075 and 1073. Compare [the western roofs](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227768/427176) and [the eastern roofs](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227768/427179). The sections at each end have shorter twin fronts. The two broadest roofs are 1091 and 1076. Three deeper buildings repeat the paired projecting window plan. Pale patches change between captures, so the roofs keep a uniform finish.

Nine sections gain their detailed façades in compact mode. Both modes share the fitted rail openings and return walls. Balcony and trim details follow the [related row to the north](diewu-middle.md). Their exact arrangement remains an inference. Each ground approach retains its stair position and continues to the kerb. The western approach follows its own outward normal even where the perpendicular side lane is closer to the wall.

Run `node --test tests/diewu-*.test.mjs tests/parking-*.test.mjs tests/street-signs.test.mjs tests/compact-grounds.test.mjs`. The tests check the estate and combined district boundaries, gate and post separation, paving height, face orientation, plant clearances and the parked car envelopes. Thirty ride checks per graphics mode covered both directions on roads 482, 483 and 484, the adjacent portions of 85 and 498 and all ten approaches. They completed with parked vehicles retained, moving traffic disabled and no retries.
