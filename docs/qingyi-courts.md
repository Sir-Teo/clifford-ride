# 青怡居 · 二街 and 三街

[Approach 三街19栋](../index.html#survey/-438.3/-96.4/180/19/60/1.78) · [Inspect the 二街 entrance at the bend](../index.html#survey/-196.1/-23.7/180/10/55/1.76) · [See the recessed end at 青怡路](../index.html#survey/-315/-27/62/13/49/1.77)

## Which entrances

The two rows use [the existing address survey](qingyi-lanes.md) and [mapped outlines](footprint-sources.md). Each blue plate carries the street and the mapped building number. The gaps in the numbering follow the record.

| Court | Additional compact doors | Source roofs |
| --- | ---: | --- |
| 青怡二街, east | 9 | 296–297, 305–311 |
| 青怡二街, west | 6 | 339–341, 348–350 |
| 青怡三街, east | 10 | 294–295, 312–319 |
| 青怡三街, west | 10 | 336–337, 343–347, 363–365 |

Together with the [tiled corner](qingyi-pier.md) at 342 and the [west gardens](qingyi-west-homes.md) at 338, 351 and 352, this accounts for all 19 and 20 mapped entrances respectively. The four special entrances keep their own plate sheets and planting.

Both 祈福新邨 and 青怡居 contain the full extent of every added footprint. The closest of the four angled east ends, 295, sits about 1.80 m inside the district limit at the outer tip. The slanted walls keep their flat panels. Projecting canopies, steps and garden gates use the straight 9.8–9.9 m part of the frontage, with stair centres at x = −196.15 to −195.8. The entrance axes meet the private lanes before they end. Tests check both 94 cm edges of each half-width approach, the garden openings, all generated vertices and the corners of the projecting boxes against the two boundaries.

## What the photos establish

* [Fang image 8](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/7f5dc4a4-0dbd-419f-9fbb-54b2029aaba4/4000x3000.jpg?t=1) places the pale stucco, bowed railings and stepped square piers on 二街. The street name is legible. Its treatment is clearest at the previously fitted corner.
* [Fang image 5](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/b961d413-f3f2-46f9-a73b-2f056949ac66/4000x3000.jpg?t=1) shows dark iron railings with gold centres, four projecting tiers, wall-mounted condensers, a tall sash over the stair and a shallow flaring hood with two lanterns. The entrance reads 19. Five mapped streets here have a 19栋. The wide front fits the long straight blocks, including 三街19栋, but the street is unresolved. The 24 long façades use this as an architectural example. The 3.74 m cap width, moulding profiles, grilles and occupancy details are estimates. Both image paths carry a November 2019 date. The capture dates are uncertain.
* The [matching recesses on 青怡路](qingyi-wings.md) give a closer comparison for the five sixteen-corner blocks facing the spine. The inner shelves and pipe runs at 310, 313, 317, 336 and 345 use the same 20 cm plan tolerance as the northern group. The broad terminal piers stay blank. Room use, individual AC locations and the precise door styles on 三街 are unconfirmed.

## Performance and riding checks

Compact mode retains the original roof elevations and corners. Repeated windows on other elevations use the existing day and night tower sheet in one panel per run. The entrances keep modelled balconies, steps, lanterns and iron fences. The shared address canvas now covers 60 doorways at 64 pixels per tile, with 62 visible pixels after insetting the edges. The 960 × 256 sheet adds 557,056 bytes over the former 832 × 128 sheet.

The isolated 35 shells use 43,854 fixed triangles and 1,161 nearby fittings. Drawing every elevation with the detailed shell routine on the same footprints took 94,556 triangles and 6,142 fittings. These comparisons exclude the shared doors, paving and gardens. The [focused tests](../tests/qingyi-courts.test.mjs) compare both implementations and also bound the complete batch.

Browser checks in both modes drove three lateral lines in each direction on 12 lane sections and 35 entrances. All 282 runs per mode reached their targets. Each approach ends 1.85 m in front of the wall at the steps. Moving traffic was disabled for repeatability. The existing parked vehicles, plants and static walls were present.
