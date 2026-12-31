# 千色园 · The rock cascade opposite 绿怡三街

[From 绿怡东路](../index.html#survey/99.81/-12.46/96/4/55/2.32) · [Beside the chain](../index.html#survey/109.71/-12.4/106/5/72/2.11) · [From the stair](../index.html#survey/123.94/-5.24/311/-9/76/5.35)

The zebra at the foot of 绿怡三街 leads through a gap in the west wall of [千色园](qianse.md). Follow the path to the right of the chained posts. The narrower stair beside the rockwork rises to a landing behind the screen. The broad tiers to its right have much higher risers.

## Three views of the entrance

Baidu's camera records for this part of 绿怡东路 give a date of 3 May 2017. They show the residential garden well south of the barrier by 十七街. The [model](../qianse-cascade.js) stays over 500 m inside the estate polygon, between the crossing on road 580 and the parallel lane on the east side of area 135.

* [From the north](https://map.baidu.com/@12616642.48,2611376.67,19z#panoid=09004800011705030937506329B&panotype=street&heading=120&pitch=4&l=19&tn=B_NORMAL_MAP), a curved pale edge with a fine metal handrail descends past the two dark uprights of a reflective panel. The [close view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030937506329B&from=PC) shows the turn of the rail above the rocks, the two green signs and the second lamp farther back from the five white globes.
* [Across from the garden](https://map.baidu.com/@12616642.49,2611368.47,19z#panoid=09004800011705030937492379B&panotype=street&heading=96&pitch=4&l=19&tn=B_NORMAL_MAP), the screen sits above a series of green shelves with reddish and ochre stones. The [lower left](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030937492379B&from=PC) and [lower right](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030937492379B&from=PC) show a low chain between squat tan posts on the paving.
* [From the south](https://map.baidu.com/@12616642.49,2611357.24,19z#panoid=09004800011705030937472579B&panotype=street&heading=71&pitch=3&l=19&tn=B_NORMAL_MAP), the green panels, the three dark lanterns and several deep courses of square white tiles are visible above the hedge. A [side view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030937472579B&from=PC) separates the stair immediately against the curved wall from those deeper courses.

## Estimates and checks

Bearings of about 110°, 94° and 73° from the three cameras put the centre of the panel near x126, z−10. The model uses x125.68, z−10.47. The foremost posts are near x113. The photographs leave uncertainty of a metre or two in the positions. Trees cover much of the site in [Esri aerial imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227765/427184).

The exact shape of the shelves, the individual stones, the seven chain posts, planting, frame construction and colours are estimates. The signs are too small to read and the bright patch on the panel may be a reflection. The model leaves their wording blank. It shows the rockwork dry because the images do not establish flowing water.

The upper level sits 4.2 m above the central path in the game. The 24 steps, eight seating tiers, protected return and planted rear wall are a fit to the visible profile. Foliage hides the back and the length of the paths beyond the opening.

[The geometry tests](../tests/qianse-cascade.test.mjs) check all 24 tread heights, the approach paving, barrier and planting clearances and the existing zebra. In local Chromium runs the bike followed six garden lines in both directions at three offsets per line in each graphics mode. The 72 garden passes and 72 street passes finished without retries. The street checks covered the adjoining stretch of 580, 586, 588, 640, 643 and 644.

## West entrance paving

[Look down from the pavement](../index.html#survey/105.13/-12.49/90/-18/81/1.72). The [centre panorama](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030937492379B&from=PC) shows two square outlines with paving continuing through the centres. One lies near the car and one near the chain. The [north angle](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030937506329B&from=PC) and [opposite wall end](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030937492379B&from=PC) show narrow pale strips running down the tile. Their function, spacing and sizes remain uncertain. The model follows the sloped paving with eight flat strips and leaves the crossing width unchanged.

The [walk check](../tests/qianse-cascade-walk.cjs) starts on the pavement, passes the first outline and crosses the second, turns towards the stair, passes behind the panel and retraces the route to the street.

## Chain beside the basin

[Look along the chain](../index.html#survey/111.97/-10.62/66/-21/60/1.42). The [left](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030937492379B&from=PC) and [right](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030937492379B&from=PC) panels of the 3 May panorama show a dark band below a short pale cap. The chain dips between the bands. The cap bevel, 31 cm attachment height and sag of 7.5% of the exposed span are estimates. The six spans have the same collision lines as before.

Each post uses eight sides and one flat lid. Removing the internal caps reduces the seven posts from 840 to 602 triangles. The close view uses the existing stone and metal batches. The source grew by 441 gzip bytes. The [walk](../tests/qianse-cascade-walk.cjs) covered 76.68 m including both directions on the stair in desktop Chromium and touch WebKit.

## Looking down from the rail

The [upper centre view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030937492379B&from=PC) and [adjoining panel](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030937492379B&from=PC) show warm stones at different heights against the green shelving. Their precise outlines and the darker shading near the base are inferred.

Previously, 22 lower vertices on 11 rocks extended beyond the supporting surfaces. The narrow last row now limits rock size to the shelf width. The stones by the stairs follow the fall of the green liner. All 427 lower vertices on the 61 rocks sit inside the supporting geometry, verified by the [cascade tests](../tests/qianse-cascade.test.mjs). The adjustment adds no triangles, textures or draw calls.
