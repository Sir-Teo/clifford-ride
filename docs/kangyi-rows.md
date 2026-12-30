# The three inner rows beside 康怡一街 and 二街

Between the [five recessed stairs](kangyi-slots.md) there are 25 more residential outlines. In both graphics modes each has an entrance, an opening through its garden rail and a walk to the near kerb. [Look along the north lane](../index.html#survey/-416/689/180/13/75/1.72), [approach the east end of 二街](../index.html#survey/-174/729/213/11/77/1.8) or [look across the southern lane](../index.html#survey/-263/769/180/12/74/1.71).

## What the imagery resolves

The [western](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227775/427176), [middle](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227775/427178) and [eastern](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227775/427180) Esri images show two rows with a strip of trees between them. The next tiles [southwest](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227776/427176) and [southeast](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227776/427179) pick up the third row. Compare the projection over the paired windows on [the west of 二街](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227775/427176) with [the eastern group](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227775/427179).

Nine roofs share a 22.5 m front with the same centred projection. The [front photograph](https://image5.kfangcdn.com/prod/garden/a99e737860b143efa37765aaaa59b191.jpg-f800x600w) shows a glazed stair between two stacks of curved balconies. The [second view](https://pic1.ajkimg.com/m/5a04a14dcfa96100a4e873e2168cca7a/400x300n.jpg) shows the rails and transoms. Neither view identifies an individual address. Applying that treatment to the middle of these nine fronts is an inference from the repeated plan. It centres the stair on 1007, 1006 and 956 where a generated tree previously pushed the entrance to one side. The other sixteen front walls are different lengths. They keep the original bay choices.

The May 2017 Baidu angles at the two ends of 二街 add more specific evidence.

* [Looking west toward the eastern recess](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030950230639B&from=PC), dark glazing alternates with vertically stacked condenser units. [The next tile](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030950230639B&from=PC) shows a broad, double-edged belt on the pale end wall. Compare [the angle from farther south](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030950250479B&from=PC). This end of 1015 has a single deep notch.
* At 1009 the [western corner](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800011705031015428049B&from=PC) and [second pass along the verge](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705031015458299B&from=PC) show narrow windows behind two additional returns. Foliage obscures much of the wall. Frame widths, the repeated service trays, grille heights and the continuation of the belt are estimates. The [district comparison](kangyi-evidence.md) documents the six-storey interpretation and the conflicting four-level tags.

## Locating the entrances

The table uses OpenStreetMap addresses and the existing game road indices. The address street and the final riding lane can differ. The [footprint index](footprint-sources.json) records each source way. Paving stops about 18 cm from the edge of the asphalt. The exact door, fence and path positions are estimates. The aerial does not resolve every turn of the paths beneath the trees.

| Lane | Buildings from west to east | Street tags on the end buildings |
|---|---|---|
| 491 | 1007, 1008, 1014, 1013, 1004, 1003, 1001, 1002 | [二街 22](https://www.openstreetmap.org/way/1427835474) to [二街 6](https://www.openstreetmap.org/way/1427835469) |
| 492 | 1009, 1010, 1023, 1011, 1012, 1018, 1005, 1017, 1016, 1015 | [二街 19](https://www.openstreetmap.org/way/1427835476) to [二街 1](https://www.openstreetmap.org/way/1427835482) |
| 493 | 960, 958, 1019, 1020, 1006, 956, 957 | [一街 20](https://www.openstreetmap.org/way/1427835427) to [一街 6](https://www.openstreetmap.org/way/1427835424) |

Four generated trees and sixteen shrubs move within their own verges. The existing blue pole moves beside the east entrance of 1015. Two pairs of grates shift 3 m west on the 492 surface grid to keep the walks to 1023 and 1017 clear. The nearest-inlet spacing remains at least 39 m. These are clearance choices. The photograph does not locate those fittings precisely.

[Row checks](../tests/kangyi-rows.test.mjs) cover both profile plans, rail collisions, pavement, grates, parking, posts, planting and both boundaries. The [compact check](../tests/kangyi-compact.test.mjs) caps the additional geometry for the 25 footprints at 90,000 triangles. The roof records, traffic lanes, fleet and total number of plants are unchanged.

## Entrance lanterns along 493

[Look south at building 1006](../index.html#survey/-263.28/769.9/180/10/68/1.68). In the [看房网 courtyard photograph](https://image5.kfangcdn.com/prod/garden/a99e737860b143efa37765aaaa59b191.jpg-f800x600w), two dark wall lights flank the recessed gate under a small red roof. Their lower ends narrow towards the posts. The image establishes a repeated entrance type, but it does not identify this building. The taper, glass depth and folded cap returns are estimates applied to the matching entrances.

Each light uses eight quadrilaterals with the pier closing its back. The [geometry checks](../tests/kangyi-porch.test.mjs) check both lights from two wall bearings. At the linked viewpoint the draw count stayed at 213 on desktop and 205 in compact mode. In both browsers the [21.88 m walk](../tests/kangyi-porch.cjs) passed through the opening in the garden rail, reached the porch and returned along the southern edge of 493. The maximum step was 11.17 cm.
