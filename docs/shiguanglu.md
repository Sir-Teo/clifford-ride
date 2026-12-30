# Shiguanglu · 市广路站

[Guangzhou’s opening report](https://www.gzwxb.gov.cn/context/contextId/205829) lists Shiguanglu among Line 22’s four original underground stations. The [municipal planning bureau](https://ghzyj.gz.gov.cn/xwzx/gzdt/content/post_11151378.html) identifies the station on Line 22. The [mapped station](https://www.openstreetmap.org/node/9625872462) supplies the English spelling. The game retains its existing Places landing and discovery ID.

## What appears on the street

The map export includes [way 832854204](https://www.openstreetmap.org/way/832854204/history) as building 6. It is a station tagged `layer=-1`. Its 190.5 × 31.7 m footprint runs beneath the northern carriageway of 市广路. The original game drew it as a two-storey shop block, added walls across the road and darkened the ground above it. The surface pass now omits that volume. The station interior remains underground and is not playable.

The three exit nodes below belong to the exterior edges of their respective entrance buildings. [The game](../metro.js) places the doors at these nodes and orients each canopy using the opposite short edges. It suppresses the generic apartment or office geometry on these footprints and keeps the entrance colliders. Positions use the game's local east and south axes in metres. The decimal precision describes the transform only.

| Door | Entrance node | Shell way | Record | East | South |
| --- | --- | --- | ---: | ---: | ---: |
| A | [9143482243](https://www.openstreetmap.org/node/9143482243) | [989257486](https://www.openstreetmap.org/way/989257486) | 34 | 998.79 | −981.25 |
| B | [9143482244](https://www.openstreetmap.org/node/9143482244) | [989257487](https://www.openstreetmap.org/way/989257487) | 35 | 796.79 | −973.01 |
| C | [9671332205](https://www.openstreetmap.org/node/9671332205) | [1052362731](https://www.openstreetmap.org/way/1052362731) | 37 | 970.89 | −899.26 |

## Reading the entrances from the street

The [opening-day photographs of A](https://commons.wikimedia.org/wiki/File:Exit_A,_Shiguanglu_Station,_Guangzhou_Metro.jpg), [B](https://commons.wikimedia.org/wiki/File:Exit_B,_Shiguanglu_Station,_Guangzhou_Metro.jpg) and [C](https://commons.wikimedia.org/wiki/File:Exit_C,_Shiguanglu_Station,_Guangzhou_Metro.jpg) on 31 March 2022 show a sweeping blue roof inside freestanding magenta frames. Look for the open triangular braces, granite sill, transparent walls and the small dome suspended under the lip of the canopy. As you face the stairs, the red marker stands on the left at A and B and on the right at C. Its yellow blade points towards the entrance. The [view across 市广路](https://teozeng.dev/clifford-ride/#wonderland2) shows B beside the traffic centre.

The [27 August 2024 night photograph of A](https://commons.wikimedia.org/wiki/File:SHIGUANGLU_ZHAN_A_KOU.jpg) shows the bilingual name, narrow green message display and orange line badge lit independently of the blue soffit. The [9 November 2025 front view of C](https://commons.wikimedia.org/wiki/File:Exit_C,_Shiguanglu_Station,_Panyu_District,_Guangzhou-0.jpg) shows paired escalators either side of a stair, a narrow tactile lead and a yellow and blue advert on the far wall. The [side view](https://commons.wikimedia.org/wiki/File:Exit_C,_Shiguanglu_Station,_Panyu_District,_Guangzhou.jpg) shows the rail turning onto the landing. Dates follow the photographs’ EXIF records.

[Start beside the boarding bays](https://teozeng.dev/clifford-ride/#metrob) on the lane heading east. Exit B comes into view on the left. Both detail settings draw the same three portals, using smaller sign textures in compact mode.

The [street model](../metro-entrance.js) uses those proportions by eye. The static safety message and the illustrated 骑游祈福 poster are original game lettering. The frame spacing, [glass markings](street-detail.md), exact stair heights and lighting are estimates. The game shows the tops of the escalators, the short rail return at B and the outdoor ramp at C. The underground passages remain outside the model. These scenes give no information about current lift service or accessible routes. All three openings use the same exported footprints as before. No photograph ships in the game.

## Exit A from the north footway

[Stand opposite Exit A](../index.html#survey/1009/-977/292.57/5/59/1.62) or [look along the tiled walk](../index.html#survey/1000/-972/329/-5/73/1.62). Follow footway 566 to the branch at (1003.8, −963.1). Turn towards the blue roof along path 565 and climb the three exposed steps. Previously the walker stayed at pavement height through the treads.

Baidu's [May 2017 view](https://map.baidu.com/@12617617,2612419,19z#panoid=09004800121705021449516739B&panotype=street) and [November 2019 construction site](https://map.baidu.com/@12617617,2612419,19z#panoid=09004800121911041346562898V&panotype=street) with its [adjacent angle](https://map.baidu.com/@12617628,2612415,19z#panoid=09004800121911041346537268V&panotype=street) predate the opening. I used the [31 March 2022 photo](https://commons.wikimedia.org/wiki/File:Exit_A,_Shiguanglu_Station,_Guangzhou_Metro.jpg) for the red crossbands, parallel yellow strip, stone planters, bollard and notices. The [27 August 2024 night view](https://commons.wikimedia.org/wiki/File:SHIGUANGLU_ZHAN_A_KOU.jpg) confirms the split 22/02 badge, train symbol, fork emblem and lights under the header. The [approach](../metro-a-approach.js) uses node 9143482243 and the mapped footpaths for orientation. Paving limits, spacing, hedge lengths and step heights are estimates. Notice text is illustrative. The model ends at the head of the underground stair.

A walk from path 566 to the landing, back along the tactile strip and to the starting point kept the same walker in full Chromium and compact touch WebKit. The largest simulated height change per tick was 10.1 cm. Neither test reported WebGL errors. At the first linked camera, the integrated compact scene added 2,747 triangles and 10 draw calls compared with the old entrance. Full added 2,878 triangles and 11 calls. Reusing the other exits’ sign artwork and materials limited the net increase in the two entrance modules to about 0.76 kB gzip.

### Lamps along the hotel side

Look just left of the red marker in [the opening photograph](https://commons.wikimedia.org/wiki/File:Exit_A,_Shiguanglu_Station,_Guangzhou_Metro.jpg). A pale bent arm supports a shallow dark cap and a light underside. Other posts recede along the red paving bands. [The August 2024 night photograph](https://commons.wikimedia.org/wiki/File:SHIGUANGLU_ZHAN_A_KOU.jpg) shows the diffuser lit from below the dark cap. The [three lamps](../index.html#survey/1000/-972/329/-5/73/1.62) use the existing lighting material. The 3.6 m height, spacing and exact number within the station frontage are estimates.

Joining flat panels reduced the approach paving from 250 to 167 quads. With the lamps included, this view gained 174 triangles with unchanged draw count on desktop and 210 triangles with one extra draw on compact. The [geometry checks](../tests/metro-a-approach.test.mjs) cover both walking lines and the full yellow strip. After dusk, desktop Chromium and touch WebKit each completed a 113.89 m walk past the posts, up to the landing and back along the strip. The largest change in height was 10.4 cm per tick.

## Exit B from the pavement

The [opening-day photograph by Chinen Sieru](https://commons.wikimedia.org/wiki/File:Exit_B,_Shiguanglu_Station,_Guangzhou_Metro.jpg) looks up from the side of the steps nearest the red marker. The roof lifts towards the pavement. The dark blue underside has panel seams, a narrow folded edge and a hanging camera. The glazed walls allow a view past the stair machinery. The [Exit B display](../metro-b-display.js) follows the arrangement of the fork emblem, white train pictogram, split 22 and 02 badge and the green arrow on the header. The safety text is illustrative. All graphics use the existing sign sheets.

The [sloped granite strip](../metro-b-approach.js) now has exposed ribs. Small grey pavers continue to the yellow guide at the steps. The canopy, steel and stone surfaces pick up some light from the ceiling at night. Marker height, panel spacing, rear glazing, lighting and the details hidden by the opening-day crowd are estimates. The interior remains outside the rideable area.

## Exit C from the footway

[Look towards the steps](https://teozeng.dev/clifford-ride/#survey/982.967/-899.654/270.57/1/52/1.56). From the yellow strip parallel to 市广路, follow the branch towards the entrance. Take the ramp on the right, cross the landing and come down the three steps.

The [31 March 2022 opening view](https://commons.wikimedia.org/wiki/File:Exit_C,_Shiguanglu_Station,_Guangzhou_Metro.jpg) and the [4 April 2022 side view](https://commons.wikimedia.org/wiki/File:Exit_C,_Shiguanglu_Station,_Guangzhou_Metro_20220404.jpg) place the red marker beside the ramp, with a pale street lamp farther along the red and grey paving. The [9 November 2025 front view](https://commons.wikimedia.org/wiki/File:Exit_C,_Shiguanglu_Station,_Panyu_District,_Guangzhou-0.jpg) shows the green 市广路 267 plate on the right post and a black lamp by the hedge on the left. The [second angle that day](https://commons.wikimedia.org/wiki/File:Exit_C,_Shiguanglu_Station,_Panyu_District,_Guangzhou.jpg) shows the rail returns, dark green screen and striped base.

The [approach](../metro-c-approach.js) uses the local axes of entrance way 1052362731. The paving meets footway 561 in the game's road array. The ramp dimensions, grade, tactile junction and screen length are estimated from the photographs and the existing terrain. The screen depicts a temporary condition visible in those views. Its current extent is unknown.

## Bus 312

The existing red bus depicts the earlier 祈福新邨 terminus. [Guangzhou’s notice, item 11](https://jtj.gz.gov.cn/zwgg/ywgg/ggjt/gjxldzgg/content/post_11058335.html) moved the terminus to 金山谷花园总站 from 24 October 2026 and added 地铁市广路站 in both directions. The mapped [north](https://www.openstreetmap.org/node/4547499986) and [south](https://www.openstreetmap.org/node/4547499985) bus platforms are separate from the metro entrances. The existing bus artwork is retained as a period detail. Its simulated traffic movements do not model a live route.

## Replay the checks

The four original polygon rings and the station name must all match before the overlay activates. A future export with a changed record falls back to generic geometry for review. The original data, indices and building seeds stay intact.

```sh
node --test tests/metro*.test.mjs
python3 -B tools/check_metro.py west.osm east.osm
```

The first command checks the pinned source IDs, alignment, fallback, road clearance, obstructions, marker orientation, signage and the geometry budget without XML files. The second checks the station layer, entrance membership, street level, label and local coordinate transform against [local OSM XML](building-evidence.md). It makes no network requests. An updated source may require a fresh comparison.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
