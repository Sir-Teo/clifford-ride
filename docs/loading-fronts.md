# Road 1064 · Loading platforms at the foot of the hill

[Look across the yard](../index.html#survey/1196/-578/171/3/59/2.5), [inspect bays 19 and 20](../index.html#survey/1190/-550/187/-16/66/2.1) or [turn east to the shorter hall](../index.html#survey/1228/-559/80/3/63/2). The approach continues south from the [numbered buildings at 中创汇](warehouse-fronts.md).

## Matching the roofs

| Source building | Scene roof | Loading elevation | Reading |
| --- | --- | --- | --- |
| 5363 | 1787 | From (1258.4, −528) to (1147.5, −543.6) | About 112 m along the wooded hillside. The eastern end meets the other hall. Bays 12 to 24 face the entrance. |
| 5364 | 1788 | From (1275, −590.9) to (1242.3, −526.7) | About 72 m at a different angle, alongside 2栋. Bays 01 to 11 face west across the yard. |

The [Esri west tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227757/427198), [long canopy](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227757/427199) and [east return](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227757/427200) show the continuous paved court, change in roof direction, canopy shadows and trailers at right angles to both loading edges. The [local imagery metadata](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2026_r12/MapServer/4/query?geometry=113.33472%2C22.96985&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json) give 2 April 2025 and 0.5 m source resolution. Compare the [earlier east roof in release 29260](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227757/427200).

## Details from the street

- On 3 May 2017, the [view below bays 21 to 24](https://map.baidu.com/@12617812.61,2611949.05,19z#panoid=09004800011705031449090079B&panotype=street&heading=184&pitch=4) shows round white plates with red numbers, pale hinged doors, short handles and corrugations. Turning toward 19 and 20 reveals dark seals, hanging tyres, a crosswise dark strip and a yellow 20 between broken guides. The [oblique view](https://map.baidu.com/@12617816.87,2611957.8,19z#panoid=09004800011705031449070059B&panotype=street&heading=155&pitch=5) adds the pallets and the concrete platform edge.
- On 4 November 2019, a [wide view beyond the gate](https://map.baidu.com/@12617826.74,2611978.54,19z#panoid=09004800121911041707020448V&panotype=street&heading=174&pitch=5) places both elevations against the hill. The [long elevation](https://map.baidu.com/@12617848.35,2611965.59,19z#panoid=09004800121911041707521618V&panotype=street&heading=205&pitch=4) has a [dark opening with strip lights](https://map.baidu.com/@12617859.41,2611962.37,19z#panoid=09004800121911041707536148V&panotype=street&heading=201&pitch=5) above its middle doors. The [approach through the arch](https://map.baidu.com/@12617841.5,2612005.19,19z#panoid=09004800121911041706519868V&panotype=street&heading=206&pitch=3) shows two white cargo bodies with double rear doors at the western end.
- The [east return](https://map.baidu.com/@12617869.62,2611958.87,19z#panoid=09004800121911041707553028V&panotype=street&heading=93&pitch=2) mixes hinged doors, dark open bays and roller shutters with paired windows. Its platform is lower and has fewer tyres. The visible numbers include 02, 03, 04 and 07 through 10.

## Estimates and checks

[The model](../loading-fronts.js) uses the 2019 upper opening and parked cargo bodies with the older close-up for the smaller fittings. Some door numbers are inferred from the sequence. Spacing of 6.16 m and 5.72 m, platform lifts of 1.22 m and 0.67 m, roof rises, rear walls, the interpretation of the dark floor strip as drainage, support legs, exact tyre count and light intensity are estimates. The grey gabled addition seen beyond 24 is outside the two export footprints. Its extent and present use are unconfirmed.

Both halls take their base from the long loading edge near 17.05 m. The taller ridge is about 27.3 m and the lower one about 25.31 m. The concrete sits 85 mm over the game terrain and follows each of its triangles, including the rise west of the gate. This overlaps the gate paving by one metre down the middle. The wheel lookup uses the same footprint and adds 6 to 11 mm over the drain.

Run `node --test tests/loading-fronts.test.mjs tests/warehouse-fronts.test.mjs tests/warehouse-grade.test.mjs tests/map-snapshot.test.mjs`. The checks cover roof identity, hillside clearance, collision outlines, duplicated street objects, wheel heights, numbered plates, strip lights and the two graphics profiles. Chrome checks included the street views above and an overhead pass.

### Western parking court

[Look west over the parking rows](../index.html#survey/1144/-567/243/-42/69/46). The Esri aerial tiles [northwest](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227756/427198) and [southwest](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227757/427198) show parking continuing along the western edge towards a narrow diagonal shed. The same edge appears in Wayback release 13192 [above](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227756/427198) and [below](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227757/427198) the tile boundary. The vehicles and painted rows differ between captures. Neither source fixes current occupancy or an exact capture date.

Using the game's origin and the XYZ grid in tools/layout_overview.py, the shed edge runs approximately from (−66, −73) to (−72, −39) in the gate's local coordinates. The reconstruction extends the concrete up to that edge. The footprint is approximate. The game retains its generated parking layout. The narrow shed itself and the full strip west of the concrete remain unresolved.

A driver can now turn from the deep parking rows onto the dispatch apron and reach the gate beyond the initial bay clearance radius. The model uses the same clipped surface for wheel support and the concrete, keeping the kerbs, parked neighbours and gate equipment solid. The [northeast replay](../tests/yard-drives.cjs) includes departures from both sides of the loading court. These simulated connections do not establish public access to the premises.
