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

## Qifu 112 follow-up on 福怡路

Both browsers returned identical results on all 295 roads. The screen now checks 299,832 placements, with 792 obstructed on 22 roads and 88 outside on 15 roads. There were no unplaced samples. The line limits in [fuyi-walk.js](../fuyi-walk.js) exclude 36 of the original requests at the ends of the carriageways. To distinguish that change from the effect of moving the walks, the table below shows the two roads separately. Other roads retain their baseline counts.

| Road | Earlier samples | Earlier obstructed | Earlier outside | Current samples | Current obstructed | Current outside |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 649 west | 6,484 | 1,708 | 10 | 6,452 | 0 | 0 |
| 224 east | 6,524 | 951 | 12 | 6,520 | 0 | 0 |

The west walk runs from station 94 to 1,706, the east from 6 to 1,640. Each uses the outer pavement. The pavement width behind parking bays varies, especially around the [villa tree beds](fuyi-verge.md). The game uses interpolated offsets and a correction along the road at bends. These are estimates from the game's collision and surface geometry. The [boundary check](../tests/fuyi-walk.test.mjs) tests centre and pair positions every 5 cm. It also checks that walkers turn back before passing either end.

The [player replay](../tests/fuyi-pavements.cjs) covers both sides in one walk via the board crossing at z ≈ 527.8. The player walks the last part of each side twice to reach both southern limits. The distance was 3,888.75 m in full Chromium and 3,888.72 m in compact WebKit. The largest vertical step in each was 11.21 cm. The [crossing replay](../tests/avenue-crossings.cjs) checks each direction separately at z ≈ −406, −274, 76.7 and 103.9. A pedestrian waits for the far carriageway to clear before starting. The board crossing is a player route only.

The far southern stripes near z = 830 remain visible. The skew between them brings the direct walking line within roughly 55 cm of a planting at (−482.1, 830.5). This fails the 38 cm clearance check around its footprint. The crossing replay checks all four approaches to these stripes for an unintended reservation. It also tests walkers coming from both longitudinal directions on each side at the four enabled pairs.

The [moving replay](../tests/bend-walk.cjs) covers the two outer pavements at 0.96 and 1.45 m/s. The [denser sweep](../tests/luyi-east-people.cjs) also checks the space occupied by pairs. Near west stations 1,472, 1,530 and 1,553, changing the setback too late brought a moving walker closer to the lamp or cars than a stationary point. The final profile starts moving outward earlier.

### Side streets to verify

Projecting the existing lines onto the outer pavement gave ten candidate turns within 2 mm in game coordinates. The Qifu 117 walk below also checks the return end of road 461. The two pairs at road 6 must approach from opposite sides of the divided avenue.

| Outer pavement | Side road | Side road stations, m | Avenue stations, m |
| --- | --- | --- | --- |
| 649 | 6 | 213.955, 213.846 | 956.889, 968.085 |
| 649 | 20 | 1941.284, 1941.276 | 738.445, 747.815 |
| 649 | 461 | 6.492, 5.546 | 994.321, 984.291 |
| 649 | 461 | 265.478, 264.717 | 1223.207, 1230.846 |
| 224 | 6 | 241.980, 241.950 | 755.518, 743.338 |
| 224 | 67 | 300.477, 300.589 | 1427.038, 1437.041 |

## Qifu 113 at the tunnel and the western exit

On [耀福街](yaofu.md), use stations 18–619 on both sides, moving to 5.25 m from the centre through the portal walls. On [绿怡南路](kornville-lane.md), both directions use the clear side at stations 6–849. The shoulder narrows from 4.375 to 2.5 m. The bend near station 208 needs a 13 m transition for the outside line. The limits leave room for talking pairs and avoid abrupt changes in ground height. These are estimates fitted to the game. They leave the vehicle routes unchanged.

The survey in both browsers returned 299,784 placements on 295 roads, including 3,376 on 474 and 2,408 on 567. Neither road had any flags. Estate totals fell from 792 to 270 obstruction flags and from 88 to 86 exterior placements, with zero missing placements. The sample excludes intervals removed from the spawning pool.

The [player](../tests/outer-pavements.cjs) covered 859.46 m on the western lane and 588.08 and 614.20 m along the two tunnel walls. Maximum vertical step was 11 cm. The [moving test](../tests/bend-walk.cjs) checks 0.96 and 1.45 m/s in both directions. The [pair sweep](../tests/luyi-east-people.cjs) uses 1.4 m/s on these roads. Forcing a centreline speed of 2 m/s through the outside bend exceeds the follower's 2 m/s cap and causes a reset near station 475. The ordinary walking speed tops out at 1.45 m/s.

## Qifu 114 at the fountain and entry roads

* The [2017 海晴居 view](https://mapsv0.bdimg.com/?qt=pdata&pos=1_0&z=3&sid=09004800011705031002572799B&from=PC) and [parking survey](haiqing-evidence.md) put pedestrians outside the radial parking. On 455 both directions use the same 17.85 m radius about (−706, 148.3). At 18.20 m the sampled foot envelope hit an obstacle. The [player test](../tests/fountain-ring-walk.cjs) walked 224.30 m over two laps with no drift over the seam.
* On [Wonderland frontage](wonderland-front.md) 191, the centreline enters the polygon before the negative pavement. The positive walk covers 33–330 m and the negative one covers 48–156 and 163–330 m. Walkers turn back on either side of the pool obstruction. Do not infer a missing real-world pavement from this model constraint.
* On [hospital approach](hospital-crossing.md) 320, stop at 48.2 m on both edges. The negative edge can reach the boundary at about 49.5 m with a 55 cm sidestep. The [approach test](../tests/hospital-edge-walk.cjs) checked 13,694 positions per browser. All three fits use estimated dimensions and retain the existing driving graph.

Both browser profiles returned identical rows for 299,698 ordinary placements. The three roads had no flags across 1,638 samples. The remaining 148 obstruction flags span 18 roads, with 46 exterior placements on 12 roads and no missing placements. Changes to the tested intervals account for 86 fewer samples than Qifu 113.

## Qifu 115 at the perimeter and 山泉居

Both browsers returned identical results from 299,490 placements on 295 roads. All placements were inside the polygon. There were 78 obstruction flags on 14 roads and no failed spawns. The screen samples 208 fewer placements than Qifu 114 because the spawn ranges now stop at the fitted limits. It does not establish that every possible sidestep, player movement or traffic turn stays inside.

* The [山泉居 circuit](shan-loop.md) replaces a series of disconnected walking lines past the parked rows. The [钟屏岔道 entry](entry726.md) and road 327 use the same turn logic as the other outer pavements. On 327 the shoulder moves inward from 5.625 to 4.32 m by the crossing, then opens out past the drops. The 14–244 m limits keep both sides inside.
* The [edge test](../tests/estate-limits.cjs) checked 84,002 steps per browser across roads 242, 280, 286, 321, 449, 450, 536, 725, 801 and 803. The last two have two separate runs each where the path leaves and re-enters the polygon. The [hospital crossing photographs](hospital-crossing.md) support the relative position of path 801 and road 321. All limits are estimates derived from the game geometry.
* On 449 the motor routing graph could divert pedestrians to 561 or 435 before their turnaround. Fitted spurs without pedestrian links now follow their own line past these nodes. The 7.94 cm maximum planar step excludes vertical motion. Before Qifu 117, roads 449 and 725 had kerb height changes of about 16.5 cm at the side junctions.

Remaining road IDs by obstruction count are 22 and 624 (10 each), 48, 456, 476 and 477 (8 each), 454 (6), 331, 538 and 630 (4 each), 8, 9, 576 and 610 (2 each).

## Qifu 116 across the remaining approaches

The [western lanes](west-lanes.md), [lake and plaza lanes](lake-lanes.md), [four pinch points](approach-pairs.md) and [海晴居 entrance](haiqing-checkpoint.md#walking-between-the-gate-the-ring-and-绿怡路) account for the 14 roads flagged in Qifu 115. The revised walking intervals reduce the screen by 12 samples. The ordinary screen now covers 299,478 placements on 295 roads. It tests centres inside Clifford and cannot tell whether the original spawn pool contained other centres.

The additional pair check uses the same 6 m start and 14 m pitch as the neighbourhood spawn pool on roads with pavements. A separate [pool test](../tests/estate-life.test.mjs) puts an outside road within spawning distance. The pool now rejects centres outside the polygon before selecting nearby walkers or scooters. At the hospital and on ring 240, a conversation could put one member against street furniture. At initial placement both members now check the same candidate midpoints, moving together where necessary. A nearby rider can prompt a sidestep along the kerb if a direct push would enter the shelter.

Run the following against a local source server. Each command saves its report before failing on a clearance, boundary or placement error.

```sh
node tools/estate-pavements.cjs ordinary.json --check
WEBKIT=1 node tools/estate-pavements.cjs compact.json --check
node tools/estate-pavements.cjs pairs.json --pairs --check
WEBKIT=1 node tools/estate-pavements.cjs pairs-compact.json --pairs --check
```

The ordinary and paired screens returned zero flags in each profile. The paired screen checked 16,256 placements on 66 roads. The screens test model positions from rest. They do not certify unrestricted movement, moving traffic encounters, every intermediate point, or real-world pedestrian access.

## Qifu 117 on 福怡路

The [twelve turns](../fuyi-corners.js) use both ends of the same driveway on 461. On road 6 pedestrians approaching from the west join 649. Those approaching from the east join 224. A walker already east of both can continue to the palm ring at 119. Spawn positions exclude the median and the parts of the four side roads beyond the outer kerbs. These limits come from the model and are estimates.

The [continuous walk](../tests/fuyi-turns-walk.cjs) covers 2,142.57 m including a 12 m excursion down each pavement and back, crossing the avenue at the marked stripes. Desktop Chromium and compact WebKit each completed 12,806 steps. Each also passed 2,150 moving trips and the placement screens with zero flags across 299,154 ordinary and 16,212 paired candidates. The sample counts fell by 324 and 44 as the new limits exclude part of the vehicle network.
