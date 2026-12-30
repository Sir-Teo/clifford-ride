# 青怡六街 · Inside the eastern gate

[Into the estate](../index.html#survey/-182/-251/270/-4/66/2.24) · [Looking towards the kettle](../index.html#survey/-206/-250/270/-3/70/2.12) · [Both rows from above](../index.html#survey/-230/-248/0/-85/65/72) · [Towards the gate](../index.html#survey/-264/-247/90/-4/69/2.22)

## Locating the street

The [2017 Baidu approach](https://map.baidu.com/@12616361.75,2611618.13,19z#panoid=09004800011705030947092289B&panotype=street&heading=286&pitch=0&l=19&tn=B_NORMAL_MAP) locates the [island, booth and entrance stone](qingyi-sixth.md). A [neighbourhood walk at 8 seconds](https://www.youtube.com/watch?v=KLUIBBCgL94&t=8s) also identifies 青怡居. The new work lies west of that booth, between the six five-storey fronts and the [kettle circle](qingyi-circle.md). The rectangle x −283 to −186, z −266 to −233 is inside both the 祈福新邨 boundary and 青怡居 zone, over 289 m from the estate edge. The pavement joins the existing split entrance at x −186.

[Look west at 46 seconds](https://www.youtube.com/watch?v=KLUIBBCgL94&t=46s) and [compare both rows at 54 seconds](https://www.youtube.com/watch?v=KLUIBBCgL94&t=54s). The walk passes perpendicular parking on both sides, palms and clipped planting behind the cars, pale concrete and short black drums with yellow bands and light bases. A dark line links them. At [68 to 74 seconds](https://www.youtube.com/watch?v=KLUIBBCgL94&t=68s) the view turns at the circle. The reference is a low-resolution preview of the walk published 20 July 2025. Capture date, exact drum spacing, the type of link and the surface beneath the cars are uncertain.

## Fitting the drive

The transverse yellow pair is visible on the [east side of the circle in release 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227761/427178) and [release 12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227761/427178). The [adjacent tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227761/427179) continues along both rows to the gate. Registration near the fountain varies by several metres. The yellow pair centres near (−264.1, −249.7), about 6.7 m north of the original survey line.

The [street model](../qingyi-east.js) estimates the divider at z −249.5 m. Road 78 retains all three connected points. Between them, the bike route follows the outbound half at z −247.6 m, clear of the drums and aligned with the southern opening of the split gate. The length changes from 150.22 to 151.91 m. The painted strip retains its 16.5 m station, now near (−263.88, −249.5). Its 9.28 m width covers both channels. The 5 cm rise, 16 teeth per side and concrete joints are estimates. The imagery does not resolve a separate pedestrian crossing.

There are 30 modelled stalls, with four empty and open gaps at all six porch paths. The 3.1 m pitch, subdued bay markings, lower paving at the porches, inlet locations, trunk positions, 11 drums and parked vehicle mix are estimates. Two existing spaces by the entrance stay in place. Each graphics mode uses the same walls and parking surface. [Tests](../tests/qingyi-east.test.mjs) check all 104 tyre positions, walking and scooter lines, the two-way bicycle approach, route connections and the mobile map.

## View from the kettle

[Street view in the game](../index.html#survey/-270.61/-243.2/38/15/48/1.55) · [Above the palm crowns](../index.html#survey/-255.2/-256.35/9/14/54/7.52)

[The first Fang exterior](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/59dfd60f-5523-40d4-8aa0-13885d83bb00/4000x3000.jpg?t=1) shows a pair of tapered black and yellow dividers with small openings, a red reflector and a white dash on the road between them. A folding blue notice stands beside the first one. The lettering looks like 执勤点, with some uncertainty. The model leaves this first gap free of cable. It places nine links farther along the row from the walk preview. The 3.1 m dash, the angle of the board and the drum dimensions are estimates. The temporary objects in the two sources need not have been present at the same time.

The palms, divider, speed table, long row of parked cars, two bowed balconies on each floor and taller corner tree suggest a view east along 六街, towards the north row. The angle and widths fit the south faces of 六街8栋 and 6栋. The house numbers come from the map and cannot be read here. The [balcony model](../qingyi-eight.js) fits only those two edges. It follows the stepped canopy lips, intermediate bands and washing on both fronts. On the nearer block there is a planted balcony to the left, a pale covering across the right rail, and a long pink sheet higher up. Folds, individual plants, hidden galleries and the partly visible second building are interpretations. The matching [七街 end](qingyi-twelve.md) uses a separate reference.

Widening the paved area left the seated cat in the western turn into the gate and two versions of a discovery beside or on the painted teeth. They now sit on grass beside the same street. Saved discovery names and keys are unchanged. The fitted bends add approximately 1.69 m to 32 routes, including two to or from 千色园.

## Driving west from the bays

The 5.5 m routing strip follows the outbound half. A driver backing out of the northern bays used to stop at the end of the starting manoeuvre even with clear concrete ahead. Cars now follow the same raised surface as the westbound scooters, through the channel near z −252.1 and into the taper at the kettle. The [surface check](../tests/qingyi-east.test.mjs) samples the strip every 25 cm and excludes the parking rows and porch mouths. The [driving check](../tests/deep-garden.cjs) keeps the drums, parked cars and walls solid. The driving boundary follows the fitted concrete, so its exact lateral position shares the uncertainty of the divider.

## Divider geometry

[Look along the eleven drums](../index.html#survey/-264/-251/103/-8/60/1.39). The five tapered bands keep their original radii, heights and twelve sides. Each drum now has one lid on the lower yellow shoulder and one at the top. The lower lid closes the drum at distances where the renderer hides the narrower upper bands. The buried underside and internal faces at the other joints were removed. All eleven drums share seven geometry templates during construction.

With the camera fixed here, full Chromium went from 5,944,635 to 5,943,579 triangles at 1,331 draw calls. Compact WebKit went from 1,014,248 to 1,013,192 at 500 calls. Each browser produced identical JPEG captures before and after the change. The [geometry checks](../tests/qingyi-east.test.mjs) cover the joins, upward-facing lids, distance groups and the 144 triangles per drum, down from 240. Reflectors, the sign, the dark links and vehicle clearances are unchanged.
