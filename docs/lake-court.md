# 祈福湖 · The basketball court and the tiled roofs

[Look west from 环湖北路](../index.html#survey/544.64/491.51/270/-8/65/2.2). Follow the narrow paved branch south of the fence to the [three tiers of seating](lake-court-seats.md). Turn right through the opening or left to the pair of low [tiled blocks](../index.html#survey/543.84/518.81/270/-5/65/2.2). Across the road, the [little white building](../index.html#survey/544.64/480.91/111/-5/66/2.2) has two high vents.

## What changed sides

The previous building at (525, 477) stood on the end of a court. Its red patch is part of the painted key. [Esri Wayback 13192, west](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227772/427189), [east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227772/427190) and [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227772/427190) resolve the white arcs and centre line. These are 2022 and 2025 releases. The exposure dates are unknown.

From one Baidu camera on 2 May 2017 the [red tiled hut](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800121705021551122629B&from=PC) faces the [opposite hoop and corner fence](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800121705021551122629B&from=PC). Following the same road south establishes the sides of the street.

| Position along the road | Visible features |
| --- | --- |
| [North approach](https://map.baidu.com/@12617126.86,2610848.95,19z#panoid=09004800121705021551096519B&panotype=street&heading=230) | Grass outside the end fence, a path between the court and the lake. |
| [Centre line](https://map.baidu.com/@12617126.02,2610823.68,19z#panoid=09004800121705021551143549B&panotype=street&heading=270) and [south key](https://map.baidu.com/@12617126.03,2610814.77,19z#panoid=09004800121705021551159069B&panotype=street&heading=270) | Two backboards, red keys, a green surface, chain mesh and paired floodlights. |
| [South corner](https://map.baidu.com/@12617126.03,2610806.12,19z#panoid=09004800121705021551173779B&panotype=street&heading=270) | Bench behind the fence, a narrow paved branch and cream walls with red tiles. |
| [Paired eaves](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800121705021551193889B&from=PC), [passage](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021551193889B&from=PC) and [WC sign](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800121705021551193889B&from=PC) | Two separate buildings, a paved gap, pale doors and lights. The small sign supports WC. The use of individual doors remains unknown. |

The [2022 film](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=121) and adjacent frames show the tree belt and villas. I could not identify these doors or the fence opening in the film or a public 公众号 article. A [local facilities overview](https://www.sohu.com/a/529052024_120682637) lists basketball among several sports without locating this court.

## Fit and remaining uncertainty

The [plan](../lake-court-plan.js) registers the aerial to the game origin at 22.9652° N, 113.323° E, using the projected Baidu positions only to order views. The court fits the 16 × 30 m clearing. Ten terrain vertices in two columns replace a slope of more than five metres. The shoreline and the next column supporting the street stay in place. The south gate near the seating is an inferred playable opening. Counts of door leaves, the back walls, exact roof pitches, surface heights, lamp spacing and today's access are unverified.

The [seven roof outlines](../estate-annexes.js) include the [two gallery buildings](lake-gallery.md), the small [plaza building](lake-plaza.md), and the [south shelter](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227776/427188). I kept the first three positions and moved the last roof one metre towards the water so its wall clears path 713. Its doors now follow the upper walk. The small isolated roofs' uses remain uncertain.

Run `node --test tests/lake-court.test.mjs tests/lake-recreation.test.mjs` for the two entrances, seating clearance, grade, roof positions, road margin and geometry budget.

## From the key to the gate

The [upper view of the north basket](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800121705021551122629B&from=PC) shows a white upright and angled rear brace. The [lower panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021551122629B&from=PC) shows the short arc inside the red key and the baseline. From closer to the centre line, compare [one end](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800121705021551143549B&from=PC) with the [opposite basket](https://mapsv0.bdimg.com/?qt=pdata&pos=3_14&z=5&sid=09004800121705021551143549B&from=PC). Both have pale boards, faint rectangular targets and red below the rims. The game estimates the dimensions and represents each net with eight pairs of crossed strips. The two ends share the same frame profile.

[Stand near the north key](../index.html#survey/530/486/342/-4/62/1.73) or [look down the court from the gate](../index.html#survey/531/503/344/-2/62/1.73). The short arcs align with the rims. Straight returns join the long arcs to the baselines. Flat paint replaces boxes, and the circular marks share vertices along their edges. The [lighting and fence](lake-court-fence.md), [seating](lake-court-seats.md) and [paving](lake-court-walk.md) follow the same gate opening.

The previous court mesh used 1,414 triangles plus 224 per generic basket. Including both baskets, the complete court now uses 1,677 triangles. The [court tests](../tests/lake-court.test.mjs) cover the painted surface, hoop positions, gate clearance and full geometry budget. Desktop Chromium and mobile WebKit each covered 160.93 m in the [gate and shoreline test](../tests/estate-shore.cjs) without WebGL errors.
