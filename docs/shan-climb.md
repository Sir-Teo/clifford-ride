# 山泉居 · The climb from 三街 to the star

[Look up the last stretch](../index.html#survey/-1313.3/94.8/181/-5/76/2.35). The road meets the [五街 walk](shan-fifth.md) just before five steel posts at the [star garden](shan-star.md). All terrain cells in this pass lie within both 祈福新邨 and 山泉居. The nearer of the two terrain rectangles is over 54 m inside the estate line.

## Above the bend

The [first view uphill](https://map.baidu.com/@12615095.30,2611281.14,19z#panoid=09004800011705031030233679B&panotype=street&heading=181&pitch=-5) and [the view from the end of the drive](https://map.baidu.com/@12615095.31,2611271.70,19z#panoid=09004800011705031030253799B&panotype=street&heading=179&pitch=-6) are consecutive Baidu panoramas from 3 May 2017. The concrete flares out towards the circle. A light line stops partway across the left panel. There is a stone beside the end post, with two larger stones on the grass below the slim lamp. The centre joint reaches the posts. See also the [later cycling preview](https://www.youtube.com/watch?v=-MLejVGgVt0&t=807s) for the plaza beyond.

The model follows those landmarks. The post tilts, sizes and kerb positions are estimates. The two posts either side of the riding line are spaced 1.78 m centre to centre for bike clearance. Each post, the three stones and the lamp have individual collisions. The palm bed remains closed to wheels.

## Fitting the hill

Heights are interpolated from the game terrain. The 1.5 m cells run under the last 60 m of drive and share an edge with the plaza. Wheels, map and rendered ground use the same triangles. The terrain returns to the old height at the apartment sites and under the parking pads. The measurements below compare the old and new game surfaces.

| Segment | Before | After |
| --- | ---: | ---: |
| Maximum slope across 5.4 m of drive, 304 m to the top | 12.1% | 5.83% |
| Steepest ascent on the centre line from the junction to the star | 33.0% | 14.4% |
| Maximum slope across the western end of 五街 | 22.9% | 13.5% |
| Maximum slope along that end of 五街 | 11.5% | 15.8% |

The last figure is the tradeoff for meeting the raised junction without moving either apartment row. The climb remains steep. These values do not establish the actual slope of the street.

Run `node --test tests/shan-climb.test.mjs tests/shan-third.test.mjs` to check both terrain joins, all 1,024 added triangles, the apron, the gap and the 44 apartment foundations.
