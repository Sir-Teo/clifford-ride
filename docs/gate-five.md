# On foot from 十六街 to 5号门

From the west pavement of 学院路, follow the hedge south from booth 28 to the zebra crossing at the school. Across the road, the two southern piers of 5号门 frame a separate pedestrian gate. Go through it and turn left beyond the shade roof. The reddish paving borders lead up to 小广场, with 国际楼 straight ahead.

The reconstruction uses details from Baidu street photographs taken on 3 May 2017. The links below open individual tiles at the higher zoom level. The game builds the scenery from geometry, materials and generated foliage. The photos remain at the source.

## What the street photographs show

* The [eastern view from 学院路](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030930345119B&from=PC) frames a white gable between two rows of trees. A low clipped border runs along the left side. In the [adjoining view to the right](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800011705030930345119B&from=PC), two pale piers have stepped projecting caps and dark round plaques. A shallow roof projects behind them.
* [From the south](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030930372579B&from=PC) the narrow opening is clear. A dark bin stands by the end of the planting near the zebra. [Looking back along the kerb](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800011705030930386119B&from=PC) separates the bin and tree from the gate line.
* The [folding gate and cones](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800011705030930372579B&from=PC) show the motor housing, bright top caps, dark wheels and a yellow grid on the apron. The [closer view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030930345119B&from=PC) resolves the diagonally striped tape and square bases.
* At 十六街, the [front of booth 28](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030930183739B&from=PC) has white sliding window frames with a view straight through to the grass. Its [south face](https://mapsv0.bdimg.com/?qt=pdata&pos=4_3&z=5&sid=09004800011705030930213189B&from=PC) has a red plate, a pale notice and a yellow barrier cabinet. The [white arm](https://mapsv0.bdimg.com/?qt=pdata&pos=4_2&z=5&sid=09004800011705030930213189B&from=PC) carries short red reflectors.
* Behind the booth a [dusty pink umbrella](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030930183739B&from=PC) has a raised centre and scalloped edge. The hedge has scattered red flowers, a striped post and a white pole with a [vented box](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030930183739B&from=PC).

## Interpreting the walk

The 2017 photos show the long barrier closed. The [2026 Open Day programme](https://www.sohu.com/a/998368717_121293471) directs visitors to 5号门. The game places the 24 folding sections at the north end for that event and swings the smaller gate inward. The temporary board stands clear of both paths. Pier spacing, plaque surrounds, hinges, the seven cone positions, the two desks and their contents are estimates. The window notice, pole fittings and booth interior have simplified details. Unreadable lettering and the emergency number are omitted.

Six existing trees move to the edges of the drive. Five low planted beds leave gaps to both lawns and stop before the north–south path at x 275.4. The terracotta border follows the design of the [walk to 小广场](school-film.md). Its extent and the precise shape and number of the beds are inferred. The [earlier junction notes](college-gates.md) describe placement relative to the survey.

The earlier street adjustment left a 26% slope just inside the gate. Four working terrain heights at x 266 and 278, z −316 and −304, now interpolate between the unchanged levels at x 254 and 290. The maximum rise per metre across the centre of the walk falls from 26.2 cm to 8.7 cm. This is a modelling correction. The photos give a sightline but no measured slope. The map snapshot records the four overrides and the source terrain is unchanged.

## Repeating the checks

* [Walk from Gate 5](https://teozeng.dev/clifford-ride/#campus/gatefive) toward the gable. Compare the views [from the apron](../index.html#survey/246.4/-307.75/90/-2/64/1.84) and [looking back](../index.html#survey/272/-308/269/-6/67/1.84). For booth 28, look [past the hedge](../index.html#survey/234/-403/224/-12/71/1.84) or [across 十六街](../index.html#survey/237/-391/297/-13/65/2.25).
* `tests/college-gates.test.mjs` checks the sashes, trees, barriers, collision clearance through both openings and the turn beyond the shade roof. `tests/xueyuan-planting.test.mjs` checks the foliage in both renderers. `tests/xueyuan-south.test.mjs` compares the old and new grade along four lines across the drive.
* A Chromium walk with traffic disabled covered 387 m in each graphics mode. It followed the west pavement from booth 28, crossed the road, entered the south gate at z −303.23, turned at x 258.125 and walked as far as x 325. The return used the main opening and the same pavement.
