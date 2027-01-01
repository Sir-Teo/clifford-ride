# The small red roof on the east bank of 祈福湖

[Look back from the terrace](../index.html#survey/559/700.7/286/0/62/1.7) or [look out from under the eaves](../index.html#survey/550.2/697.8/221/-7/70/5.21). The path continues [up to the northern crossing](crossing-grade.md). The open pavilion sits on the high bank above the lower railing.

## Finding the roof

All five Esri World Imagery Wayback releases show a red roof with a pale rim, just inside the tree line on the eastern bend. A pale surface extends southeast from it. The old [south bank shelters](lake-access.md) and [north bank pavilion](lake-north.md) stand in other clearings.

| Wayback tile at zoom 19 | Capture date at this site | Ground resolution |
| --- | --- | --- |
| [239](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227775/427190) | [1 April 2017](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2018_r16/MapServer/4/query?geometry=113.328368%2C22.958899&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json) | 0.46 m |
| [29260](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227775/427190) | [4 March 2019](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2020_r16/MapServer/4/query?geometry=113.328368%2C22.958899&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json) | 0.31 m |
| [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227775/427190) | Unconfirmed | — |
| [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227775/427190) | [6 April 2022](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2025_r12/MapServer/4/query?geometry=113.328368%2C22.958899&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json) | 0.50 m |
| [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227775/427190) | [2 April 2025](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2026_r12/MapServer/4/query?geometry=113.328368%2C22.958899&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json) | 0.50 m |

In the latest tile the roof is close to pixel (102, 51), measured from the top left. That projects to (550.2, 697.8) in game metres. Roof centres move several metres between images. Tree cover, relief, parallax and registration limit the precision. The 2019 and 2025 views suggest a polygonal roof, roughly seven metres across. I used eight bays and a shallow sweep to the eaves. The photographs do not resolve the number of sides, columns, lights, paving, wall, exact approach or public access. Those details are estimates.

## Fitting the terrace

The [model](../lake-lookout.js) follows the fall along path 713. The pavement and the wheel height share the same cross sections. The outer coping meets the path and the handrail returns at station 358.6 m, leaving the entry bay clear. The coarse terrain falls almost six metres below the terrace on its lake side. The masonry fills that difference. Downlights use the existing lakeside materials and affect only the new vertices.

Run `node --test tests/lake-lookout.test.mjs` for the floor, ground, roof supports and lights. With the game served locally, `node tests/lake-pier.cjs` pedals through the opening both ways in compact rain at night and full daylight.

## From the map to the rail

Search for **东岸观景亭** or **East bank pavilion**, or [tap the roof](../index.html#explore/550.2/697.8/12). Before this link, the roof centre selected a point 6.43 m away on path 713. The walking map and rotating minimap now share a line from 713 through the open rail, between the columns and out to the southeast end of the terrace. The HUD uses the terrace floor boundary to switch back to the east shore walk.

The 2019, 2022 and 2025 tiles above show the pale widening next to the roof. The 1.24 m route width, turn between the columns and stopping point short of the rail follow the reconstructed clearances. These are game directions. The name describes the landmark and is not verified signage.

The roof uses the same map drawing as the tiled bus shelters. The new path, roof and terrace add 196 gzip bytes to the map data. In 3D, nine shared rows cut the paving from 160 to 54 vertices with the same 80 triangles and light sampling positions. Both paving borders face up and the ceiling faces down.

The [round trip](../tests/estate-east-pavilion.cjs) starts at the bend north of the entrance. Chromium and mobile WebKit covered 38.86 m with a maximum height change of 9.4 mm per step. The [landing checks](../tests/lake-links.cjs) verify the label inside the pavilion and back on the path.

## Eaves and columns

[Look down the terrace](../index.html#survey/556/700.8/296/-13/62/4.5) and follow the pale band below the tiles around the corners. The 2017, 2019, 2022 and 2025 tiles above show pale surfaces around the roof. They cannot separate the edge of the roof from the paving in every view. The 62 mm painted strip, flared capitals and bevels on the column bases are interpretations.

The eight sides now meet at mitred corners. Each column runs from below the sloping paving to the underside of the roof, with no internal caps at the seven joins. Together these changes remove 416 triangles and 1,312 vertices in either quality setting. They add 379 bytes to the gzipped source module, with no new materials or textures. The [geometry checks](../tests/lake-lookout.test.mjs) compare joint positions and face directions in both settings.

## Caps along the roof corners

[Look across the roof from the path](../index.html#survey/556/700.8/296/-17/62/6.64). The 2019, 2022 and 2025 aerials above show a warm red roof with a lighter edge and a compact polygonal outline. They do not resolve individual tile joints. The eight raised caps, their 16 cm overall width and the narrow flat crest are estimates.

The previous five separate beams on each corner left horizontal joints and exposed their undersides above the sloping tiles. Each cap now folds over both slopes, with a continuous crest from the finial to the eave. The two edges extend below the tile laps. Only the outer end needs a closing face. The [geometry check](../tests/lake-lookout.test.mjs) counts matching vertices at every join in both profiles.

All eight caps use 256 triangles and 512 vertices, down from 480 triangles and 960 vertices. The minified, gzipped module grew by 150 bytes. The linked view drew 224 fewer triangles in both browsers with calls unchanged at 839 in desktop Chromium and 362 in mobile WebKit. Both walked 38.86 m from path 713 and back with a maximum step of 9.4 mm and no WebGL errors.

## Looking up from the centre

[Look toward the eastern bay](../index.html#survey/550.2/697.8/53/28/58/5.21). The 2017 and 2019 aerial views above locate the red roof and the narrow return along the water. They do not show the fittings below the roof. The eight shallow lamps, brass-coloured rims and pale lenses are inferred. Each bezel meets its lens along a shared edge. The final post at the path opening now has the same cap as the rest of the railing.

The lamps use 544 triangles in place of 768. The three stone inlay bands share their radial edges, reducing their vertex count from 384 to 192 without changing the number of segments. The [terrace walk](../tests/lake-lookout-walk.cjs) follows the mapped path into the pavilion and around the corner, returning along the same line. Desktop Chrome and mobile WebKit covered 34.94 m with a maximum step of 9.44 mm.
