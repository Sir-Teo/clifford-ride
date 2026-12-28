# 祈福大道 · southbound approach to the lawn roundabout

[Ride south past the parked cars](../index.html#survey/-155/-53/179/-5/63/2), [look across the median opening](../index.html#survey/-155/-104/110/-7/70/2) or [approach the yellow crossing](../index.html#survey/-155/-12/184/-7/65/2). The work is inside the first 祈福新邨 boundary, from the southern end of the 青怡六街 junction treatment to the north side of the roundabout.

## What the pictures show

The following Baidu street views are from 3 May 2017. The distances in the game use a local metre grid. The panorama positions give a camera track along the road. The lane centre, exact parking angles and flare dimensions are estimates.

* [At the crossover](https://map.baidu.com/@12616361.86,2611458.86,19z#panoid=09004800011705030947303989B&panotype=street&heading=93&pitch=0) the camera is around x −158.4, z −96. A broad paved link splits the palm median. The two rows of angled parking stop before the opening. Low planting wraps around the ends of the islands.
* [Looking south near the obstruction](https://map.baidu.com/@12616362.74,2611399.59,19z#panoid=09004800011705030947378149B&panotype=street&heading=180&pitch=-5) at x −157.6, z −41, there is a straight, clear aisle between parked cars along the central planting and bays under the trees on the west. The former road line in the game ran through the row at x −147.6.
* [On the southbound side](https://map.baidu.com/@12616362.76,2611354.74,19z#panoid=09004800011705030947437439B&panotype=street&heading=180&pitch=-10) and [across the divider](https://map.baidu.com/@12616394.33,2611355.97,19z#panoid=09004800011705030956172619B&panotype=street&heading=270&pitch=-10), the yellow pedestrian stripes, gap in the red planting and dark and yellow transverse strip are distinct features. The model keeps the existing interactive speed strips on both roads.
* [Near the end of the parking rows](https://map.baidu.com/@12616362.77,2611340.27,19z#panoid=09004800011705030947458989B&panotype=street&heading=185&pitch=0) and [approaching the circle](https://map.baidu.com/@12616356.79,2611322.43,19z#panoid=09004800011705030947485909B&panotype=street&heading=211&pitch=0) the view opens and the camera track swings west.

## Model choices and checks

The [approach](../avenue-approach.js) keeps road 7 on its original line to z −205. It turns gently west into the aisle at x −155.4 and meets the next existing roundabout node west at x −156.4, z 43.5. The rounded islands, 2.9 m parking pitch, 13.7 cm apron, planting colours and spacing are fitted to the available game geometry. The apron and kerb openings finish at z 22.5 to retain the tactile paving at the two existing roundabout crossings. The opening between the median islands is rideable paving. It adds no new turn to the route planner.

The 179 cars include seven that had been parallel to the old road line. The [tests](../tests/avenue-approach.test.mjs) check the full padded corners against nearby roads, all 716 tyre contacts in both display modes, the unchanged northern route, the roundabout connection and speed-strip positions. The nearest padded corner is 12 cm outside a through lane. The worst tyre gap was 3.9 mm or less. Eight lamp bases follow the adjusted kerbs or clear a car while retaining their original arm directions. The planting count is unchanged.

Run `node --test tests/avenue-approach.test.mjs tests/street-lighting.test.mjs tests/gate-median.test.mjs tests/crossing-sites.test.mjs tests/tactile.test.mjs tests/speed-humps.test.mjs tests/road-markings.test.mjs`.
