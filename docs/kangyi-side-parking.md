# 康怡径 and the 青怡路 butterfly pools

The four parking rows are west of 祈福大道, inside the main 祈福新邨 boundary. Road numbers refer to the game export. Coordinates are metres east and south. The changes on road 85 are confined to the section by 康怡居 and the adjoining 蝶舞七街 entrance. The [earlier five street rows](kangyi-streets.md) and the [蝶舞轩 parking](diewu-corners.md) retain their locations.

## What can be seen

[Esri World Imagery near 蝶舞七街](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227770/427178) and the [next tile south](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227771/427178) show two blue basins flanking the street. [Fang's 蝶舞轩 garden view](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/26/c4741bae-1f66-4104-bb62-865623ea286f/1400x1050.jpg?t=1) shows the butterfly ornament by the water and the gate motif. The model keeps its existing six butterflies, stone screens and two bowls. The rounded outer ends, exact dimensions, ornament count and colours are estimates. Compact mode now shares the water and collision boundaries while using fewer triangles on the wings, globes and metal rings.

[The west bend](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227772/427177) and [the east side](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227772/427178) show clusters of vehicles, many perpendicular to the kerb. [Fang's 康怡居 lane](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/30/f200230f-02ee-405a-b989-14f2a733614e/1400x1050.jpg?t=1) confirms nose-in parking under mature trees in this district. The exact street in that photo is uncertain. [Andy's aerial at 03:00](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=180) identifies the apartment group across the avenue. The [Baidu views](diewu-corners.md) from the avenue give little detail under this canopy.

## Parking layout

All 71 original vehicles remain visible. The model moves 36 existing pads, supplies 35 missing ones and transplants 139 low shrubs. The tree trunks stay in place. The counts describe the game, as tree cover hides individual stalls in the imagery.

| Road | Cars | Placement in the model |
| --- | ---: | --- |
| 85 青怡路 | 17 | Fourteen nose-in on the outside of the bend and three parallel north of the water. Both pool approaches stay open. |
| 253 康怡径 | 24 | Nineteen nose-in along the outer verge. Five parallel where the two approaches narrow at the south end. |
| 491 | 24 | Parallel on the [southern lane](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227775/427177). Orientation is estimated to preserve entrances under the trees. |
| 497 | 6 | Parallel along the short western link. Spacing is estimated between the trunks. |

## Raised paint

The transverse bands on [康怡径](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227773/427177) and [青怡路](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227772/427178) fall near (−338.13, 555.19) and (−306.28, 543.06). At the fountain the [archived north approach](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227772/427178) and [another release](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227772/427178) support a third band near (−290, 478.85) on road 618. No matching band was clear on the south approach, 617. The game fits the centres to its road mesh and uses its usual 5 cm raised profile. Height, painted repeat count and construction are inferred.

## Reproduction

Run `node --test tests/kangyi-side-parking.test.mjs tests/speed-humps.test.mjs` for the parking and road checks. The first test file checks the original and new coordinates against the main estate polygon, then checks all 284 tyre contacts in each profile. In [the local ride diagnostic](../tools/estate-rides.cjs), use `SELECT='^(85|253|491|497|617|618|487|488|490|492|494|496)$'` with each of `QUALITY=compact` and `QUALITY=full`. Before this pass the reverse run on 85 and the forward runs on 253, 491 and 497 needed retries. All 24 directions per profile finished on the first run after the parking moves.

Imagery remains with its publishers. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
