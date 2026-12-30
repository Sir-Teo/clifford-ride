# The lane between 蝶舞轩 and 康怡居

[Face south from 绿怡南路](../index.html#survey/-456/82/180/-8/62/3) or [look back from 湖景一街](../index.html#survey/-452/856/0/-4/69/2.2). The [aerial sequence and linked street ends](estate-coverage.md#蝶舞轩-and-康怡居) establish the corridor. The [northern gardens](diewu-west.md) and [southern entrance](kangyi-first.md) locate the ends against the May 2017 street views. Neither confirms a dedicated pavement. [OSM way 1289142014](https://www.openstreetmap.org/way/1289142014) marks this lane private. The model represents circulation inside the estate and makes no change to motor access.

The game line runs 760.08 m north to south, including the [two shifts around building corners](kangyi-ends.md#western-lane-clearance). Its 4.6 m width allows [one walking line on each edge](../lane498-walk.js) 2.15 m from centre. Both use the same profile object. The 15 cm inset and 2.5 cm allowance for turning in pairs are estimates. The eastern line meets the two edges of 蝶舞十街 at about 50.41 and 55.81 m along the lane.

The [geometry tests](../tests/lane498-walk.test.mjs) check paired positions every 10 cm and the two corner matches within 2 cm in the model. The [player walk](../tests/lane498-walk.cjs) starts 6 m from the northern end and returns on the other side after turning 6 m before the southern end. Desktop Chromium and mobile WebKit each covered 1,505.41 m with the same player, a largest step of 2.26 cm or less, and no WebGL errors.

## Sixteen streets south of 蝶舞十街

The [street register](kangyi-map.md), [western offsets](kangyi-ends.md), [garden frontage](diewu-butterflies.md) and [south-facing courts](kangyi-rows.md) help locate the rows. The centreline and parked cars in the game constrain these walking lines. Lane numbers in this table are game IDs. Unnamed streets retain their existing names in the survey. The offsets are estimates for a shared road, with no claim of public access or a separate pavement.

| Row | Walking edges | Eastern connection |
| --- | --- | --- |
| 482–485 | Both | 485 蝶舞八街 meets 祈福大道 |
| 486 | South | No shared east node |
| 487–492 | Both | 490 康怡三街 meets 祈福大道 |
| 493 | South | No shared east node |
| 494 康怡一街 | Both | 祈福大道 |
| 495 | North | [康怡径](bend-walk.md#康怡径-and-青怡路), north edge |
| 496 康怡六街 and 497 | Both | [康怡径](bend-walk.md#康怡径-and-青怡路), both edges |

At the western end, 29 walking lines meet the east edge of 498. The four shifted junctions beside the bends use projected distances along both lines. All matches are within 2 cm in the model. Six more connect to the outer walk on road 18. That road can still send pedestrians around the palm roundabout. No turn crosses the median or changes car routing.

On the north sides of 486 and 493 and south side of 495 the noses of angled cars extend well into the walking strip. Both directions share the clear edge 15 cm inside the road. A clear sample near the centreline would not establish a safe walking route. Sections behind the cars may be private gardens. These placements reflect game collision checks, not measured walking habits.

The [player route](../tests/west-rows.cjs) walks each row and returns to 498, including short trips along 祈福大道 at all three through streets. Desktop Chromium and compact WebKit each completed 8,408.88 m in 31,980 steps. The highest single step was 2.51 cm. Both used the same character throughout and returned zero WebGL errors. The [moving checks](../tests/bend-walk.cjs) cover both directions at all 35 new turns, and the [clearance sweep](../tests/luyi-east-people.cjs) checks both initial sides even when the walker must use the other edge.
