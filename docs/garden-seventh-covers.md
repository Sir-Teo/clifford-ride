# 绿怡花园七街 · Three covered side yards

From the [west junction with 644](https://teozeng.dev/clifford-ride/#survey/139.7/-68.3/90/-3/68/2.1), follow road 638 east. The [view over the street](https://teozeng.dev/clifford-ride/#survey/180.6/-55/0/-30/66/25) shows the north row of four broad villas. Look above the orange car for the [lowest cover](https://teozeng.dev/clifford-ride/#survey/199.65/-68/0/14/62/1.8).

## Evidence

Compare 00:14–00:17 of [Andy’s flight published 24 May 2022](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=14). The long tree belt on the left, the dark and pale quarters on the easternmost roof, and the [kerbside cars](estate-green-gaps.md) fix the orientation. In successive frames the western gap shows a green panel next to a paler one, the centre a light-coloured grid near the eaves, and the east a low cream sheet near the first band of windows.

Compare Wayback release 13192 [west](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227763/427184) and [east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227763/427185) with [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227763/427185). The roof row crosses the tile boundary. The green strip and pale centre stand out in 13192. The eastern roof patches vary between editions and the low cover is hard to separate from shadow overhead. The oblique flight gives the strongest evidence of the relative heights. The [gallery street sign](https://imgs.soufunimg.com/viewimage/house/2011_11/22/gz/1321927517774_000/1400x1050.jpg) identifies 十一街, so its house-specific details do not establish conditions here.

## Model and checks

The covers span the south halves of the gaps around local x 161.55, 180.60 and 199.65 m, from z −82.64 towards −76.29 m. Heights of about 6.5, 9.1 and 3.4 m above the respective villa bases are estimates from the storeys. Panel sizes, mullion spacing and colours approximate the film. Materials, supports, any enclosed rooms and private access remain unresolved. The model leaves the space below open and retains the original gates and road graph.

Both profiles reuse the metal batch for all three covers together, adding 168 vertices and 84 triangles. [Geometry checks](../tests/garden-seventh-covers.test.mjs) cover both profiles, span, height and ground clearance. The 213 m walk from 644 along 638 to its east end, back and south on 644 completed on desktop Chromium and touch WebKit with a largest floor change of 3.1 cm and no collision deflection or WebGL errors.
