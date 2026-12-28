# 青怡居 · Planted turning circle and 八街

[Look down on the island](../index.html#survey/-316/-521/0/-84/65/70) · [Western curve](../index.html#survey/-335/-521/22/-5/67/2.3) · [Entering 八街](../index.html#survey/-315/-401/270/0/70/2.28)

## Evidence and limits

[Road 77](qingyi-north.md) continues north from the kettle to a planted turning circle between 九街 and 十街. This is the residential side of the [northern junction](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227756/427178). The small white structure there and the lane leading up to it are outside this pass. The images alone do not establish its function or current access rules. The entire fit, including the apartment work at 八街, lies within (−358, −550) to (−275, −365), over 150 m inside the estate polygon. The [earlier street survey](qingyi-circle.md) found no close Baidu camera for this loop.

Esri World Imagery Wayback shows vehicles parked nose-in around a central group of trees, additional rows on the northwest and northeast arcs and shorter groups in the southern half. The houses to the west constrain the rear of those spaces.

| Release | Images | Reading |
| --- | --- | --- |
| 45134 | [West](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227757/427177) and [east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227757/427178) | Short groups on both sides near the northern mouth. |
| 13192 | [West](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227757/427177), [east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227757/427178) and [southwest](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227758/427177) | The west row continues around the curve, interrupted beside the apartment corner. |
| 12718 | [West](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227757/427177), [east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227757/427178) and [southeast](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227758/427178) | Fewer cars are visible under the trees in the east. The outer parking ends before the north lane. |

## Interpretation

The [model](../qingyi-turn.js) keeps all 16 existing outer vehicles. Fourteen original bay templates and two vehicles without templates now fit five short arcs of 19 spaces total. Vehicle centres sit at radius 25 m about (−315.55, −521.8). This is approximately 3 m farther out than their old placements. The 5.5 m loop stays open along with the inner parking apron. The two isolated southern spaces used in the game have lower confidence due to trees. Divider paint, occupancy, apron width, wheel headings and planting are estimates. The road, centre trees, inner parking and northern access remain in place.

Both graphics modes share the four fronts on 八街 next to 青怡路. The [remaining 八街 fronts](qingyi-upper.md) follow the same passage. The [western](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227759/427177) and [eastern](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227759/427178) rows agree with the spacing of the footprint records for 八街9栋, 11栋, 12栋 and 16栋. A dark rectangular patch over the southeast corner in release 13192 does not establish a separate building. The five-storey balcony and door details reuse [nearby 六街 examples](qingyi-fronts.md). The [private link](qingyi-lanes.md) is inferred.

Run `node --test tests/qingyi-*.test.mjs tests/parking-pose.test.mjs tests/compact-grounds.test.mjs tests/road-wear.test.mjs`. The circle tests check all 64 outer tyre positions, lane clearance, apartment corners and the unchanged approach geometry.
