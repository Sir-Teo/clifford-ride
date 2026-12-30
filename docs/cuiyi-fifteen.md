# 绿怡十五街 · 597

Look [west from 绿怡东路](../index.html#survey/99/-432.3/270/-3/54/2.32), [east from 祈福大道](../index.html#survey/-129/-432/90/-7/50/2.35) or [towards the stairs at No. 25](../index.html#survey/-98/-431.1/0/-3/61/2.16).

The estate survey places all 229 m of the original line inside the first 祈福新邨 polygon, with at least 378 m to its boundary. The 14 adjoining roofs are at least 397 m inside. The [west](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227758/427181), [middle](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227758/427182) and [east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227758/427183) aerial tiles show seven roofs on each side. One rectangular four-storey building at the west end breaks the pattern of paired five-storey walk-ups.

| Survey roofs, west to east | Access |
|---|---|
| North · 5256, 802, 803, 813, 812, 811, 810 | No. 25 and six shared entrances. Roof 810 keeps its [existing model](cuiyi-east.md) beside path 576. |
| South · 814, 809, 808, 807, 806, 805, 804 | Seven shared entrances. The eastern three keep their entrances on path 577 and gain street-facing gates. |

## Evidence from May 2017

The [east panorama](https://map.baidu.com/@12616639.68,2611824.72,19z#panoid=09004800011705030939028679B&panotype=street&heading=270&pitch=-6&l=19&tn=B_NORMAL_MAP) shows garden rails, pale pillars, circular reliefs on the curved landings and terracotta hoods. The [south landing](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705030939028679B&from=PC), [rubber strip](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030939028679B&from=PC) and [red car and blue umbrella](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030939028679B&from=PC) help locate the opening. The [north](https://mapsv0.bdimg.com/?qt=pdata&pos=1_3&z=4&sid=09004800011705030939048879B&from=PC) and [south](https://mapsv0.bdimg.com/?qt=pdata&pos=1_4&z=4&sid=09004800011705030939010639B&from=PC) approaches show pale tiled end walls, condenser shelves and exposed service pipes.

The [west view](https://map.baidu.com/@12616388.94,2611824.08,19z#panoid=09004800011705030945569089B&panotype=street&heading=98&pitch=-8&l=19&tn=B_NORMAL_MAP) shows cars angled into the north verge. The [adjacent frame](https://map.baidu.com/@12616389.79,2611817.01,19z#panoid=09004800011705030945557379B&panotype=street&heading=87&pitch=-1&l=19&tn=B_NORMAL_MAP) shows a red no-entry disc and a blue bin. See the [traffic sign study](street-signs.md). The game keeps the original route connections and traffic flags.

At [No. 25](hongfu-site.md), a [closer frame](https://map.baidu.com/@12616388.08,2611831.92,19z#panoid=09004800011705030945582469B&panotype=street&heading=73&pitch=2&l=19&tn=B_NORMAL_MAP) shows a metal grille on the west wall, a flat canopy, barred windows and a dark red planting border. The use of this opening is uncertain. The south stairs follow the earlier estimate. The parking edge bends around the lowest step. Both modes use the [four-storey model](../luyi-25.js).

## Estimated dimensions and checks

At the east end the nearest south gate and the hump appear roughly 6.5° and 11° below the horizon. Given a camera height of about 2.4 m and the mapped gate at x 77.5, that places the hump near x 86. The model uses the nearest aligned strip at x 85.7. The original south kerb left only about 20 cm beside the apartment wall. The [fitted line](../cuiyi-fifteen.js) at z −431.8 leaves 2.2 m for that garden, a 4.6 m travel lane, a 2.83 m parking strip and about 2 m of garden on the north side. The strip widens to 4.15 m at the west end.

Tree crowns obscure the middle of the street in the aerial. The archive supplies views from both ends. The arrangement of 32 cars, two scooters, the ironwork, repeated hood and grille details, tree positions, drains and bins are estimates. The model leaves open approaches to both rows of homes.

[Tests](../tests/cuiyi-fifteen.test.mjs) cover the polygon, gate openings, garden walls, parking clearance, outside tyre support and agreement between modes. Browser rides on roads 8, 576, 577, 580 and 597 completed all 20 directions across both modes without retries.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Imagery remains with the publishers.

## East gate planting

[Looking west from the bend](../index.html#survey/94/-432.3/270/-6/55/2.32), compare the [May 2017 lower frame](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030939028679B&from=PC) with the [opposite curb and blue umbrella](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030939028679B&from=PC). The clipped hedge follows the south fence and breaks at the pale approach. The [adjacent angle](https://mapsv0.bdimg.com/?qt=pdata&pos=2_4&z=4&sid=09004800011705030939010639B&from=PC) shows shorter shrubs around the corner. The generic hedge required a 1.22 m verge, leaving this 96 cm strip empty in both modes. The two narrower runs leave a 3.36 m opening at x 77.5. The 43 cm width, 53 cm height and exact ends are estimates. The approach render adds 186 triangles in each profile with no additional draw calls.

Desktop Chromium and touch WebKit completed the 52.10 m return via the hump and the opening in 206 steps with no measurable lateral drift or WebGL errors.

## People at the bend

The same May 2017 lower frame shows a pedestrian in bright pink. Two daytime neighbours now chat on the west side of the tiled apron. The conversation, second neighbour and positions are inferred. Both use the existing crowd animation and stand on the 144 mm tile surface, leaving the centre open.

## Blue hatch at the east bend

[Face the corner from 绿怡东路](../index.html#survey/99/-429/309/-16/72/2.32) or [start beside the door](../index.html#bike/92.9/-435.32/-1.57). The [red sedan and blue rear panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030939028679B&from=PC) continue into the [next tile with the front wheel, pale pier, white line and silver car](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800011705030939028679B&from=PC). The [south approach](https://mapsv0.bdimg.com/?qt=pdata&pos=2_5&z=4&sid=09004800011705030939010639B&from=PC) and [north approach](https://mapsv0.bdimg.com/?qt=pdata&pos=2_2&z=4&sid=09004800011705030939048879B&from=PC) help distinguish the turn from the angled row farther west.

The May 2017 camera height and alignment are approximate. A rear wheel about 18.5° below the horizon suggests a range of roughly 7 m from a 2.4 m camera. The bay ends at the raised footway. The stock hatch is centred at (91.28, −435.32), slightly farther into the verge than the image estimate so its nose, tyres and rear bumper clear the fence and turn. The shrub row, stripe and kerb dimensions are inferred. The silver car farther around the bend would need a separate study of the through pavement.

The [departure check](../tests/fifteen-drive.cjs) isolates the manoeuvre from passing traffic, enters through the east side, reverses around the corner, drives west across the hump and exits near x 65.31. Both desktop and touch profiles finished within a centimetre of the lane centre.

At the corner camera, the compact view went from 354 draws and 577,486 triangles to 355 and 584,853. Full went from 735 and 2,571,778 to 736 and 2,579,133. The new car goes at the end of the parking list to keep the previous model assignments intact.
