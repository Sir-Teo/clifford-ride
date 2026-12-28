# C栋 and the pale shed at the freight gate

[Look northwest from the entrance](../index.html#survey/1190/-578/327/9/70/2.4), [stand beside the roller door](../index.html#survey/1196/-592/6/8/70/2) or [look across the yard at both staircases](../index.html#survey/1148/-574/20/12/65/2).

## How the two wings fit

The [east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227756/427199) and [west](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227756/427198) halves of Esri Wayback release 45134 show a long pale roof with a short return toward the gate and a weathered, broader roof alongside it. Compare [release 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227756/427199) and [release 12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227756/427199). The photos below put the rounded concrete corner next to the shed's door, in the same compound. The white block across the parking area is separate.

| Baidu street view, 4 November 2019 | Visible detail |
| --- | --- |
| [Entry from the south](https://map.baidu.com/@12617826.74,2611978.54,19z#panoid=09004800121911041707020448V&panotype=street&heading=327&pitch=10) and [wider approach](https://map.baidu.com/@12617819.42,2611970.8,19z#panoid=09004800121911041707048568V&panotype=street&heading=355&pitch=10) | Three levels, the red C on the curved corner, continuous upper glazing, grilles, weathered switchback stair, red entry steps, air conditioners and a narrow canopy over a partly open shutter. |
| [Beside the gate](https://map.baidu.com/@12617836.41,2611996.5,19z#panoid=09004800121911041706537558V&panotype=street&heading=345&pitch=8) and [farther up the lane](https://map.baidu.com/@12617841.5,2612005.19,19z#panoid=09004800121911041706519868V&panotype=street&heading=295&pitch=8) | Wide greenish roller, dark bay, pale projecting eave with exposed steel, two sets of divided windows and a ribbed upper wall. |
| [Long gallery](https://map.baidu.com/@12617790.48,2611989.16,19z#panoid=09004800121911041707117948V&panotype=street&heading=15&pitch=9) and [west entrance](https://map.baidu.com/@12617751.29,2612011.46,19z#panoid=09004800121911041707181698V&panotype=street&heading=70&pitch=11) | A dark railing above ground-floor casements, partly enclosed upper bays under a metal cover, drainpipes and a second stair facing the side passage. |

## Reconstruction and checks

[The model](../logistics-shed.js) keeps source building 5357 and scene roof 1781. Its replacement outline follows both roofs, with a short stair projection and a setback at the side door. Eleven generated cars previously occupied the new wall and stair footprint. The [gate apron](../freight-gate.js) reaches both roller doors. The geometry behind the shutters gives a view into the bays. They remain outside the rideable area.

Measurements are estimates. Distances run northeast from the south end of road 1064. The main wall is about 18 m west of the centreline, the shed about 9 m west. The concrete wing runs from 6 to 24 m along the road and the shed from 19 to 38 m. The map records the 11.74 m parapet height above the service threshold. The lower shed eave sits about 5.1 m above that threshold. The [terrain estimate](warehouse-grade.md) rises toward the west. Lower windows and the west stair are fitted to that rise. Concealed roof edges, stair counts, glazing, interior light, weathering and shutter positions are approximate. No current occupancy or access is inferred.

Run `node --test tests/logistics-shed.test.mjs tests/freight-gate.test.mjs tests/warehouse*.test.mjs tests/loading-fronts.test.mjs tests/map-snapshot.test.mjs`. Checks include stable IDs, gate clearance, parking, stair contact, both thresholds, the roof envelope and the two rendering profiles. Chrome checks included daylight and night views at the gate, a view from above and both approaches along the yard.
