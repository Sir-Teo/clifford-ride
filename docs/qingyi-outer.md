# 青怡居 · 一街 north and the two 十街 rows

[一街 near 2栋](../index.html#survey/-219.3/42.3/353/14/69/1.8) · [10栋 by the southern circle](../index.html#survey/-331/43.6/304/10/59/1.7) · [十街 near 22栋](../index.html#survey/-455.4/-551.5/5/14/62/2.01) · [The plinth at 1栋](../index.html#survey/-185.8/-553.5/185/11/66/1.71)

## What changed

| Address row | Additional entrances | Source footprints |
| --- | ---: | --- |
| 一街 north | 7 | 299, 303, 304, 328, 331, 334, 335 |
| 十街 north | 7 | 376–378, 380–383 |
| 十街 south | 8 | 384–386, 393, 453–456 |

Both modes now show the 16 mapped walkup entrances on 一街 and the 17 on 十街. The other entrances in these rows already appeared in the [south gardens](qingyi-first.md) and at [the parking court](qingyi-tenth.md). Across 青怡居, 159 use the shared compact address sheet and four have their own 二街 models, [16栋](qingyi-pier.md) and [the three neighbours](qingyi-west-homes.md). The three [lower buildings](qingyi-low.md) account for the remaining outlines in the [district survey](qingyi-lanes.md). These are mapped addresses. The survey cannot establish whether every present-day gate is still in use.

## Evidence and estimates

* The [west end of 一街](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227765/427177) shows the long roofs giving way to the short notched end beside the circle. The recess on 10栋 (328) faces east. Its surveyed outline starts one vertex later than the [七街 reference](qingyi-wings.md). At 十街15栋 (393) the same shape ends the [west row](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227757/427176). All 16 corners register within 20 cm after accounting for orientation.
* Above 一街2栋, compare [Wayback 45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227765/427179) and [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227765/427179). Both show a pale area on the angled east half of the roof. The model follows the stepped cut with three flat panels. Height, use, precise limits and colour are uncertain. At ground level the entrance stays on the straight wall facing the path.
* A [2017 Baidu view across the southern gardens](https://map.baidu.com/@12616277.51,2611262.56,19z#panoid=09004800011705030957477999B&panotype=street&heading=2&pitch=10&l=19&tn=B_NORMAL_MAP) supports the district palette and garden rails. [Fang exterior 5](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/b961d413-f3f2-46f9-a73b-2f056949ac66/4000x3000.jpg?t=1) shows the dark entrance, canopy, lamps and curved ironwork. Neither is a direct view of all seven north doorways. The approach lengths and individual balcony fittings are estimates based on the footprints.
* On 十街 the [December 2022 view](https://map.baidu.com/@12616181.22,2612004.46,19z#panoid=09004800122212280845313526P&panotype=street&heading=149&pitch=-15) and the [west end aerial](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227757/427176) support reusing the red tile and small window returns at 22栋. The exact ventilation and AC count there are inferred from 10栋. On the [east side](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227757/427179), the footprint rows end at different distances from the tree cover. The plaster courses and vents below the downhill doors are inferred from the existing game elevations. These features retain the floor datum, exterior steps and door position.

## Limits and checks

All 22 complete footprints are more than 52 m inside 祈福新邨. The northern edges of 十街8栋, 6栋 and 2栋 project about 0.7, 0.9 and 1.3 m past the 青怡居 outline into the strip behind the fence. The existing outer faces keep their compact tower finish. Only the original vertices of those three buildings extend beyond the district polygon. All new details, including the garden corners and path links, stay inside both boundaries. Neither the checkpoint nor the road outside it changes.

Run `node --test tests/qingyi-{first,tenth-ends,outer,wings}.test.mjs tests/compact-grounds.test.mjs`. The new 22 compact shells use 27,979 fixed triangles and 840 fittings in this fit. The detailed returns would use 56,735 and 3,611. The 159 addresses share one 1024 × 640 compact sheet. In the browser, both directions of the two passages and each of the 22 approaches passed at three lateral positions in both graphics modes, 204 runs per mode with moving traffic disabled.

The [east landing check](qingyi-grade.md) covers the slope and the two sides of the path at 十街1栋.
