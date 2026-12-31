# Three residential lanes inside 祈福新邨

## 绿怡一街 · road 585

[From the western bend](../index.html#survey/-68/49.3/90/-7/70/1.78), the street runs between two rows of shallow four-storey buildings. The old straight segment came within 17 cm of the wall of roof 453. A 4.6 m road through that point put the wall inside the carriageway.

The [western](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227766/427181) and [central](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227766/427182) Esri Wayback tiles show a narrow, tree-covered corridor. Compare the [other capture](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227766/427182). Tree crowns obscure much of the concrete. May 2017 Baidu frames at [both ends of First](luyi-one.md) show the street entrances. The canopy hides the individual porches farther along the lane.

The [fitted line](../luyi-streets.js) keeps both junctions and the carriageway width. It eases through the gap between the front edges at roughly z 41.8 and 56.4 m. The z 49.1 m centre here and the shape of the bend are estimates. The 28 trees and 81 shrubs along the adjusted verge move with it. The same positions guide entrance selection in both modes. All 24 homes now have an approach to this street. Seven had their inferred door at the back. The [district photographs](luyi-site.md) support the arched porch form, while individual doors and walks remain modelled placements.

## 绿怡十街 · road 593

On 3 May 2017 the Baidu car passed a [white SUV at the west end](https://map.baidu.com/@12616410.33,2611591.93,19z#panoid=09004800011705030945192809B&panotype=street&heading=185&pitch=-22&l=19&tn=B_NORMAL_MAP). Looking east from the [next position](https://map.baidu.com/@12616421.48,2611592.27,19z#panoid=09004800011705030945172989B&panotype=street&heading=92&pitch=-12&l=19&tn=B_NORMAL_MAP), a rectangular grate sits by the narrow north planting bed. The south side has vehicles parked at angles between gate openings. The [red hatchback](https://map.baidu.com/@12616434.28,2611592.16,19z#panoid=09004800011705030945152539B&panotype=street&heading=174&pitch=-16&l=19&tn=B_NORMAL_MAP) and [scooter](https://map.baidu.com/@12616443.38,2611592.22,19z#panoid=09004800011705030945138429B&panotype=street&heading=162&pitch=-18&l=19&tn=B_NORMAL_MAP) give scale to the tiled plinths, dark pipe assemblies and small round access cover.

[Ride towards the gates](../index.html#survey/-118.55/-214.48/119/1/62/2.35). The [fitted street and twenty shared gates](luyi-ten.md) follow the roof joins on both sides. The south apron extends about 3.4–3.6 m past the kerb line before tapering at each end. Six wall-mounted pipe sets include paired risers, cross-pipes and fittings. The game retains its north drains and adds small inlets along the new shoulder. The sixteen angled cars and five scooters leave space to reach all forty inner doors. Their spacing, colours and dimensions are estimates.

## 绿怡花园十八街 · road 628

[The supplied phone pan](garden-lane.md) establishes the positions of the foreground cars, corner villa, signs and two covers. The two more distant cars at x 200.23 and 182.63 m now sit 17.3 and 16.6 cm closer to the north kerb respectively, at a shallower angle. Those clearances are estimates. The carriageway, the white coupé, dark green SUV, saloon, hump and camera path retain their fitted positions.

## 绿怡居 · Gate approaches

The [walking lines](../luyi-paths.js) start at the local street axis. Only the final coordinates are rounded to centimetres. This keeps the [bin clearance on Seventh](luyi-seven.md), the [offset ramp on Eighth](luyi-eight.md) and the staggered arches on [Tenth](luyi-ten.md). The approach lengths are game estimates. The lawn, garden seats and [bend on Ninth](luyi-nine.md) use separate routes.

The [map check](../tests/luyi-paths.test.mjs) compares all 322 gate approaches and three other walks with their 3D landing data, including the positions of all 12 named stops. The shared gate calculation avoids copying the points into a second set of arrays. It saves 307 bytes in the standalone module at gzip level 9. No terrain or street mesh changed.

## Checks

The [geometry tests](../tests/luyi-streets.test.mjs) sample both sides of the three streets inside the estate boundary, verify shared entrance layouts, check every outside tyre on the south shoulder and measure the two westbound parking clearances. Run them alongside the garden projection, navigation and 绿怡居 tests. In both graphics modes [the ride check](../tools/estate-rides.cjs) completed the three roads in both directions at its regular 65 cm riding offset without retrying.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Photographs and aerial tiles remain with their publishers.
