# 祈福大道 roundabouts and 迎风阁 bend

[Look west from 绿怡南路](../index.html#survey/-78/89/270/0/67/2.1) or [across the north entrance to the palm ring](../index.html#survey/-158/23/180/-6/69/1.9). The [main gate roundabout](gate-roundabout.md) farther north is a separate, smaller junction.

## What fixes the position

The [3 May 2017 east approach](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800011705030948177939B&from=PC) shows the zebra and parked cars. In [the adjacent sector](https://mapsv0.bdimg.com/?qt=pdata&pos=2_1&z=4&sid=09004800011705030948177939B&from=PC), the broad concrete apron leads into another arm. The [2017 and 2022 aerial comparisons](avenue-circle.md#reading-the-record) distinguish the palm ring from the [four planted arcs in the December 2022 gate views](gate-roundabout.md#street-evidence). The [Bilibili flight](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=15) supports the nearby skyline only. At the west bend see the [迎风阁 gate and booth](breeze-evidence.md) and [the building outside the curve](breeze-annex.md).

## Fitting the paths

The [model](../bend-walk.js) measures distances along the existing survey lines, in metres. The turns are inferred from the closest approaches of the two offset pavement lines. The measured clearances refer to the game. Exact kerb widths, the choice of exit and whether people walk around the inner island in practice remain uncertain.

| Junction | Ring station | Road and station |
| --- | ---: | --- |
| Palm ring 119 | 19.64 | 7 at 610.13 |
| Palm ring 119 | 138.04 | 18 at 9.20 |
| Palm ring 119 | 162.58 | 17 at 707.38 |
| Palm ring 119 | 281.83 | 8 at 7.90 |
| Gate 120 | 71.03 | 7 at 0.05 |
| Gate 120 | 109.84 | 8 at 616.33 |
| Palm ring 119 | 72.28 | 6 at 516.85 north |
| Palm ring 119 | 81.03 | 6 at 517.22 south |
| Palm ring 119 | 215.97 | 4 at 9.88 south |
| Palm ring 119 | 225.87 | 4 at 9.58 north |
| Gate 120 | 47.45 | 67 at 6.18 north |
| Gate 120 | 56.26 | 67 at 5.18 south |
| Gate 120 | 130.08 | 569 at 4.03 south |
| Gate 120 | 140.48 | 569 at 6.38 north |

For the eight side turns I sampled the pavement offsets every 2.5 cm along the modelled roads. Seven pairs meet within 2 cm. On the north pavement of the [western 鸿福路 approach](west-approach-walk.md) the change in heading leaves about 43 cm between samples. The walker crosses this gap in short steps. These distances describe the fit in the game. No photograph fixes the exact corner radius.

The vehicle junctions could send a walker more than nine metres away from the pavement, causing the crowd system to drop the person. Walkers now continue round both seams in either direction and can take a matched outer turn. Walkers on the palm island stay there. Gate pedestrians use the outside only. Existing crossing plans have priority. Both pavements of 绿怡南路 and 鸿福路 now connect in both directions. Scooter and car routing is unchanged.

On the east side of the palm ring the available strip at stations 239–248 narrows beside obstacles. The route runs 9.24 m from the centreline here, 26 cm inside the nominal road edge. It is a shared edge in the game. At 迎风阁 the two detours on road 14 keep to the verge beside the gate and the outside bend.

## Residential streets on the palm ring

The [蝶舞十街 gardens](diewu-ten.md), [绿怡一街 lawns](luyi-first-east.md) and [shop on 湖景二十六街](hujing-shop.md) help identify the surrounding blocks. The road links come from the shared vertices in the game survey. The 2017 images do not establish a separate sidewalk along any of these four streets. For 湖景二十五街 the route relies on the mapped lane and game clearances alone.

| Road | Side in road coordinates | Ring station | Lane station |
| --- | ---: | ---: | ---: |
| 481 蝶舞十街 | −1 | 111.50 | 280.71 |
| 481 蝶舞十街 | +1 | 117.22 | 282.64 |
| 585 绿怡一街 | −1 | 252.61 | 10.50 |
| 585 绿怡一街 | +1 | 248.31 | 9.98 |
| 652 湖景二十六街 | −1 | 205.39 | 12.53 |
| 652 湖景二十六街 | +1 | 199.72 | 10.03 |
| 653 湖景二十五街 | −1 | 182.95 | 10.68 |
| 653 湖景二十五街 | +1 | 179.80 | 10.45 |

All four use shared road edges. Pedestrians move inward beside parked vehicles and return to the edge in longer openings. A first pass outside the edge on the two lake streets crossed four 19–21 cm changes in surface height. The revised approach stays on the asphalt through those transitions. The 12% chance of turning onto a narrow street and 20% chance for a wider one are gameplay choices. The fit does not imply measured traffic or access rights.

## Verification

* The [player walk](../tests/luyi-ring-walk.cjs) follows the outside of each ring and crosses both side roads on their zebra markings. Both browsers completed 396.08 m at the palm ring and 257.13 m at the gate and 1,471.46 m from 绿怡一街 via both lake streets to 蝶舞十街 without changing scenes or reporting WebGL errors.
* The [moving check](../tests/bend-walk.cjs) completed 840 through trips at 0.96 and 1.45 m/s, plus all 330 turns, including the [western rows](lane498-walk.md#sixteen-streets-south-of-蝶舞十街), in both directions at 1.3 m/s. Each browser completed 3,340,442 updates on the successful trips. A walker choosing a different branch triggers a retry. Every step checks collision, 32 cm clearance and the 10 cm movement cap with 1 mm tolerance.
* The [station sweep](../tests/luyi-east-people.cjs) checks both directions, solo walkers and pairs. Its 150 roads include six rings and the west bend. Desktop Chromium and mobile WebKit each passed 7,965,978 sampled positions.
* Both profiles walked 63.8 m to the [palm belt and back](../tests/estate-circle.cjs), completed a driving lap and drove away from [five bays](../tests/avenue-circle-drive.cjs). These paths reuse existing surfaces and pedestrian rigs.

## Opposite ends of the four residential lanes

The [west edges of 绿怡东路](../luyi-east-parking.js) and [湖景路](../lake-west-approach.js) both run north in the game data. The [lane beside 蝶舞轩](lane498-walk.md) runs south. All three use side −1 at these junctions. Each entry below gives the residential lane station / through-road station. These are distances on the model centreline, measured from the first point on each line.

| Lane | Through road | Side −1 | Side +1 |
| --- | --- | --- | --- |
| 481 | 498 | 2.15 / 50.41 | 2.15 / 55.81 |
| 585 | 580 | 203.87 / 44.85 | 204.75 / 40.55 |
| 652 | 622 | 207.12 / 758.58 | 208.80 / 753.50 |
| 653 | 622 | 230.05 / 726.05 | 229.90 / 721.08 |

A 2.5 cm sweep found candidate turns on the offset paths. The first walk from 绿怡东路 onto the north side of 绿怡一街 dropped 21.7 cm as it left the raised pavement for grass. The walking line now follows the asphalt 19 cm inside the edge. The [corner checks](../tests/bend-walk.test.mjs) verify all eight matches within 2 cm in the game. No new motor turns or crossing rights are implied. Walkers already heading for a zebra keep their plans.

The [continuous player walk](../tests/luyi-ring-walk.cjs) starts beside 蝶舞轩, visits all four residential streets by the palm ring, walks beyond each eastern junction and returns to lane 498. Both profiles completed 2,240.79 m in 11,874 steps with a maximum step of 11.39 cm. This route exercises the eight outer corners in addition to the earlier three walks.

## 康怡径 and 青怡路

[Look east along the garden path](kangyi-oval-walk.md) or [south through the open gates](qingyi-junction.md). The mapped endpoints of 253 reach 青怡路 (85) at both ends of the oval. The path geometry uses the prepared game lines, with offsets computed on each side. The gate images and courtyard photographs establish landmarks. They cannot establish where people turn.

| Through road and model station | Side road and model station | Walking edge of side road |
| --- | --- | --- |
| 253 at 162.13 | 495 at 83.12 | North |
| 253 at 121.06 and 116.20 | 496 at 69.80 and 69.54 | North and south |
| 253 at 76.41 and 70.68 | 497 at 79.49 and 82.58 | North and south |
| 85 at 245.09 and 249.69 | 253 at 2.13 and 2.47 | Outside and inside |
| 85 at 410.43 and 405.82 | 253 at 229.98 and 229.56 | Outside and inside |
| 6 at 397.00 and 402.12 | 85 at 718.75 and 718.77 | West and east |
| 494 at 144.81 | 85 at 2.16 | East |

[Tests of all twelve turns](../tests/qingyi-oval.test.mjs) check that the edges meet within 2 cm in the model. Each turn works both ways. They preserve existing zebra plans. A player can also choose another path. On the southern part of 青怡路, the first parked cars along the west edge reach station 234.5 in the clearance sweep. Southbound walkers turn back at 236 m. New walkers south of that point start on the east edge. The same restriction keeps the west side from feeding a turn at 康怡一街. The [live walker test](../tests/bend-walk.cjs) checks the reversal separately over 50 ticks.

The [player route](../tests/qingyi-oval.cjs) starts on 康怡一街, passes through the gate to 绿怡南路, returns along 青怡路 and follows the outer curve to the three short streets. It returns along the inner curve. Both browsers walked 2,191.49 m in 8,819 steps with a maximum height change below 2.47 cm and no scene change.

## 青怡居 and 康怡居 roundabouts

The [northern booth](qingyi-entry.md) and [the entrance on the other side of 绿怡南路](qingyi-junction.md) use opposite edges of road 6. Likewise, the [western garden curve](kangyi-oval-walk.md) and the two approaches to the [fountain](kangyi-arc.md) leave opposite sides of 青怡路. Turns now look up the pedestrian's side first. This keeps the links independent and preserves the plan of a walker already bound for a zebra.

| Junction | Walking links | Basis |
| --- | ---: | --- |
| 574 to 573 and 479 | 4 | Use the outside ring and the tapered pedestrian paths at the booth. |
| 6 to 479 | 2 | Fit the north apron at stations 396.66 and 402.425. |
| 85 to 617 and 618 | 4 | Use the east edge and both sides of the short drives. |
| 447 to 617 and 618 | 4 | The two inner turns straddle the seam of 447. |
| 447 to 21 and 619 | 2 | Use one clear line per approach, in both directions. |

The [turn list](../court-walk.js) uses metres along the game survey. The [geometry checks](../tests/court-walk.test.mjs) compare both ends within 2 cm. This describes the game fit. Street views do not establish the precise offsets or turning rates. A straight offset along 479 appeared to collide at stations 14.5–22.9. The actual path curves around the [booth island](../qingyi-entry.js). On 21 the first probe at 2.6 m hit the edge near stations 49.8–55.4. The adopted 2.15 m line clears it. Walkers share one side on both 21 and 619 where the parking and barriers constrain the other.

The [continuous walk](../tests/court-walk.cjs) begins on 573, passes along 574 and 479, crosses at the tactile apron on 绿怡南路 and enters 康怡居 from 青怡路. It reaches the fountain loop and both gate drives, then takes the other path back to 573. Both browsers completed 2,097.47 m without a scene change. Maximum step was below 5.11 cm and lateral drift below 5 mm. Vehicle routing is unchanged.

## 青怡路 to 鸿福路 and 绿怡东路

Sixteen more pedestrian turns connect the two northern circles, the [六街 gate](qingyi-sixth.md), both sides of the [north entrance](qingyi-north-gate.md) and 绿怡十一街. The game survey winds the [kettle circle](qingyi-circle.md) and north circle in opposite directions. Walkers can complete a lap on either edge. Only the outer edges turn onto the connecting streets. The stations in [courtTurns](../court-walk.js) meet within 2 cm in the game. These are estimated walking lines, with no measured footfall data.

* On 92 the eastern line shifts from 2.60 m to 2.15 m off centre between stations 35 and 40 to clear the shelter approach. A constant 2.60 m offset was obstructed at stations 41.8–44.2.
* The [curving footpaths](qingyi-east.md) on 78 turn at 115.165 and 116.295 m. New pedestrians start before the gate. The vehicle path runs on into the avenue junction. Using its endpoint for a pedestrian turn could move a walker 36 m in one step.
* At 594 the north side carries both walking directions. The opposite line crossed 19 obstructions in the parking row. Pedestrians turn onto the outer footways of 祈福大道. The player can use the existing [yellow walk](qifu-crossing.md) north of the junction.

The [player walk](../tests/qingyi-rings.cjs) follows both loops, crosses the north yellow stripes in both directions, reaches 绿怡东路 and returns to the starting street via the 鸿福路 shelter. Desktop Chromium and touch WebKit each completed 2,195.85 m in 13,802 steps with the original player, a maximum height change of 10.26 cm and no GL errors. The [parking check](../tests/qingyi-rings-drive.cjs) cleared all 44 occupied radial bays per browser on loops 90 and 574.

## 绿怡东路 and the fourteen side streets

The [street table](../court-walk.js) uses the local survey in metres. The 27 turns include the two existing 十一街 turns. At the west end they connect to the outside of 祈福大道. At the east end they use the west walk along [绿怡东路](luyi-east-axis.md). The [十七街 entrance](luyi-gate.md) is on 绿怡东路. Its mapped west end stops about 46 m short of the avenue centreline. Walkers return at station 5 there. We have no evidence of a through path across that gap.

* Both directions share the north side except on 五街 and 十五街, where the south side cleared the parked cars. The gap from the road centre is 2.15 m on most streets. The line eases to 2 m from stations 216 to 219 on 十二街 and 十三街. Use 2 m throughout 十六街 and 十七街 to avoid repeated intrusions by the parked row.
* These offsets come from the game collision model. We checked 39 cm of clearance at 10 cm intervals and 45 cm ahead and behind each sample. They are estimates of usable space, independent of the direction of motor traffic. Pedestrians start between their turning stations to avoid placing them in the avenue. The gate signs, eaves and parking provide visual references for the [west](luyi-stops.md) and [east](luyi-nine.md) ends.
* The [continuous player test](../tests/luyi-rows-walk.cjs) alternates east and west from 二街 through 十六街, follows 十七街 to the turnback, then returns to 绿怡东路. Both browsers covered 3,817.28 m in 24,559 steps. Maximum height change was 10.77 cm. The same player stayed in the scene throughout.

## 湖景居 from 一街 to 二十三街

The [street plan](hujing-evidence.md), [aerial comparisons](hujing-openings.md) and the [2022 Bilibili flight](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=15) help locate the terraces. The turns use the game survey in metres. Kerb offsets, walking directions and the probability of a turn are estimates. The gaps under the trees do not establish pedestrian crossings of 祈福大道.

* The north walk on 一街 connects 湖景路 to the east side of 祈福大道. The next twenty streets each have a turn at both ends. 十九街 is road 16 in the survey, between roads 650 and 657. 二街 is digitised westbound. The [row table](../court-walk.js) derives the sign of the 2.60 m offset from the order of its endpoints, keeping visitors on the north side in either direction. Walkers start between those endpoints, clear of the two main roads.
* The north line cleared a 39 cm radius every 10 cm, including probes 45 cm ahead and behind. On 十九街 the south line intersected eleven obstacles at that offset. The moving checks exercise all 42 new turns in both directions, with the same 10 cm movement cap as the older loops.
* The [player route](../tests/lake-rows-walk.cjs) starts on 湖景路, walks along 一街 and returns to the avenue via alternate side streets. It finishes on the approach to the roundabout. Both browsers covered 5,510.30 m in 33,495 steps. The largest height change was 10.91 cm. Both kept the same player and returned zero GL errors.
* [Turn selection](../bend-walk.js) sorts each side by direction once. On long lists a binary search skips the earlier part of the route. The short scan ends at the first turn beyond the step. The [junction test](../tests/court-walk.test.mjs) checks for premature turns, repeat turns and extra calls to the random generator. In a local Node comparison of 500,000 decreasing-station steps per road with the same connections and no turns accepted, median times over nine runs fell from 27.06 to 10.29 ms on 17 and 28.46 to 8.90 ms on 622. This measures the lookup alone. Browser frame rates also depend on the scene.

## E区 and 翠湖居

The [May 2017 gates](cuihu-gates.md) and [terrace openings](equ-lake-ends.md) anchor the approaches. The road numbers and station distances are local to the game. The [district survey](equ-evidence.md) describes the naming overlap. In particular the two stretches called 翠湖二十五路 are staggered. Roads 651 and 677 meet 学院路 at about 900 m and 887 m respectively.

| Approach | New turns | Walking line |
| --- | ---: | --- |
| 湖景径 and the lane behind the east court | 14 | Keep to the edge facing the entrances. At the ends of 681 and 682, reach the corner before turning back. |
| 学院路 | 22 | Use the near pavement on both approaches to 二十路 through 二十三路. Leave the road crossing to the existing zebra logic. |
| Roundel and eastern return | 6 | Reach 674 from 二十五路 and 二十六路. The far end of 二十六路 turns onto 673. |

The [station table](../court-walk.js) fits both edges at offsets of 2.15 or 2.60 m. These are clearance estimates. The two vehicle directions share the same road record through each junction, so a single end destination could send a walker across the carriageway. The [turn lookup](../bend-walk.js) now distinguishes the halves and accepts only a turn reached on the current step. New walkers start within the 16 clear stretches. At 福荫路 the walkers on 二十六路 still turn back on their own side pending checks on the connecting pavement.

The [approach test](../tests/court-walk.test.mjs) follows both edges and both directions for all 16 stretches with optional turns suppressed. It checks for jumps and unintended crossings. The [moving test](../tests/bend-walk.cjs) also checks every optional turn in both directions. The initial run missed the four corners at the ends of 681 and 682 because the return limits fell about 5 cm short. The limits now coincide with the corner stations.

The [player walk](../tests/cuihu-rows-walk.cjs) follows the gates and both terrace ends, crosses 学院路 at the existing zebra at 468.5 m, passes the roundel on both sides and uses the southern 福荫路 zebra to reach 673. Chromium and touch WebKit completed 3,179.80 m with the same player and no GL errors. The largest step was 13.06 cm. The separate [parking test](../tests/equ-gate-drive.cjs) cleared both parked cars flanking the 福荫路 gate in both profiles.

## 福荫路 and 福华路

The [new turns](../fuhua-turns.js) use the existing game survey, in metres along each road. The [福荫路 street views](fuyin-road.md), [福华七街 booth](estate-northeast.md#booth-facing-福华七街) and [C区 entrances](cqu-links.md) locate the approaches. The street views do not establish precise walking lines or pedestrian volumes.

* Of 112 initial candidates, two at 福华三街 would send walkers down a short west stub with under 2 m left between the pavement and the dead end. Only the east arm is used. At 福华一街 two more turns became possible on the north line when the 福华路 offset narrowed from 5.70 m to 5.40 m over stations 952–956. The wider line failed the 39 cm check at stations 957.7–967.2 on both edges.
* The result is 48 turns at 福荫路 and 64 at 福华路. The two halves of each split street turn at the near kerb. This includes the two sides of 翠湖二十六路 at 福荫路. A direct turn across 福华路 at the far end of 福华二十五街 remains unverified. Stop at 144 m. At 148.2 m the straight 2.09 m south offset falls outside the estate polygon.
* At the last bend of 福华七街, rotating the 2.09 m offset instantly would move a walker about 78 cm. The two parallel lines meet about 40 cm along their respective tangents. The [walking profile](../funing-walk.js) applies that correction gradually over 5 m on each side. The fitted point is an estimate.
* The [approach check](../tests/court-walk.test.mjs) tests both directions on both edges of all 49 stretches in E区 and the eastern terraces. It also checks the estate boundary every 25 cm with a 42 cm allowance ahead and behind. The [player test](../tests/fuhua-rows-walk.cjs) alternates between the avenues from 一街 to 二十五街. The same player covered 4,541.46 m in 27,675 steps in both browsers, with a largest step of 11.99 cm and no GL errors.

## 福临路 and 福宁路

The [street survey](fulin-road.md) and [D区 views](dqu-courts.md) locate the side streets. The game now has 52 turns on 福临路 (698), 28 on the main section of 福宁路 (48) and six on its upper bend (689). These stations are intersections of the game's walking lines. The panorama dates, estimated dimensions and visibility limits for the [garden](funing-garden.md) and [parking lane](funing-road.md) are recorded separately. The photographs give no pedestrian counts.

* At 七街 the old walking lines missed by 36 cm. Applying the half-angle correction on the two segments either side of the bend puts the negative edge of 七街 at 578.377 m beside the 124.697 m point on 福宁路. The correction tapers to zero within six metres. The [vertex test](../tests/court-walk.test.mjs) covers both pavements except the separate hillside route at 35–99 m.
* The [turn table](../fuhua-turns.js) separates the four sections of 十八街 at 福华路, 福临路 and 福宁路. A pedestrian who passes a turn keeps walking. Previously the vehicle route selector could still send them down the centre of the same street a few metres later. Scooters retain their original routing.
* The [player replay](../tests/fulin-rows-walk.cjs) joins 二街 and 三街 via the upper bend, then alternates between the two avenues as far as 十八街. Chromium and mobile WebKit each covered 4,396.23 m in 26,779 steps with one character. The largest step was 10.98 cm. The [moving pedestrian replay](../tests/bend-walk.cjs) completed 1,800 trips per browser, including both directions at 416 corners.

## Southern curve and parking rows

The [walking lines](../court-link.js) use the existing road polylines and the parked vehicle positions in the game. The [D区 street views](dqu-courts.md), [二十街 parking evidence](dqu-nursery.md) and [湖畔豪庭 photographs](hupan.md) support the street details. Walking lines and turning points are estimates.

* At 豪景西路 (10), one edge eases around the parallel car near station 20. On 福华十七街 (708), 二十街 (707) and 二十一街 (706), the two walking lines use the open half of a shared street. These class 7 roads are available to the player but excluded from [automatic car routes](../traffic-turns.js). The [parking replay](../tests/court-link-car.cjs) puts a fleet car on the open edge at station 145 on 二十街. In each browser a walker took 780 updates to pass in both directions, returning to the kerb each time. The closest lateral distance from the car centreline beside the body was 1.499 m.
* Road 688 has no exported name. Its ends share centreline points with 福临路 (698) and 福华路 (230). The inside pavement carries the remainder of each step between records. At 福临路 the station direction and pavement sign both reverse. The outside pavement reaches the estate boundary before the 福华路 join. The 5 m offset first failed the 42 cm shoulder check at 304.2 m. On 福华路 the negative edge was still outside until about 81.2 m. Walkers turn back at 303 and 83 m respectively. The [boundary test](../tests/court-walk.test.mjs) checks the curve every 5 cm.
* The [three player walks](../tests/court-link-walk.cjs) cover the inside pavement from 福华路 to 福临路 (505.88 m), the opposite side through 二十街 to 福宁路 (760.45 m), and 学院路 to 环湖南路 via 豪景西路 (636.87 m). Each browser completed 11,660 steps across the three walks with a largest step of 12.20 cm. These are separate runs, with the same player throughout each run.

## Following the row pavements on the map

At walking scale the thin sand-coloured lines show the kerb routes between 祈福大道 and 绿怡东路. [First Street](luyi-first-east.md) starts on the outer pavement of the roundabout. The next thirteen rows meet both long walks. [Seventeenth](cuiyi-seventeen.md) turns back before the avenue. The western end of garden walk 575 also stops well short of the avenue. No new through road is implied.

The [map paths](../row-ways.js) follow the in-game pedestrian turns. The narrow strips indicate where the character can start a walk. They do not give real pavement widths. Their setbacks at lamps, parked cars, frames and garden walls are inferred for clearance. The 15th Street north stop and 7th Street bus stop are descriptive names for the [two rolled roofs](luyi-stops.md). The notice cases do not establish a bus route number. Map starts are behind the benches. The map also marks six [East Road crossings](luyi-east-parking.md) and the shorter yellow bars at the Seventh Street shelter, using the painted road stations and lengths from the 3D scene.

* `node --test tests/row-ways.test.mjs` checks the 28 junctions, seven crossings, bilingual shelter searches and the separate vehicle graph.
* Against a local source server, `node tests/row-ways.cjs` checks 2,250 starts and walks all the lines in both directions. `node tests/row-cascade-walk.cjs` follows the avenue from the shelter to Third Street and crosses to the [rock garden stairs](qianse-cascade.md) in one scene. Run each with `WEBKIT=1` for the phone profile.
