# 青怡路 · parking at the 康怡居 fountain

[Enter from 青怡路 on 617](../index.html#survey/-299/489/90/-4/66/1.82), [see the approach from above](../index.html#survey/-275/486/0/-88/67/53) or [return on 618](../index.html#survey/-263/478.8/270/-6/65/1.73). The two concrete shoulders sit outside the lanes, west of the [curved bays](kangyi-arc.md). Open bays near x −286 on the south and −282.45 on the north allow a short walk to the edge of the trees.

## What changed over time

- Compare [Esri 45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227772/427178) with [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227772/427178). Vehicles line the edges parallel to the planting strip. In 12718, the [south shoulder](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227772/427178) and [north shoulder across the tile seam](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227771/427178) have cars parked perpendicular to travel. Both shoulders are pale and nearly continuous up to the green arcs. The [model](../kangyi-approach.js) follows the later arrangement.
- These numbers identify archive releases. [Nearby metadata](kangyi-unmatched.md) dates the 13192 and 12718 imagery to 6 April 2022 and 2 April 2025 respectively. Individual exposure dates at the seam are uncertain. Alignment uses the blue fountain centre at (−247.4, 483.8), the northern speed strip and the avenue junction, on a WGS84 grid of about 0.275 m per pixel. The fit allows several metres of image offset between releases.
- The [24 May 2022 Bilibili flight](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=170) places the 康怡居 apartments across 福怡路 in the 02:50–03:05 preview sequence. The large foreground fountain belongs to 康怡雅园. Neither those frames nor the [2017 avenue angles](estate-kangyi-gaps.md) resolve individual spaces here.

The 5.9 m depth, 2.9 m slab spacing, seven parked cars, paint colours and exact parking positions are estimates. The concrete follows the terrain, meeting each lane at the outside kerb. Eleven existing trees and thirteen shrubs move to the outer lawns. The median keeps low planting. No turn, speed strip or public through route changes.

## Checks and cost

The [tests](../tests/kangyi-approach.test.mjs) check both kerb openings, clearance from planted edges, vehicle corners and 28 tyre contact points. A separate check with the packed car models found a peak tread gap of 2.71 mm. A 102-leg continuous walk from 青怡路 into four open bays and around the fountain, returning along the same route, passed in desktop Chromium and 390 × 844 compact WebKit. Maximum step was 1.08 cm. Chromium rode both one-way approaches in their posted directions with moving traffic disabled. No stops or WebGL errors.

The new module is 1,414 bytes gzipped. The shoulders use 166 triangles in the existing kerb material. Seven instances reuse two car models with fixed paint after all existing parked cars. Including a forced shadow update at the 617 view, compact Chromium rose from 895 to 902 calls and 1,869,779 to 1,902,936 triangles. Full rose from 1,255 to 1,258 calls and 7,886,079 to 7,913,452 triangles.
