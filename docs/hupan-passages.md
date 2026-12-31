# Two crossings through 湖畔豪庭

Walk east under the [north arch on 715](../index.html#survey/125/442.6/89/1/68/1.8) or [south arch on 719](../index.html#survey/128/697.7/89/2/72/1.8). Each crosses 豪景西路 and continues via [716](../index.html#survey/168/442.8/90/0/65/1.8) or [720](lakeview-passage.md) to 环湖西路. The two openings are on the villa side of the [western entrances](lakeview-crosswalks.md).

## Locating the openings

The 3 May 2017 Baidu views facing east show pale tiled paving, high white walls and an arch at the far end of each garden. In [715](https://map.baidu.com/@12616658.03,2610875.49,19z#panoid=09004800011705030935443049B&panotype=street&heading=105&pitch=-5) the cyclist and foliage obscure part of the opening. Compare the [approach to 719](https://map.baidu.com/@12616658.96,2610602.75,19z#panoid=09004800011705030934597509B&panotype=street&heading=131) with the [next camera south](https://map.baidu.com/@12616658.96,2610596.41,19z#panoid=09004800011705030934583999B&panotype=street&heading=68). The latter shows a shallow curve, projecting centre stone, horizontal moulding and daylight through the passage. On 2 May the [716 approach](https://map.baidu.com/@12616789.36,2610879.79,19z#panoid=09004800121705021606440209B&panotype=street&heading=270) and [adjacent angle](https://map.baidu.com/@12616789.36,2610872.2,19z#panoid=09004800121705021606427699B&panotype=street&heading=270) show square pale paving continuing past the pergola. The same finish appears at [720](https://map.baidu.com/@12616789.42,2610595.30,19z#panoid=09004800121705021605583559B&panotype=street&heading=281).

We aligned the openings to mapped footway axes and the western houses' garden elevations, keeping the Baidu links in their native coordinates. Compare Esri's [north](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227771/427184) and [south](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227775/427184) tiles in editions 45134, 13192 and 12718, roughly 2021–25. Tree crowns obscure parts of the gaps. The [May 2022 Bilibili flight](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=92.4) shows the low returns between white houses. In [the 03:11–03:18 pass](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=191), the side of the house beside 716 has isolated windows. Compact mode uses the full model's two window axes on each exposed return across the ten garden passages.

The covered lengths of 3.64 m, clear widths of 3.24 m, arch profiles, tile size and exact window dimensions are estimates. No evidence establishes the current access rules. The other six passages retain their darker finish based on the [undated cross-path photograph](https://image4.kfangcdn.com/prod/garden/ecfbc61824274799ae6608a79c21a15c.jpg-f800x600w).

## Checks

`node --test tests/hupan-*.test.mjs tests/compact-{hupan,blocks,frontages}.test.mjs tests/lakeview-*.test.mjs` covers arch clearance, floor heights, window stacks, thresholds and geometry costs. Return walks through both pairs in Chromium and 390 × 844 touch WebKit covered 472.71 m each. Maximum height change was 11.72 cm. The paths now use 17,800 triangles, up 240. Compact returns add 240 more triangles, bringing the entire compact frontage test to 348,456 vertices. Both changes reuse existing materials and add about 1.37 kB compressed.

## Taller corners on the west approaches

On 3 May 2017 the [southern approach to 719](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030934583999B&from=PC) shows a substantial square tiled pier and the white screen beyond. Compare the [other face from the north](https://mapsv0.bdimg.com/?qt=pdata&pos=3_2&z=5&sid=09004800011705030934597509B&from=PC) and [upper edge](https://mapsv0.bdimg.com/?qt=pdata&pos=1_1&z=4&sid=09004800011705030934597509B&from=PC). Two projecting bands finish the pier above the wall. At [715](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030935443049B&from=PC) dense foliage partly covers a similar corner. The game repeats the southern profile on both sides of both paths. The 66 cm shaft, 80 cm cap, height and gradual change in wall height over the first 12 m are estimates.

The four [piers](../hupan-paths.js) remain within the planted strips. Their contact follows the three exposed sides. The caps leave at least 70 cm to the edge of the tiled paving. Reusing the wall materials added 96 triangles for a path estimate of 17,896.

Run `node tests/hupan-arches.cjs` against the local source server. The two return walks start separately, once per arch. Together they cover 173.47 m between the west approach and 豪景西路. The [geometry checks](../tests/hupan-paths.test.mjs) also cover the cap widths, bearing heights and return walls.

## Inside the western bollards

[Stand between the two gates on 719](../index.html#survey/122.8/697.8/65/11/69/1.55) and look toward the arch. In the 3 May 2017 [left panel](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030934583999B&from=PC), a narrow planted edge follows the white wall below the ochre staining. The [next panel](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030934583999B&from=PC) shows the return toward the opening. The [view from the opposite side](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030934597509B&from=PC) confirms the pale raised base on the south wall. We estimate a height of 1.24 m and carry both beds from the entrance piers to the arch. In the game their collision edges follow the bases. The planting and continuation into the shade are inferred. Nothing in these frames establishes the same wall treatment on 715.

Look down in the lower panels of [719](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030934583999B&from=PC) and [715](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030935443049B&from=PC). Beyond the steel posts a dark rectangular seam surrounds the same pale tiles. Each inset sits on the first paving section in the model. Position and size are estimates. Its purpose is unknown.

The new beds replace short hedge segments, stone bases and recesses on the two walls of 719. The ten paths now use 17,772 triangles, down 124 including both cover outlines. The unbundled module grew by 579 bytes under gzip. All 79 passage, neighbourhood, frontage and lake approach tests passed.

Desktop Chromium and compact WebKit each completed the two arch returns (173.47 m in total, largest step 11.54 cm) without WebGL errors. The 960 × 540 desktop view at (121, 697.85) looking east through the posts went from 3,914,629 to 3,914,277 triangles with 830 draws. The first frame at (122.8, 697.8) varied from 1,345 to 1,327 draws and gained 106,898 triangles. Other scene edits landed between the runs, so only the geometry count above isolates these path changes.

## A fitting on the north pier of 719

[Look up to the left](../index.html#survey/123/697.86/56/12/63/1.65) on entering from 湖景路. In the [southern camera’s high-resolution view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030934583999B&from=PC) a dark bar joins two narrow mounts on the tiled face, with streaks below them. The [reverse view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_2&z=5&sid=09004800011705030934597509B&from=PC) shows the other pier and no matching bar on the exposed face. The game limits this detail to the photographed side. The bar's height, width and age are uncertain, as is its original purpose.

The five flat marks add ten triangles using the existing plain material. The fieldstone texture now reuses horizontal and vertical distances across pixels. The generated image matched the previous 65,536 bytes exactly. Local Node median generation time across 35 warmed runs fell from 1.83 to 1.25 ms, at the cost of a temporary 41,120-byte buffer pair. The whole module grew by 331 gzipped bytes.

All 47 湖畔豪庭 tests passed. Desktop Chromium and touch WebKit both completed the [two arch walks](../tests/hupan-arches.cjs), 178.67 m combined, with a maximum step of 11.54 cm and no WebGL errors.

## Crossing 豪景西路

At the [north pair of garden paths](../index.html#survey/164.35/441.5/270/-24/78/1.68), the old paving ended 18 cm short of the lane. A walker briefly dropped to ground height between them. All ten paths now carry their paving over the kerb and meet the road on the same triangles used for movement. The [street and garden photographs](hupan.md) guide the finishes. The 3.2 m approach and 7 mm clearance over the kerb are modelling estimates. Opposite entrances retain their individual alignments.

The [lake walk](../tests/estate-lake.cjs) crossed the two offset pairs in Chromium and touch WebKit. The largest change in height there fell from 11.24 cm to 2.61 cm. Spacing the paving sections a little farther apart removed 120 triangles across the ten passages. The module grew by 86 gzip bytes. The view towards the northern arch kept the same 658 desktop and 283 mobile draw calls.
