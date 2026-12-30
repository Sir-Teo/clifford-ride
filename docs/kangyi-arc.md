# 康怡居 · the two arcs at the fountain

[See both curves from above](../index.html#survey/-247/483.8/0/-89/69/51). From 青怡路 follow 617 into the loop. Face [the south bays](../index.html#survey/-247.4/498.6/183/-8/72/1.81) and walk between the cars to the curved paving. The same opening on [the north side](../index.html#survey/-247.4/468.9/0/-7/69/1.8) leads to the other walk. Road 618 brings you back to 青怡路.

## Evidence

The arcs straddle two tile seams. Use the blue basin as the reference point in each view. Its centre in the game is (−247.4, 483.8). The WGS84 grid at zoom 19 covers approximately 0.275 m per pixel here. I aligned each image to the basin independently because the offset between releases is large enough to put cars on the carriageway.

| Esri Wayback | Detail |
| --- | --- |
| 45134 · [northwest][a] and [northeast][b] | An open green band has two light arcs and radial dividers. A pale path runs just behind it. |
| 13192 · [northwest][c] and [southwest][d] | The shoulder widens at the turn. The western end of a second divided band is visible through the trees on the southern side. |
| 12718 · [northwest][e], [northeast][f], [southwest][g] and [southeast][h] | Cars stand across the pale shoulder, facing toward or away from the water. The dark strips continue behind them. |

The [nearby imagery dates](kangyi-unmatched.md) place the two later captures in April 2022 and April 2025. The [May 2017 avenue views and garden photos](estate-kangyi-gaps.md) establish the gate and tree cover. The closest surveyed camera on the east approach is still roughly 92 m away. The 24 May 2022 flight [at 02:50](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=170) and [03:00](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=180) looks across the villas toward these apartments. The prominent fountain in the foreground belongs to 康怡雅园 farther west. No matching close-up or public 公众号 account established individual parking positions here.

## Limits and verification

The [model](../kangyi-arc.js) interprets the green strips as grass paving separated by pale concrete. The southern walk is less clear than its northern counterpart. The game estimates the outer radius at 28.3 m, the walk width at 1.68 m and the number of divisions at 15 per side. It reuses the existing ten cars, moving them off the road and into the green strips. Street trees previously standing in the parking spaces now sit beyond the walk. The gap in the middle of each row is an unoccupied space. No additional street, road name, building or passage to the apartments is implied.

The [checks](../tests/kangyi-arc.test.mjs) cover the district and estate boundaries, the wheel clearances, kerb openings and the height of both walks. The two curves use 548 triangles on mobile and 968 on desktop before deducting the ten former pads. All materials and instances already existed. A 403 m walk in desktop Chromium and phone WebKit used 617, the full fountain circuit, both curved walks in both directions and 618. Neither profile showed a height change over 4.3 cm per simulation step.

[a]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227771/427178
[b]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227771/427179
[c]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227771/427178
[d]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227772/427178
[e]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227771/427178
[f]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227771/427179
[g]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227772/427178
[h]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227772/427179

## Reversing towards the fountain

The ten cars stand on a 23.78 m radius. The centre of 447 runs about 9 m in from the cars. The [departure check](../tools/estate-departures.cjs) now tries reversing straight, applying right lock, then straightening before the inner edge. The steering follows the changing tangent of the one-way road. The bay and the other nine cars stay fixed for each departure.

Run `SELECT='^(447|619)$' BAY_TURNS=1 BAY_RANGE=7 node tools/estate-departures.cjs` on the local source server, then repeat with `WEBKIT=1`. All ten cars stopped facing the permitted direction on 447 and let the driver out. Straight-line displacement ranged from 11.42 to 12.39 m on both profiles. The same run checks the [pool row](kangyi-pool.md#leaving-the-pool-row). From the [new entrance](kangyi-island.md), drive west along 21 to reach this circle.

## Inner apron

[Look down from the south side](../index.html#survey/-247.4/500/0/-26/72/10). Compare the [western half in the spring 2022 imagery][d] with the [eastern half](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227772/427179) and the [western][g] and [eastern][h] tiles of release 12718. On both dates a pale band surrounds the water inside the roadway. The darker border of the water is clearest in the later view. The two camera angles on 祈福大道 cannot resolve this surface.

I interpreted the light band as paving. The colour, seams and height are estimates. The inner edge extends just beneath the model's basin rim. The outer edge follows an 11.85 m radius, clear of the circulating lane. The walking surface sits 6.1 cm above the terrain. No crossing or public access designation is implied.

The [98.11 m walk](../tests/kangyi-arc.cjs) enters from the southern bay, circles the water and returns to the outer path. Chromium and phone WebKit both reported 468 steps, a maximum height change of 5.85 cm and no WebGL errors. Combining each pair of radial stripes into one continuous strip frees the 64 triangles used for the apron. The complete module still draws 548 triangles on compact and 968 on desktop in existing materials. The source grew 284 bytes compressed with gzip level 9. At the linked view the draw counts held at 1,499 compact and 1,637 desktop.
