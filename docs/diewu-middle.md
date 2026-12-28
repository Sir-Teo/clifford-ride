# 蝶舞轩 · the unnamed lane between 十街 and 九街

This lane is road 482 in the game. It runs east from 498, crosses 青怡路 and stops beside the eastern garden. The ten entrances face north. Their building indices from west to east are 1084, 1085, 1109, 1088, 1089, 1095, 1078, 1094, 1093 and 1092. The street number of the lane and the individual addresses remain unconfirmed.

## Matching the buildings

[Esri west](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227768/427176), [west of 青怡路](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227768/427177), [east of 青怡路](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227768/427178) and [the eastern gardens](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227768/427179) place five buildings on each side of the drive. The [older view west](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227768/427177) and [older view east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227768/427178) agree on the recessed sides and relative lengths. The pale area on 1095 differs between captures, so all ten carry a neutral inset deck.

The game keeps the ten existing six-storey outlines. Nine of them gain detailed compact façades. Their backs repeat the plan families of [the previous row](diewu-south.md). A pair of balconies sits between deeper window stacks on 1084, 1085 and 1088. The two longer blocks 1109 and 1078 have a wider run of windows between the centre and the corners. Those details are inferred from the plan matches and the [photographed northern sections](diewu-west.md). The aerials alone cannot establish their precise arrangement.

## What can be seen from the ends

The camera positions below identify May 2017 Baidu views. The field of view extends beyond the garden. All construction stays inside the game's estate polygon and its combined 康怡居 and 蝶舞轩 district.

* Looking west from approximately (−155.86, 198.31), the [southern half](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030948562219B&from=PC) and [northern half](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030948562219B&from=PC) show two pale wings with narrow windows close to the inner corners. Between them are grilles, vertical pipes and wall-mounted air conditioners. The generic blank walls and butterfly motifs are removed on these two faces of 1092. The clear lower bays guide the upper levels, partly hidden in the canopy.
* The [view at Z 190.30](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030948547809B&from=PC), [view at Z 182.43](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030948534789B&from=PC) and [return view at Z 206.73](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030948577979B&from=PC) support the iron fence, pale capped posts, pink planting and lower green border. The frontage depth and flower placement are visual estimates. The public-side paving and striped bays in these views are outside this work.
* The [opposite view at X −497.29, Z 199.77](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705031014164519B&from=PC) shows a recessed window column between pale wall ends. Trees cover much of 1084. It keeps the different, deeper plan and its existing windows.

## Parking and gardens

Tree cover hides much of the lane in [the western aerial](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227767/427176) and [its eastern continuation](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227767/427178). Neither the camera views nor these aerials settle the precise location, number or paint of the internal spaces.

The original 28 generated cars projected 2.58–2.68 m into a lane 5.5 m wide. There is too little room for a perpendicular car between the south kerb and the garden fence. The fitted layout keeps the existing vehicles on that side, parallel to the kerb, with no painted stripes. Each centre is over 4.62 m from the nearest gate centre along the lane. Three more vehicles sit perpendicular to the western edge of 青怡路 beyond the junction, in line with the spaces to the north. Their bays are also unmarked. These are estimates for a clear ride, with no change in fleet size. Fifteen trees, two palms and 53 shrubs shift on their own verge to keep roots clear of the approaches and pads.

The garden fence in full mode previously lost whole panels if a car occupied a nearby cell. Both modes now use the same openings and cap heights. The last two piers at 498 stop 68 cm short of the building corners. The ten paved approaches reach the kerb. The fitted row needs no additional trees, cars or shrubs removed at the doors.

## Checks

Run `node --test tests/diewu-*.test.mjs tests/parking-*.test.mjs tests/compact-grounds.test.mjs`. The new checks cover both boundaries, gate positions, ground contact, original record matching, plant clearances and the four corners of each 5.2 × 2.4 m parked vehicle envelope. The estate, survey, street centrelines and roof indices are unchanged.
