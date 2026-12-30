# Distant trees from the lake roads

Each 625 m tree tile now uses up to 64 conservative boxes, each covering a nominal 78.125 m square plus the actual extent of the trees and wind movement. The old 16 boxes covered squares twice as wide. The renderer can discard more offscreen trees while keeping one draw per tile, the original crown models and the same distance limits. There is a CPU and memory tradeoff from checking and retaining more boxes. The per-tree slot still fits in one byte.

## Ride comparison

The comparison held the animation loop, loaded the same source scene with either version of [distance.js](../distance.js), then called ride.hop at the listed coordinates and headings in radians. Each sample followed eight 50 ms updates and two renders. The eight pairs of canvas PNGs matched byte for byte. Full Chromium used 1060 × 642 and compact WebKit used 390 × 844. Draw calls stayed equal or fell by one on desktop and by up to two on mobile. The table counts submitted triangles for the whole scene. It measures neither frame time nor physical phone performance.

| Ride position X, Z, heading | Full before → after | Compact before → after |
| --- | ---: | ---: |
| 551, 854, 5.86431 | 4,418,358 → 4,396,642 | 294,797 → 285,881 |
| 277, 872, 0.04 | 3,332,489 → 3,316,505 | 328,132 → 320,092 |
| 413, 371, π | 3,751,388 → 3,743,756 | 355,447 → 341,095 |
| 241, 822, 0.15 | 8,614,500 → 8,602,632 | 1,382,730 → 1,367,322 |

The [subcell test](../tests/distance-subcells.test.mjs) checks that each of 64 positions can be selected independently. Both bit masks can legitimately be all ones. Invalidating a distance band must therefore use a separate state even when every cell faces the camera. The [drive test](../tests/canopy-drive.cjs) compares tree matrices and colours to a second copy that always refills the band.

## Low survey shadows

A distant tree can be outside the camera but still cast a shadow onto the road. Low surveys keep cells intersecting either the camera or the sun frustum. A change to just the light also refreshes the selection. High aerial views still include all cells.

Run CANOPY_ONLY=1 node tests/orbit-instances.cjs with and without WEBKIT=1 to compare the gallery camera with full distant tiles and with this selection. Near groups use the same selection on both draws. All four comparisons had zero differing RGBA bytes.

| Profile | Shadow map | Total triangles before → after | Calls before → after |
| --- | --- | ---: | ---: |
| Full | Refreshed | 9,496,923 → 9,327,171 | 2,236 → 2,213 |
| Full | Reused | 8,304,437 → 8,172,053 | 2,095 → 2,081 |
| Compact | Refreshed | 2,407,929 → 2,162,309 | 1,052 → 1,037 |
| Compact | Reused | 1,949,507 → 1,771,603 | 926 → 917 |

## Dense street geometry

The compact renderer now uses a 32 × 32 grid for opaque static batches above 90,000 indices. The terrain, trim, transparent surfaces and full renderer keep their previous partitions. Extra bounding boxes trade memory and visibility checks for less geometry submitted to the GPU. The two-byte bin IDs borrow the byte workspace, keeping them separate from 16-bit mesh indices during sorting.

Starting at [the avenue](../index.html#survey/-136/854/0/-7/64/2.18), compact WebKit at 390 × 844 took five 50 ms ticks with the animation loop stopped, then rendered four frames turning the camera by 0.4 radians each time. The comparison substituted only static-range.js from 98d9333.

| Turn in radians | Previous triangles | New triangles | Previous calls | New calls |
| --- | ---: | ---: | ---: | ---: |
| 0 | 1,144,108 | 1,103,189 | 660 | 662 |
| 0.4 | 855,176 | 784,455 | 470 | 474 |
| 0.8 | 840,533 | 782,401 | 452 | 449 |
| 1.2 | 817,775 | 803,695 | 373 | 372 |

The first three frame checksums matched. The last differed at one pixel (54, 372 from the top left). The [WebGL fixture](../tests/static-range.cjs) matched every pixel including shadows at six angles in both partition modes. Physical device frame times remain unmeasured.
