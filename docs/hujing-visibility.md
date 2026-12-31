# 湖景居 · Views along the terraces

The two flats share an uninterrupted rear wall and foundation. Joining the halves preserves the tile scale and removes four triangles per stair, 1,464 across the district. The renderer can skip a whole group of scenery when its bounds are behind an opaque wall. The existing visibility checks exclude clipped or transparent tile surfaces. Openings between walls still show the street beyond.

## Reproducing the comparison

Run [the browser test](../tests/hujing-visibility.cjs) with the full Chromium profile. It draws each camera twice in a frozen scene. An empty clipping list excludes the tile from wall selection without cutting away any geometry. The second draw restores the material. The test compares all four colour channels and reads the renderer counters after each draw.

| Camera x, z (m) | Triangles before | Triangles after | Draw calls before | Draw calls after |
|---|---:|---:|---:|---:|
| 84.46, 813.627 | 7,504,586 | 1,577,600 | 1,004 | 651 |
| 84.46, 810.1 | 7,473,877 | 1,363,169 | 1,002 | 586 |
| 84.6, 817.7 | 463,018 | 310,605 | 213 | 192 |
| 101.8, 846 | 7,738,739 | 2,666,162 | 1,026 | 765 |
| 84.6, 844.3 | 7,754,714 | 1,537,190 | 1,030 | 610 |
| 84.46, 813.62 | 2,751,464 | 1,838,998 | 462 | 386 |
| 85.5, 810 | 7,407,184 | 1,406,937 | 1,061 | 623 |
| 84.5, 820 | 460,262 | 302,768 | 213 | 189 |

All eight images matched pixel for pixel. Summed across these views, tile screening reduced submitted triangles by 73.5% and draw calls by 33.4%. Both passes use the joined rear walls. These figures measure rendering work at the sampled cameras only. Frame time and performance elsewhere will vary.
