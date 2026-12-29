# 海晴居 · Watermark entrance

[Approach along 454](../index.html#survey/-712.5/101/167/-4/80/1.8) · [Return along 456](../index.html#survey/-703/116/327/-5/70/1.8) · [Full approach](../index.html#fanentry)

A short white booth now breaks the hedge between the two one-way lanes north of the fountain. Both pairs of gates are open. The raised booms mark the two approaches. The crest of each black ribbon follows the curve of the gold rail above it.

## Locating the gate

Four Baidu views from 3 May 2017 establish the layout.

- From [the east lane](https://map.baidu.com/@12615770.64,2611237.15,19z#panoid=09004800011705031002297829B&panotype=street&heading=270&pitch=0) the flared tiled eaves project above a split window. A square light caps a pink stone gatepost. [The reverse angle](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030959182399B&from=PC) shows the openwork with its sunburst at the free edge.
- About nine metres farther into the estate, the [west return](https://map.baidu.com/@12615759.56,2611227.43,19z#panoid=09004800011705030959207359B&panotype=street&heading=18&pitch=3) and [east return](https://map.baidu.com/@12615770.65,2611227.34,19z#panoid=09004800011705031002273089B&panotype=street&heading=334&pitch=3) show the booms, open gate leaves, a glass door facing the fountain and palms beyond the booth.
- The [Fang entry photo](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/13dd6eab-b187-4852-9055-784b21e3dd3e/1400x1050.jpg?t=1) shows a clipped planting strip and blank front wall. Its file path gives 25 November 2019. Capture date is unknown.
- A small pale square lies on the island in [Wayback 29260](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227766/427172), [captured 4 March 2019](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2020_r16/MapServer/4/query?geometry=113.316145%2C22.964185&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json). [Edition 239](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227766/427172) and [World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227766/427172) show similar geometry. Their local capture dates remain unverified. [Andy's flight](https://www.bilibili.com/video/BV1wt4y1s7S8/?t=185) shows the southern rows near the villa roofs in adjacent previews at 03:00–03:10. They do not resolve this entrance.

Using the [fountain and drive alignment](haiqing-evidence.md) puts the booth near (−707.77, 109.6). Its 2.14 × 2.72 m body, 3.32 m roof height above its base, gate lengths, bars and planting are estimates. The booth is a roadside fixture with no interior. Changes in gate operation since these photos are unknown.

## Checks

The [checkpoint test](../tests/haiqing-checkpoint.test.mjs) checks both boundaries, four open leaves, their collision lines, clearance from both centre lines and room for palms. A continuous 168.24 m walk looped through both drives in each direction on desktop Chromium and touch WebKit. Maximum step was 9 cm at the existing kerb near z 129.87. Both retained the same walker with negligible drift and zero WebGL errors.

At the first linked view, compact Chromium at 1032 × 632 rose from 631 calls and 2,522,368 triangles to 633 and 2,526,760 including shadows. The [module](../haiqing-checkpoint.js) adds about 1.8 KiB gzipped and draws a single shared grille texture at runtime.

## Barrier approaches

The west camera from 3 May 2017 [looking north past the winch](https://map.baidu.com/#panoid=09004800011705030959182399B&panotype=street&heading=351&pitch=-12) shows three white-banded dark cones. The eastern [reverse view](https://map.baidu.com/#panoid=09004800011705031002273089B&panotype=street&heading=328&pitch=-14) shows curved dark tracks across the gate opening. They also appear under the scooter in the [west lane](https://map.baidu.com/#panoid=09004800011705030959207359B&panotype=street&heading=348&pitch=-11). Both approaches show red leaves above the bright clipped border of the divider.

The markers sit beside the raised west boom. Their spacing is compressed into the estate zone. The tracks follow the inferred swing radius of each leaf. The exact dimensions, counts of plants and persistence of these movable cones after 2017 are uncertain. I left out the faded pavement colours because the surface varies across the two approaches.

The new fixtures and hedge use the existing materials, with an upper bound of 300 extra triangles per profile. The centre lines of 454 and 456 clear the cone and gate collision segments by over two metres. In desktop Chromium and touch WebKit the sedan crossed 38.26 m of the entrance, 37.08 m of the exit and 45.03 m of the straight approach on 458 with moving traffic paused. On the bend of 457 parked cars still require steering. Sampling every 75 cm with lateral alternatives found no impassable section on 454–458.
