# The garden crossing at 倚云居

[Look in from the shuttle stop](../index.html#survey/-1101/508/251/-7/73/1.76), [cross on the timber deck](../index.html#survey/-1108/510.2/254/-6/76/1.8), then [look back from the brick walk](../index.html#survey/-1134/517.69/74/-5/68/1.85).

## Matching views from both banks

The [north view](https://imgs.soufunimg.com/viewimage/house/2012_05/03/gz/1336035291862_000/1400x1050.jpg?t=1) and [south view](https://img1.soufunimg.com/viewimage/agents2/2012_06/21/12/35/38/gz/houseinfo/405377137000/1400x1050.jpg?t=1) show two offset runs of decking between the two lobes of the pool. The covered pavilion sits on the tower side. The reddish walk winds past it. A [closer photograph](https://imgs.soufunimg.com/viewimage/house/2012_05/03/gz/1336035288764_000/1400x1050.jpg?t=1) shows water beneath the boards, low piers, dark chains on pale posts and ochre rocks at the ends.

In the 3 May 2017 Baidu sequence the water and pavilion are visible beyond the cars [south of the crossing](https://map.baidu.com/@12615352.53,2610786.52,19z#panoid=09004800011705031025233499B&panotype=street&heading=248&pitch=-5). The [view past the bins](https://map.baidu.com/@12615346.53,2610801.97,19z#panoid=09004800011705031025261259B&panotype=street&heading=267&pitch=-5) and [the shuttle bay](https://map.baidu.com/@12615344.83,2610808.65,19z#panoid=09004800011705031025273779B&panotype=street&heading=251&pitch=-5) place the path through the clipped hedges behind the yellow box. [Further north](https://map.baidu.com/@12615336.31,2610837.46,19z#panoid=09004800011705031025317789B&panotype=street&heading=231&pitch=-5), a narrow path separates the low planting from a taller row with rounded shrubs and palms. Only the large digits on the little green board are reproduced. Their meaning and the small print remain uncertain.

## Estimated geometry

The [model](../breeze-pools.js) uses one 27.37 m game water level, 39 cm below the timber. There are 94 boards in two runs offset by 1.1 m. The east landing moves about 6 m north to line up with the opening beside the bins. The 24-step climb on the road side is gone. The number of steps at the west walk and the pavilion, the precise shore contours, colours, planting, board widths and deck heights are estimates. The fountain fittings are static.

The [local terrain](../yiyun-basin.js) divides 72 original cells into 1.5 m squares, with the same diagonals in the rendered surface and the ground queries. This puts the shore below the water and lets the western walk follow a gradual grade. The entire 72 by 144 m patch lies inside the mapped 祈福新邨 boundary with 48 m to spare at its closest point. The street, parked cars and six tower footprints keep their existing ground elevations.

Run `node --test tests/breeze-pools.test.mjs tests/club-street.test.mjs` for water clearance, wheel heights, both approaches, vegetation and the two riding lines on the 112 m western walk. The tests check terrain against 9,216 rendered triangle centres. The railings start at the edge of the path so the bike can pass beside both stairs.
