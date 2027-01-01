# 湖畔豪庭 · 豪景西路

[Ride north](https://teozeng.dev/clifford-ride/#haojing) for 485 metres or [compare the plans](https://teozeng.dev/clifford-ride/layout.html#hupan). Drag to look around as you ride past the two frontages.

## Counting the two rows

The original game put 50 narrow houses west of the road and 27 broad houses east of it. It repeated a single pool size in 22 plots on the east. Some of those pools fell in the gaps between the houses.

The [看房网 aerial gallery](https://m.kfang.com/gz/xiaoqu/109598.html), the public previews of [Andy’s 24 May 2022 flight](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=35) and [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) show the breaks between roof groups. The longest straight part of 豪景西路 fixes the axis. Count south toward the high-rises, restarting at each transverse gap.

| Side | North to south, homes per group | Total |
| --- | --- | ---: |
| West, narrow upper floors | 8 · 8 · 8 · 8 · 8 · 6 | 46 |
| East, wider gardens toward the lake | 6 · 4 · 4 · 6 · 6 · 6 | 32 |

The sum matches the 78 buildings listed by [链家](https://news.lianjia.com/gz/xiaoqu/2110343238599353.html). [58同城](https://mfang.58.com/gz/xinfang/xq100449831/xiangqing/) also reports 78 households. Neither count locates an individual entrance. The western row ends earlier. The eastern group nearest the towers extends almost to the junction.

## What to look for

- In the [view across the western gardens](https://image1.kfangcdn.com/prod/garden/f94cbb1135cc412cb852ae34434aaf2a.jpg-f800x600w), each high wing stands beside a lower covered terrace. Glass rails and shaded ribbon windows face the garden. Underneath are a row of condensers, a red tiled canopy and a bowed patio with steps down one side.
- The [opposite façades](https://image4.kfangcdn.com/prod/garden/a9f3425181bf49eeb917f024a9cc0858.jpg-f800x600w) show a mix of enclosed and open balconies on three main levels. [01:10](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=70) and [02:45](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=165) help distinguish the roof decks, garden setbacks and terrace outlines. The visible rooftop fittings include collectors, curved rooflights and planted beds.
- The [street photograph](https://image4.kfangcdn.com/prod/garden/97f1b313b7854d488922af4614ede1ca.jpg-f800x600w) shows red and buff concentric paving, a centre joint, palms and vehicles beside garage entrances. The game follows the road mesh with radial courses. Grey patches cut across the red and buff inlays where tyres have worn through them. The wear varies along the street, with an unbroken joint through the centre. The blue entrance plates carry no street numbers.
- [The cross path](https://image4.kfangcdn.com/prod/garden/ecfbc61824274799ae6608a79c21a15c.jpg-f800x600w) has clipped hedges, a stone base and high white walls. In both graphics modes, narrow strips of grass slope up to the path and small breaks in the hedge catch the light. The masonry has a coping, shallow upper panels and a drip line over the stone. Four mapped paths enter the site. The other connections follow inferred gaps in the rows. The game does not establish real-world public access.
- [01:45](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=105) helps distinguish narrow, transverse and rounded pools. The game places 23 basins on each side. Tree cover obscures some yards. Pool count, individual shapes and depths, building dimensions, finishes, car positions and furnishings are estimates.

The [aerial view of the central groups](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/113886/213592) and the street photograph show breaks in the tree cover and parked cars on both sides. The street now mixes larger palms with broadleaf trees beside the garages. Compact mode also separates the upper window bays and carries curved railings above the wider entrances. The 44 parked vehicles are a street scene, with each model fitted to the grade of a driveway. Individual plates, vehicle locations and the amount of wear are illustrative.

The earlier reconstruction used public storyboard samples of the Bilibili flight. The storyboard service returned HTTP 412 on the later street-level pass, so the comparison used the four photographs and aerial tiles above. The photographs and tiles served as visual references. All new surfaces and geometry are generated in the game.

## Between the gardens

Begin at [the cross path](../index.html#hupangap) and hold W to follow the walls to the dropped kerb. The bike uses the height of each triangle in the paved surface on all ten passages. The interpolated surface meets the road at the apron. Both graphics modes use the same profile. [The southbound start](../index.html#haojingsouth) looks back along the garage entrances. Use `node tests/lakeside-court.cjs` to check the path ride in both modes.

## Checking the reconstruction

[Plot limits](../hupan-site.js) use the game's local metre coordinates, with east positive X and south positive Z. The coverage of the overhead check was XYZ zoom 18, column 213592, rows 113885–113888. Aerial parallax makes roof edges unreliable at ground level. The model leaves space around all four mapped footpaths. A location in a group is a drawing index and has no connection to a postal address.

The source export stays unchanged. A runtime overlay replaces 77 outlines and adds the 78th. The renderer, collision boundaries, planner and comparison maps use the revised geometry. Terrain varies across each plot, so the decks use sampled heights and some western garage thresholds sit below the front doors.

Run these checks from the repository root. The browser test defaults to a server on port 8791. Set `RIDE_URL` to use another local server.

```sh
node --test tests/hupan-*.test.mjs tests/compact-hupan.test.mjs tests/compact-frontages.test.mjs
CHROMIUM_PATH=/usr/bin/chromium node tests/garden-ride.cjs '#haojing'
python3 -B tools/layout_overview.py hupan.png --tiles 18 213591 113885 3 4 --scale 2
```

The earlier plan uses the same command on revision `91f7cc5`. Both plans show the game and use map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Tree crowns are symbolic.

## Southern approach from 环湖南路

[Stand opposite the two tracks](../index.html#survey/165/871/0/-4/72/2.38). The first stretch of 豪景西路 used to start with an expanse of concrete and a diagonally parked car. The short grass strip with two rows of pale slabs now leads to the circular paving. One parking bay and the car across it were removed. The crossing stays open on foot. The street is a local lane in the game, with third-person driving on 环湖南路.

* Compare the [west](https://mapsv0.bdimg.com/?qt=pdata&pos=1_0&z=4&sid=09004800121705021555492269B&from=PC), [centre](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800121705021555517409B&from=PC) and [east](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800121705021555531779B&from=PC) Baidu images of 2 May 2017. The twin tracks are visible above parked vehicles. The [higher angle](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800121705021555531779B&from=PC) shows the globe in its dark frame and the railing over a pale bowed ledge.
* [01:12.7](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=72.7) and [01:23.5](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=83.5) in the flight published 24 May 2022 put the large lawn at the end of the east row next to a long dark rectangular pool. The yellow speed hump, crossing and line of parked cars locate the turn. At [01:16–01:20](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=76) the camera passes over a dark weathered roof with a raised skylight and a bow-front balcony on the **garden** elevation. The road elevation is partly hidden. Its window spacing, railing lengths and the number of grilles are estimates based on the street angles.
* [Esri archive](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227777/427184) and [adjoining tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427185) show the tree belt and the opening between the rows. Register to the road axis, not the treetops. The local Baidu projected fit uses x ≈ (X − 12616534) / 1.087 and z ≈ (2611355 − Y) / 1.081. The three camera centres project about 3 m south of the game axis. Exact slab count, depths, vegetation and the current entrance treatment remain uncertain.

## Four gardens north of the east crossing

[Look west over the roofs](../index.html#survey/258/567/270/-33/65/45), then [look closer at the blue basin](../index.html#survey/225/556/270/-39/60/21). The 24 May 2022 Bilibili flight looks west while moving north. The cross passage at [02:01](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=121) separates a narrow garden from four wider ones. In the [02:06–02:12 sequence](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=126) the dark blue pool is second from the right, with a pale ring around its narrowed middle. The camera at 02:09.60, 02:10.78 and 02:11.95 shows the projecting upper windows, the two lighter red decks to the south and the darker deck behind the pool.

In the [current z19 aerial](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227773/427185), [Wayback 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227773/427185) and [Wayback 45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227773/427185), compare the two rounded ends, narrow middle and adjacent transverse pools. Edition 13192 appears to show two circles. The game uses the single central ring visible in the film. Aerial editions and the film may record different renovations. The shape, ring size, placement on the terrace and curvature of the two upper storeys are estimates. The terrace still uses the game's existing plot centres and slope, with no change in access.

The [pool and window checks](../tests/hupan-courts.test.mjs) verify that the water follows the collision outline, the inlay lies inside it and each compact projection clears the water and ground floor. A continuous walk through 715 and 716, down 环湖西路 and back through 720 and 719 reached the opposite kerb without resetting. Peak change in height was 11.24 cm on both Chromium profiles and 390 × 844 WebKit.

## Three gardens south of path 716

[Look west across 环湖西路](../index.html#survey/255/444/248/-32/60/40). In the Bilibili flight published 24 May 2022, the [wide shot at 03:11](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=191) and [return at 03:21.52](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=201.52) show a narrow public passage between white walls, with south to screen left. Follow the dark, pale, dark roof sequence on that side. [03:16.1](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=196.1) locates the open rafters among the trees. [03:18.1](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=198.1) resolves the next garden's two grey shade panels, blue water and pale stripes at the house end. The game interprets the stripes as submerged treads. The following turquoise pool bends north towards the road.

Compare [Wayback 45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227772/427185), [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227772/427185) and [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227772/427185), plus row 227771 above each. [Nearby imagery metadata](hujing-survey.md) places these views around December 2021, April 2022 and April 2025 respectively. Register by the outer wall and passage in each view. The rectangular basin sits on the south half across editions, and the curve of the next basin is clearest in the earliest one. Tree cover hides much of the pergola. The [first](https://map.baidu.com/@12616789.37,2610848.61,19z#panoid=09004800121705021606382329B&panotype=street&heading=270) and [next](https://map.baidu.com/@12616788.49,2610837.19,19z#panoid=09004800121705021606361859B&panotype=street&heading=270) Baidu views from 2 May 2017 mainly show the roadside planting. Roof height, slat spacing, colours, tread count and terrace dimensions are estimates. Present garden fittings remain uncertain.

Both profiles share the [shade geometry and planting clearances](../tests/hupan-poolside.test.mjs). The compact court batch totals 2,523 triangles for all 78 gardens. The garden walls and public route are unchanged. A 234.63 m return walk through 715 and 716 to the east pavement held its line in desktop Chromium and 390 × 844 WebKit. The largest vertical step was 10.15 cm.

## Fork in the south lawn

[Look north from 环湖南路](../index.html#survey/164.6/869/0/-38/67/5). The [east camera at higher resolution](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021555531779B&from=PC) shows a single file of slabs beyond a fork, with a small slotted grate beside the nearer branch. [Beside the red SUV](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021555531779B&from=PC), the other branch continues diagonally past the globe lamp. The [centre camera](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800121705021555517409B&from=PC) also shows the convergence above a white hatchback. All three views are from 2 May 2017. The earlier build had two parallel tracks. The [revised layout](../hupan-south.js) estimates twelve pavers per branch, three shared slabs toward the circular pavement, and the drain size and offsets within the existing grass strip.

Each slab now uses one face. Including the grate, this costs eight more triangles and 357 gzipped bytes, with no new material. The [walk](../tests/hupan-south-walk.cjs) covered 35.63 m via both branches and the circular paving on desktop Chromium and touch WebKit. Both completed 156 steps with a maximum height change of 6.1 mm and no WebGL errors. In the linked view the complete scene submitted 738,533 triangles in 408 calls on desktop and 350,134 in 193 calls on mobile.

## Globe lamps at the south fork

[Face the west lamp](../index.html#survey/163/867.2/337/8/58/1.82). The [upper half of the 2 May 2017 Baidu panorama](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800121705021555531779B&from=PC) shows black supports around the lower part of the white globe and a narrow hoop above its widest point. The [lower half](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021555531779B&from=PC) shows a tall, straight sleeve on a stepped foot at the branch beside the red vehicle. The [adjacent tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021555531779B&from=PC) places the fork on the right. Four evenly spaced supports, the dimensions and the matching fixture at the opposite side are estimates.

The [lamp check](../tests/hupan-south.test.mjs) counts 268 triangles per fixture against the earlier 288. The shell and post share the existing white and metal batches. From this angle desktop Chromium submitted 172 fewer triangles at unchanged draw count. Compact WebKit submitted 144 more triangles and one fewer call. The module grew by 422 bytes under gzip. The paths and post collision footprints are unchanged.

### Walking across the fork

The [southern view](../index.html#survey/164.6/869/0/-38/67/5) shows where the garden tracks meet the north pavement of 环湖南路. The visible pavement already drops beside the garden. The walking surface now descends over an estimated 1.4 m on either side to meet the existing 5.5 m lane. The road and its opposite pavement retain their heights.

The [1,405 m walk](../tests/estate-lake.cjs) in desktop Chromium and mobile WebKit recorded a maximum step here of 3.04 cm, down from 10.80 cm. This change adds 140 gzip bytes to navigation and no geometry or textures.

## Driveway shadows along 豪景西路

Compare the [western garages](../index.html?quality=full#survey/164.3/400/270/-12/58/1.6) and the [opposite row](../index.html?quality=full#survey/164.5/486.1/57/-10/58/1.45) with the [street photograph](https://image4.kfangcdn.com/prod/garden/97f1b313b7854d488922af4614ede1ca.jpg-f800x600w). Cars stand between the patterned road and the garage fronts. The 44 positions, soft shadow widths and darkness are estimates.

Two broadleaf trees beside the western garages used to push their lowest branches through the back of a parked hatchback. [Stand by the silver one](../index.html#haojingsouth). Those two planters, at Z 463.5 and 766.3, now hold palms, and one more palm by the car at Z 793.5 is slightly larger. The choice of species at each planter was already an estimate. A [planting check](../tests/hupan-trees.test.mjs) keeps every broad crown clear of all 44 cars.

In full detail each parking strip keeps its two original sloping planes. Within the shadow, rows share a 25 cm target spacing along the diagonal and use fewer points as they narrow. Outside the car's rotated shadow bounds the darkest possible change is below 0.15%, so those panels use the two original triangles. Shadows still use vertex colour. The compact street retains its separate paving.

The [driveway checks](../tests/hupan-cars.test.mjs) replay the 44 occupied drives and check the projected area of each strip, the contact height and the shadow at triangle centres. The surfaces went from 99,482 triangles and 63,556 vertices to 65,750 and 45,278 respectively. Sampling the centre and three other interior points per triangle gave an area-weighted root mean square error of 0.00432 against the shading function, down from 0.00483 on a scale of zero to one. The 176 tyre contacts passed in both profiles.

In five matched street views, desktop Chromium submitted 6,374 to 24,318 fewer triangles per view. Compact WebKit submitted the same triangle counts as before. Draw counts stayed fixed in both browsers.

## Worn concrete on 豪景西路

[Look down the lane](../index.html#survey/164.4/532/0/-5/68/1.6) or [inspect the joint and drain](../index.html#survey/164.4/531/0/-34/68/2.55). The [street photograph](https://image4.kfangcdn.com/prod/garden/97f1b313b7854d488922af4614ede1ca.jpg-f800x600w) shows a broad irregular grey track crossing the painted rings, particularly on the left of the joint. Its width, the distribution of wear and the continuation along the street are estimates. The patterned stretch now shows more exposed concrete in the wheel tracks. Rectangular asphalt repairs stop at its ends. Fine cracks, stains and iron covers remain.

The circular paving uses the original road triangles at their measured grade. Reassigning the 507 m stretch removes 1,014 duplicate triangles in full detail and 338 in compact. The surface retains the original diagonals and joins the rest of the street at both ends. The [mesh checks](../tests/hupan-road.test.mjs) compare the retained triangles with the previous lane and verify tyre heights at 1,545 points. The [driving check](../tests/hupan-road-drive.cjs) crosses both ends, with a dry daytime run in Chromium and a rainy night run in touch WebKit. It clears moving traffic for this check and leaves the parked cars in place.
