# Walking clearance inside Clifford

Use a local source build and the same Playwright setup as the driving tests. Set RIDE_URL to the local server, then run both commands.

```sh
node tools/estate-pavements.cjs full.json
WEBKIT=1 node tools/estate-pavements.cjs compact.json
```

The [screen](../tools/estate-pavements.cjs) places one ordinary pedestrian from rest every metre, facing both ways on each requested side. It samples road centres within the estate starting five metres from each end, omits ramps and reservoir barriers, and respects fitted street intervals. It records the simulation's resulting position, which may lie on a different side on a divided road. The two directions may flag the same object. These are diagnostic samples, not counts of distinct obstacles or people. Static placement cannot establish that a player or a moving pair will get through.

## Qifu 111 baseline

Full Chromium and compact WebKit returned identical rows. There were 299,868 placements on 295 road records. Of those, 3,451 had a collision or failed 32 cm clearance on 24 roads, 110 were beyond the polygon on 17 roads, and none failed to place. The seven roads in the [southern curve and parking pass](bend-walk.md#southern-curve-and-parking-rows) had zero flags. The table retains every flagged record, including unnamed roads. A dash indicates no obstructed station in this sample.

| Road ID | Export name | Samples | Obstructed | Outside | First obstruction, m |
| ---: | --- | ---: | ---: | ---: | ---: |
| 649 | 福怡路 | 6484 | 1708 | 10 | 124 |
| 224 | 福怡路 | 6524 | 951 | 12 | 46 |
| 567 | 耀福街 | 2444 | 356 | 2 | 12 |
| 474 | 绿怡南路 | 3388 | 166 | 0 | 778 |
| 455 | — | 312 | 118 | 0 | 5 |
| 12 | — | 632 | 34 | 0 | 49 |
| 726 | — | 396 | 20 | 2 | 37 |
| 13 | — | 1420 | 14 | 0 | 33 |
| 22 | — | 1032 | 10 | 0 | 16 |
| 624 | 倚湖街 | 1208 | 10 | 0 | 115 |
| 48 | 福宁路 | 2760 | 8 | 0 | 7 |
| 456 | — | 136 | 8 | 0 | 10 |
| 476 | — | 364 | 8 | 0 | 25 |
| 477 | — | 364 | 8 | 0 | 59 |
| 454 | — | 140 | 6 | 0 | 17 |
| 191 | — | 1196 | 4 | 26 | 158 |
| 331 | — | 160 | 4 | 0 | 44 |
| 538 | — | 1300 | 4 | 0 | 277 |
| 630 | 绿怡花园十六街 | 368 | 4 | 0 | 7 |
| 8 | 祈福大道 | 2440 | 2 | 0 | 140 |
| 9 | 福荫路 | 3828 | 2 | 0 | 959 |
| 327 | — | 936 | 2 | 4 | 111 |
| 576 | — | 896 | 2 | 0 | 150 |
| 610 | — | 928 | 2 | 0 | 112 |
| 242 | — | 56 | 0 | 8 | — |
| 280 | — | 104 | 0 | 4 | — |
| 286 | — | 268 | 0 | 6 | — |
| 320 | — | 216 | 0 | 14 | — |
| 321 | — | 128 | 0 | 4 | — |
| 449 | — | 68 | 0 | 2 | — |
| 450 | — | 124 | 0 | 2 | — |
| 536 | — | 88 | 0 | 2 | — |
| 725 | — | 84 | 0 | 4 | — |
| 801 | — | 168 | 0 | 6 | — |
| 803 | — | 120 | 0 | 2 | — |

## Follow-up measurements

* [福怡路](fuyi-verge.md) has two one-way records. The outer pavement is on the positive side of both. At half-metre spacing, no single fixed offset cleared the full length. On 649 every tested offset from 4.35 to 7.65 m failed at stations 87–89 m with a 39 cm radius and 45 cm longitudinal allowance. Inspect the retail frontage, central planting and parking gaps, and keep the existing pedestrian crossings.
* [耀福街](yaofu.md) starts outside the estate. Start the positive line after 14 m, then check the tunnel and checkpoint separately. Test 5.10 m inside the tunnel and taper into the wider pavement away from its walls. At [the western booth](kornville-lane.md) on 474 the road narrows at stations 754–778 m. Both 2.35 m lines passed a local static check near the end, but that offset does not work for the whole street.
* [Wonderland](wonderland-front.md) frontage 191 needs a separate entry limit on each pavement. Its negative side enters the estate near 44.5 m. Also check the pool shoulder near 158 m. At the [hospital junction](hospital-crossing.md) the negative edge of road 320 leaves the polygon near 51.2 m. Test a turnaround before 50.5 m and leave the exterior section untouched.

All distances here are game geometry estimates. They do not establish public access or current real-world kerb positions.
