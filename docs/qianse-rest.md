# 千色园 · The seat beneath the little roof

[Look over the wall](../index.html#survey/100.18/-78.25/98/-2/62/2.48) or [walk north through the garden](../index.html#survey/111.69/-72.4/341/-3/68/1.78). Enter on 绿怡东路 at z −38.51 and follow the path north. The white tiled wall opposite the shelter is continuous.

## Locating the post

Baidu's [3 May 2017 view past the white SUV](https://map.baidu.com/@12616642.45,2611439.59,19z#panoid=09004800011705030938008079B&panotype=street&heading=98&pitch=0) resolves a pale round post, a reddish seat around its base, a shallow roof and a pale fascia. The [angle past a palm](https://map.baidu.com/@12616642.44,2611448.02,19z#panoid=09004800011705030938021089B&panotype=street&heading=138&pitch=0) separates the post from the tree. [Two yellow panels](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030938021089B&from=PC) share a dark frame north of the seat. Their function and any lettering are unresolved.

The BD-09 Mercator camera points convert to (99.77, −78.25) and (99.76, −86.05) in local metres. Sight lines near 98.5° and 137.7° meet around (108.1, −77). The [model](../qianse-rest.js) registers these views to the mapped road and wall with an approximate 1.5 m eastward shift. Its post is at (109.72, −76.98), the board at (110.26, −82.79). The [reverse angle](https://map.baidu.com/@12616642.46,2611420.75,19z#panoid=09004800011705030937578359B&panotype=street&heading=40&pitch=0) places the globe cluster south of the seat. The oblique views suggest z near −66. The model moves the existing light from −80.98 to −66.8.

The [Esri Wayback tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227763/427184) and the [May 2022 Bilibili flight](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=16) at 00:16, 00:18 and 00:24 show the tree belt. Neither establishes whether these objects remain today. The roof's eight facets, post height, circular pad, path alignment and colours are estimates.

## Walk and cost

The [clearance checks](../tests/qianse-rest.test.mjs) cover the shared paving edge, seat collision, bearings and 515 triangles in the existing material batches. No photographs or extra textures are bundled. Desktop Chromium and phone WebKit followed the same 106 m return walk from the opening, circling the seat and continuing to the board. Neither run hit an obstacle or WebGL error. The largest foot-height change was just under 1 cm.

## Projecting roof edge

[Look up from the path](../index.html#survey/111.68/-73.4/331/0/56/1.63). Above the [seat and white vehicle](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030938008079B&from=PC), the [higher panel](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030938008079B&from=PC) separates a narrow pale band from the darker underside of the roof. The [second camera beside the palm](https://mapsv0.bdimg.com/?qt=pdata&pos=3_2&z=5&sid=09004800011705030938021089B&from=PC) shows the band continuing around the corner. The 9 cm projection, bevels and 6.9 cm band height are estimates.

The fascia and the roof now meet at shared edges. Removing the faces hidden between the old stacked sections brings the canopy from 96 to 62 triangles. The seat, board, collision and path remain unchanged. The source module grew by 383 gzip bytes and reuses the existing metal batch.

## Seat around the post

[Look down from the east path](../index.html#survey/111.5/-75.8/304/-22/44/1.46). The [May 2017 street view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030938008079B&from=PC) shows a dark red seat and a narrow pale support below. The white vehicle hides the foot. The bevel under the seat, collar and flared support are estimates. The 62.4 cm seat radius, height and collision outline stay unchanged.

A single mesh follows the post up through the red rim to the roof. Replacing six capped cylinders reduces this part from 272 to 216 triangles and from 432 to 216 vertices before packing. The standalone module grows by 173 bytes at gzip level 9. The [walk from Fifth Street](../tests/estate-woods.cjs) covered 195.39 m in each profile with a maximum step of 7.32 cm.
