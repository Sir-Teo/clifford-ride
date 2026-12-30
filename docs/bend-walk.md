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

## Verification

* The [player walk](../tests/luyi-ring-walk.cjs) follows the outside of each ring and crosses both side roads on their zebra markings. Both browsers completed 396.08 m at the palm ring and 257.13 m at the gate without changing scenes or reporting WebGL errors.
* The [moving check](../tests/bend-walk.cjs) completed 40 through trips at 0.96 and 1.45 m/s, plus all fourteen turns in both directions at 1.3 m/s. Each browser completed 148,436 updates on the successful trips. A walker choosing a different branch triggers a retry. Every step checks collision, 32 cm clearance and the 10 cm movement cap with 1 mm tolerance.
* The [station sweep](../tests/luyi-east-people.cjs) checks both directions, solo walkers and pairs. Its 69 roads include both rings and the west bend. Desktop Chromium and mobile WebKit each passed 5,033,742 sampled positions.
* Both profiles walked 63.8 m to the [palm belt and back](../tests/estate-circle.cjs), completed a driving lap and drove away from [five bays](../tests/avenue-circle-drive.cjs). These paths reuse existing surfaces and pedestrian rigs.
