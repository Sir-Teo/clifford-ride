# The tree landing at 迎风阁

[Ride in from the crossing](../index.html#survey/-1117/334.6/90/-2/65/1.82), [stand between the pots](../index.html#survey/-1083/334.6/90/-7/66/2.29) or [look down on the terrace](../index.html#survey/-1079/357/16/-32/68/16). The whole 120 × 108 m terrain patch lies inside 祈福新邨. It covers the water between the eight 迎风阁 towers.

## How high is the water?

The [view along the shelter](https://map.baidu.com/@12615316.6,2610999.12,19z#panoid=09004800011705031025558159B&panotype=street&heading=100&pitch=0) and [view from the crossing](https://map.baidu.com/@12615316.61,2610986.39,19z#panoid=09004800011705031025532849B&panotype=street&heading=81&pitch=0) on 3 May 2017 show the water and landing through low planting. A tall ramp would have hidden the near shore. The previous game put the paving at 32.025 m, over two metres above the footway. The revised estimate is 30.16 m at the brick apron and 29.77 m at the water. The [approach](../breeze-pools.js) rises about 24 cm in 8.75 m from the back of the footway.

The [ground mesh](../yiyun-basin.js) replaces 180 coarse triangles with 11,520 small ones. The new grid follows the bank on both sides of the water and meets the original grid at the edges. The rider uses the same triangle heights. The main pool keeps its original mapped outline. The small southern lobe and connections are inferred.

## What to look for

The [Fang photograph filed in July 2015](https://img7.soufunimg.com/viewimage/agents/2015_07/23/M05/0B/BB/wKgELFWwqEmIONoRAAEUtZBVpD4AASVLAHE2M0AARTN629/1400x1050.jpg?t=1) shows a single tree with dark rails at its base, four petal-shaped arcs in the paving and narrow steps around the edge. The green columns stand on pale blocks projecting over the water. Round planters follow the corners of the brick approach. The [closer street view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705031025532849B&from=PC) resolves the thin frames around the green panels. A [second photograph](https://imgs.soufunimg.com/viewimage/house/2012_09/10/gz/1347249510178_000/1400x1050.jpg?t=1) shows pale stones dividing the water near the towers.

The [model](../breeze-landing.js) uses ten columns, ten planters and two steps. Their number, dimensions, finishes and hidden edges are estimates. The narrow dark strip beside the apron is modelled as paving. The photographs alone cannot establish the material, exact elevations or present condition.

The [checks](../tests/breeze-landing.test.mjs) compare all the fine triangles with the riding surface, preserve the heights under the eight towers and both bordering roads, and test three clear lines to the tree. In both graphics modes the bike completed the trip from the crossing and back without a retry.

## Walking through the gardens

The July 2015 photograph above shows a dense dark guard around the tree. The 72 square pickets are an estimate of its spacing and profile. Open ends sit against the rails. Across both landings the 200 short paving sections now use flat strips, saving 2,000 triangles. The dark arcs still follow the circular rims and four petals.

The [walk and drive test](../tests/breeze-landing-walk.cjs) follows the pavement past the sign, uses both garden openings, visits the tree and returns to the parked cars. It checks clearance at each step and tests all three departures with moving traffic paused.
