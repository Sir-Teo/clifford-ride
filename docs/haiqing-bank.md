# Western slope of 海晴居

[Face west towards the bank](https://teozeng.dev/clifford-ride/#survey/-889/187.8/273/0/64/1.74) or [look downhill from row B](https://teozeng.dev/clifford-ride/#survey/-906/142.55/90/-12/66/1.77). The [residential ends](haiqing-service.md) and [main drive](haiqing-west.md) use Baidu imagery. The shaded ends of the side streets are less certain.

## Evidence

In the [current western row tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227767/427170), line up the grey school roof with the first stepped apartment block to the east. The same narrow green strip can be followed south in [the adjacent tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227768/427170). Compare [Wayback release 45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227768/427170) for the tree cover between the apartment wings and the higher street. There is no ground-level confirmation of the exact kerbs, individual trees or planting behind the houses.

The [bank](../haiqing-bank.js) fills the gaps along the tree line while preserving the planting at the vehicle bays. Five low curved borders follow the ends of the game drives, with lowered sections at either side. Their colour, profile and position under the trees are estimates.

## Why the drives changed

The [previous parking correction](parking-pose.md) levelled the crossfall of 绿怡南路. At the downhill edge, the next 12 m terrain cell could drop by more than 6 m. The [new grade](../haiqing-grade.js) spreads the descent eastwards from that edge until it meets the gentler ground below. It also eases the transition along the north side. All 91 adjusted height samples and their surrounding cells lie inside the estate. The road lines and mapped entrances stay in place.

| Game drive | Steepest sampled grade before | After |
| --- | ---: | ---: |
| 478 | 49.2% | 14.8% |
| [470](haiqing-bend.md) | 50.2% | 14.9% |
| 471 | 41.7% | 14.8% |
| 472 | 41.6% | 14.9% |

These are model gradients. The [test](../tests/haiqing-grade.test.mjs) measures 30 cm spans at 25 cm intervals on the centreline and both edges of each drive. The reconstructed surface remains hilly. Heights come from the game's terrain and the parking correction. The photographs do not measure the real slopes.
