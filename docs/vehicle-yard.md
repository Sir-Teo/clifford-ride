# Folded roofs north of 活力花园

The [vehicle yard](../vehicle-yard.js) covers two long roofs and their end links west of 学院路, around (130, −882) in game metres. A bicycle can enter from the east, pass under the narrow connector and follow the open lane between the roofs. This is a game route. Public access to the real site is unverified.

## What is visible

The Esri World Imagery [western](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227752/427183), [central](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227752/427184) and [southern](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227753/427184) tiles show pale roofs with deep sawtooth edges around a paved yard. Darker, rust-coloured bands follow the northern ridge. Several green rectangular forms extend diagonally beneath the eaves.

The northern roof appears in Wayback imagery from [October 2016](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227752/427184), [April 2022](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227752/427184) and [April 2025](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227752/427184). The [central tile’s source metadata](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2026_r12/MapServer/4/query?geometry=113.32426%2C22.97317&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json) reports an acquisition date of 2 April 2025 and nominal horizontal accuracy of 8.47 m. The roof outlines are estimates and the model includes no source imagery.

## Reconstruction

The northern roof is approximately 122 × 25 m, with about twelve teeth at 8 m spacing. The southern roof spans roughly 107 × 13 m along its main section. Their long axes rise to the east. The paved yard follows the existing terrain and the ridgelines follow its average slope. The structures stand on columns, with collisions on the individual supports and parked vehicles. The aisle remains open.

Ridge heights of roughly 6–7 m, steel trusses, lights, paint, planting and seven unbranded vehicles are interpretations. The imagery does not establish an operator or purpose. A [report on the 2022 passenger terminal move](https://www.sohu.com/a/533957177_100116740) places the former station south of the mall. The game models the named 祈福交通中心 separately near (828, −910).

The overlay preserves source buildings and defers to a later building survey in this parcel. Run `node --test tests/vehicle-yard.test.mjs` for the source guards, plan alignment, canopy meshes, street approach and vehicle clearances.

## The yard from the north and east

In the [central overhead view](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227752/427184) a pale curb and a row of cars run parallel to the northern eave. The parking strip begins about a third of the way along the roof. Along the ridge the orange-brown sheets are darkest towards the east on the side facing the trucks. Compare the [roof view](../index.html#depotroofs) and [aisle at ground level](../index.html#depotbays). The roof mesh changes colour at panel seams to retain this pattern across distances.

The [east start](../index.html#depotlane) points through the gap between the roofs. The seven green shapes are modelled as short box trucks with cab mirrors, louvres, windscreens, wheel hubs and reflective strips. Their type, the eighteen cars, the exact parking layout and the lights under the trusses are estimates. The road data give no public access information.
