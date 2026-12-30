# 海晴居 · finding the drives and garden paths

[Start beside the two parked cars](../index.html#bike/-622.4/251.64/1.57) on the east drive. The two lines above the small map read **Haiqing / East drive** in English and **海晴居 / 东侧车道** in Chinese. These are descriptions for orientation. They leave street signs, recorded names, vehicle access and routing unchanged.

## How the labels fit

The [entrance photograph and aerial comparison](haiqing-evidence.md) identify 海晴居. The [3 May 2017 view west across the drive](https://map.baidu.com/@12615859.47,2611105.36,19z#panoid=09004800011705031001423739B&panotype=street&heading=270&pitch=-6) and [next view south](https://map.baidu.com/@12615859.47,2611090.67,19z#panoid=09004800011705031001397209B&panotype=street&heading=280&pitch=-8) place the [pool walk](haiqing-pool-walk.md) among the parking rows. The opposite drive is visible from the [western approach](haiqing-west.md). The [2022 aerial preview](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=185) helps place the southern apartment rows but gives no readable street names.

| Game road | Local reference |
| --- | --- |
| 454–456 | Two [north gate lanes](haiqing-checkpoint.md) either side of the booth and the [fountain](haiqing-hall.md) loop |
| 457–459 | [West and east drives](haiqing-departures.md) and the [southern return](haiqing-south-entry.md) |
| 461 | [Side facing 福怡路](fuyi-court.md), stopping where the [one-way exit](kornville-lane.md) turns out of the district |
| 462–466 | [Southeast garden](haiqing-lane.md), [channel](haiqing-channel.md), [arched bridge](haiqing-bridge.md), [round garden](haiqing-circle.md) and [palms](haiqing-palm.md) |
| 467–469 | [Winding path](haiqing-walk.md), [pool](haiqing-pool-walk.md) and [rear of the clubhouse](haiqing-parking.md) |
| 470–473 | [Northwest bend](haiqing-bend.md), [west garden](haiqing-orchard.md), [twin tracks](haiqing-twin.md) and [hillside](haiqing-upper.md) |
| 478 | [Northern parking row](haiqing-west.md) |

The [helper](../haiqing-place.js) follows the nearest lane already selected by the rider, with the existing 3 m allowance outside its edge. The cut at Z 342.9 on road 461 uses the last bend before the exit. Landmark descriptions cover the associated path, so the feature may be around a corner. Existing names such as [海晴六街](haiqing-sixth.md) and 绿怡南路 take precedence. No inferred house or street numbers are displayed.

## Checks

Run `node --test tests/haiqing-place.test.mjs`. The [car switching playthrough](../tests/car-entry.cjs) passed in full Chromium and compact touch WebKit. Both retained the east drive label during approach, pullout, transfer to the second parked car, return to the first and boarding a moving car. Switching the interface language updated both lines. The helper reuses string pairs and introduces no new meshes, textures or spatial queries.

A separate spot check sampled one position per labelled road in both languages on each browser. All 40 readings per browser matched the selected road and fit the secondary line without overflow. This check sampled positions independently. The car switching playthrough above tested continuous movement.
