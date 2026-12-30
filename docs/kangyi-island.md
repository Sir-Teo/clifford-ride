# 康怡居 and 蝶舞轩 from 祈福大道

[Look west from the avenue](../index.html#survey/-155/484/268/-5/63/2.26), [inspect the stone sign](../index.html#survey/-161/483.43/270/-13/56/1.95) or [walk up to the black car](../index.html#bike/-162.55/491.2/3.14159). Road 21 leads west past the booth. The long arc around the fountain brings you back to the avenue on 619, past the pool.

## Registering the gate

The [3 May 2017 approach](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030949467359B&from=PC) shows the tiled cabin, low planted island, pale name wall and an upright boom. The [next tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030949467359B&from=PC) resolves the second half of the island. Compare the [northern angle](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030949442239B&from=PC) with the [southern row](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030949480149B&from=PC) and the [pool view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030949492789B&from=PC). The white piers, dark iron fence, palms, metal covers and line of cars sit outside the two driveways.

The [undated closer photograph](https://image.kfangcdn.com/prod/garden/ad0f5bc5611f4cec9e9e7c75f9c19431.jpg-f800x600w) shows both Chinese names, the diamond, paired yellow rails and two black and yellow blocks. The petal outline uses the player's supplied fence photo. The small English lettering under 康怡居 is indistinct. The model uses the game's transliteration. The [24 May 2022 Bilibili sequence](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=170) at 02:50, 02:55, 03:00 and 03:05 places the apartment blocks across 福怡路. The round garden in the foreground belongs to 康怡雅园. These frames give no reliable booth dimensions.

The four Baidu camera centres, converted to local metres for the existing street grid, fall near (−155, 472.67), (−154.99, 485.89), (−154.17, 493.56) and (−154.17, 501.36). The design follows the mapped street centrelines and the existing pool corner. The exact island length, position of the two lids, number of cars, booth size, paint and tree spacing are estimates. Both arms stay upright for the ride. Historic photos show different arm positions.

## Parking and play

Five cars that overlapped the island or its approach now occupy perpendicular bays at the pool end. Two cars from the avenue opening move north along the same row. Two cars on 21 face west with the permitted traffic. The pool bays have a matching opening in the kerb. The old palm at (−159.7, 466) moves west so that the adjacent driver can reverse. The street display now identifies the shared entrance, fountain and pool.

* The [continuous drive](../tests/kangyi-through.cjs) covers 317.88 m. Start northbound on 17, turn left into 21, follow 447 around the fountain, then take 619 east, stop on 17 and get out. Both browsers passed all nine checkpoints, including camera checks at the two gate approaches and the fountain. The test also checks the booth walls on both sides.
* The [district drive suite](../tests/district-drives.cjs) includes seven [avenue and fountain departures](../tests/avenue-aisle-drive.cjs). The median van nearest 21 uses the open side of its aisle onto 17. Five cars reach 18, and the end bay of the west approach reaches 617. Passing traffic is paused for the tests. Other parked cars, walls and trees remain solid.
* The [island](../kangyi-island.js) uses 1,612 triangles for the booth, sign, fences, apron and island details before visibility culling. Five palms use existing tree instances. The tiled roof shares the 康怡雅园 roof builder. The diamond and both lines of lettering share one lazy street sign texture. The full pass including [青怡路](qingyi-circle.md), [the hospital](hospital-avenue.md) and [山泉居](shan-bend.md) adds 4,257 bytes to the gzipped app and shared module for a total of 3,129,438 bytes. The world remains 841,318 bytes gzipped.

## Rounded planting bed

[Look back from the forecourt](../index.html#survey/-158.7/485.5/287/-13/54/1.92). The second sector of the 2017 approach shows the hedge turning around the avenue end. The closer 看房网 photograph linked above shows the thin pale coping projecting past the leaves and the stone base below. The model uses ten facets for the rounded end, with an estimated radius of 1.52 m and a 10 cm inset for the foliage. The straight runs and the coping share the slope at the sign.

The [geometry checks](../tests/kangyi-island.test.mjs) verify both radii and their elevations at each joint. Replacing twenty overlapping boxes with the exposed surfaces saves 100 triangles at this viewpoint in each renderer. Draw calls stayed at 783 on desktop and 680 in compact mode. The booth, lane widths, parked cars and collision limits remain unchanged.

## Booth and barrier cabinets

[Look along road 21](../index.html#survey/-167.7/478.42/257/3/58/1.72). At the join of the [upper](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030949467359B&from=PC) and [lower](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030949467359B&from=PC) sectors from 3 May 2017, an upright striped arm rises beside the tiled booth. The amber cabinet has a wider white cap and two small dark marks. The model interprets them as a latch and an indicator. Their colours, the dimensions and the matching cabinet on the other lane are estimates. The [closer view](https://image.kfangcdn.com/prod/garden/ad0f5bc5611f4cec9e9e7c75f9c19431.jpg-f800x600w) shows a pale plaque just below the roof. Its lettering is unresolved.

The cabinet heads and arm bases meet at 1.414 m above local ground. Four exposed faces per sleeve replace closed boxes. The whole revision adds twelve triangles and retains the existing materials. Draw calls in the comparison view stayed at 646 on desktop and 581 on compact. The tests check the cap heights, stripe count and lane clearance.
