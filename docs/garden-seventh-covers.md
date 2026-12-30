# 绿怡花园七街 · Three covered side yards

From the [west junction with 644](https://teozeng.dev/clifford-ride/#survey/139.7/-68.3/90/-3/68/2.1), follow road 638 east. The [view over the street](https://teozeng.dev/clifford-ride/#survey/180.6/-55/0/-30/66/25) shows the north row of four broad villas. Look above the orange car for the [lowest cover](https://teozeng.dev/clifford-ride/#survey/199.65/-68/0/14/62/1.8).

## Evidence

Compare 00:14–00:17 of [Andy’s flight published 24 May 2022](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=14). The long tree belt on the left, the dark and pale quarters on the easternmost roof, and the [kerbside cars](estate-green-gaps.md) fix the orientation. In successive frames the western gap shows a green panel next to a paler one, the centre a light-coloured grid near the eaves, and the east a low cream sheet near the first band of windows.

Compare Wayback release 13192 [west](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227763/427184) and [east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227763/427185) with [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227763/427185). The roof row crosses the tile boundary. The green strip and pale centre stand out in 13192. The eastern roof patches vary between editions and the low cover is hard to separate from shadow overhead. The oblique flight gives the strongest evidence of the relative heights. The [gallery street sign](https://imgs.soufunimg.com/viewimage/house/2011_11/22/gz/1321927517774_000/1400x1050.jpg) identifies 十一街, so its house-specific details do not establish conditions here.

## Model and checks

The covers span the south halves of the gaps around local x 161.55, 180.60 and 199.65 m, from z −82.64 towards −76.29 m. Heights of about 6.5, 9.1 and 3.4 m above the respective villa bases are estimates from the storeys. Panel sizes, mullion spacing and colours approximate the film. Materials, supports, any enclosed rooms and private access remain unresolved. The model leaves the space below open and retains the original gates and road graph.

Both profiles reuse the metal batch for all three covers together, adding 168 vertices and 84 triangles. [Geometry checks](../tests/garden-seventh-covers.test.mjs) cover both profiles, span, height and ground clearance. The 213 m walk from 644 along 638 to its east end, back and south on 644 completed on desktop Chromium and touch WebKit with a largest floor change of 3.1 cm and no collision deflection or WebGL errors.

## Pale roof above the east end

[Look northeast from 七街](../index.html#survey/200/-62/28/-37/60/24) toward the fourth villa. The southwest corner above the gate has the pale repair visible in the [flight](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=14). The [roof comparison](garden-roofs.md) sets the locations of all five pale and faded quarters. Individual tiles, wear and spacing are estimated.

Compact mode keeps every overlapping course but groups adjacent tiles along the slope's horizontal edge. The nearly white quarter here drops from 1,035 to 214 triangles. The two faded patches farther south retain more colour changes. The five repairs together drop from 5,175 to 1,698 mesh triangles, with no change to the full profile. The module grows by 109 bytes gzipped. [Tests](../tests/garden-rows.test.mjs) measure the covered area to the hip on both profiles and reject collapsed triangles. Desktop Chromium and touch WebKit each completed the [277.50 m loop and 208 approaches](../tests/estate-sixth.cjs) with a maximum step of 3.04 cm and no WebGL errors.

The mesh reduction did not reduce the whole scene's submitted triangles in three paired touch WebKit captures at 390 × 844. The close view above went from 471,971 to 472,162, [street level](../index.html#survey/171/-66/0/29/58/1.7) from 626,831 to 627,932 and [the wider view](../index.html#survey/175/91/0/-51/72/135) from 830,603 to 830,852. Draw counts held at 247, 254 and 285 respectively. The measured saving is in generated roof geometry. These results do not establish a frame rate improvement.
