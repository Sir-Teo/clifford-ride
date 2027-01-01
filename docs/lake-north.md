# 祈福湖 north shore

At the [north entrance](../index.html#northbank), look to the right for a [timber park plan](../index.html#survey/413.55/377.8/235/-7/64/1.62). Turn right in the first clearing. Follow the paving between [three silver canopies](../index.html#northlanding) to the water. [Looking down](../index.html#survey/386/390/175/-30/60/11) shows how the three circular pads fit together. Continue west on the [path to the northwest pool](lake-north-trail.md).

## Seeing through the trees

The [Esri north shore](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227770/427188) and [adjoining shoreline](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227771/427188) show two pale openings. At the west opening a rounded feature meets a strip flaring southeast towards the water. The single circular pavilion previously modelled here was an interpretation of that outline. Tree cover still obscures the approach in [Wayback release 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227770/427188), [captured on 6 April 2022 at 0.5 m resolution](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2025_r12/MapServer/4/query?geometry=113.327039%2C22.961678&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json).

The decisive views are Baidu panoramas of 环湖北路 from 2 May 2017.

* A [gap in the canopy](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021607180999B&from=PC) reveals three separate stems, shallow reflective roofs, circular platforms and a blue-green channel. The [next camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021607196429B&from=PC) shows the tiled grid and flared collar. Its [adjacent strip](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021607196429B&from=PC) shows the third stem behind the first pair.
* [Looking back from the east](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121705021607237959B&from=PC) separates the rear canopy from the near eaves. Compare the [adjoining view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_2&z=5&sid=09004800121705021607237959B&from=PC).
* At the [junction](https://mapsv0.bdimg.com/?qt=pdata&pos=3_12&z=5&sid=09004800121705021549281199B&from=PC) the timber frame stands behind the roadside planting. The [lower panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_12&z=5&sid=09004800121705021549281199B&from=PC) shows green and blue areas and a pale side strip. Its text is unreadable. The game substitutes a simplified shoreline and island diagram with a red entrance mark. The road mirror, temporary cones and advertisement are omitted.

## Fit and limits

The BD09 camera positions project to about (377.6, 373.6), (386.3, 373.9) and (406.6, 373.8) metres. They establish order and relative spacing. The aerial fixes the group near (388, 403), the terrace end near (394, 415) and the eastern opening near (416, 391). Individual locations, six-metre roof diameters, finish, heights and the stonework are estimates. The channels appear to hold water in 2017. Their depth and current operation are unknown, so they appear as flush blue-green inlays broken at the crossing. The inferred rail and terrace widen slightly around the rear pad.

The dropped kerb beside road 620 joins the existing grade. A retaining wall carries the lower terrace about a metre above water. The same outline controls pavement height on foot and by bike. This route is a reconstruction and does not establish cycling access.

Run `node --test tests/lake-north.test.mjs tests/lake-recreation.test.mjs` for both graphics profiles, clearances, support under each pad, the park plan and distant roof visibility. The canopies and plan use existing materials, with no added textures or image downloads.

## Under the three roofs

[Stand at the turn](../index.html#survey/385.65/395.5/165/0/69/1.65) and look up from the tile joints. In the May 2017 [western view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021607180999B&from=PC) and [next position](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021607196429B&from=PC) dark lines widen directly below the roof rims. The [adjacent tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021607196429B&from=PC) separates the pale inner lip from a darker outer bank around the rear column. The game interprets the lines as 16 tapered seams per collar. Their spacing, finish and the colours of the flush channel remain estimates. The sign and landing stay in their previous positions.

The paving ends under each foot without any collapsed triangles at its centre. The 92 vertical bars end inside the upper and lower rails and follow each beam's straight slope. These changes and the collar seams save 464 source triangles together. The JS module grew by about 410 bytes gzipped. At the turn in full Chromium at 960 × 540 with shadows refreshed after 60 ticks, submitted triangles fell from 2,982,964 to 2,982,304 and calls rose from 474 to 476. The [through walk](../tests/estate-north-trail.cjs) covered 418.69 m in both Chromium and compact touch WebKit with a maximum 3.67 cm step and no WebGL errors.

### Reflections along the rim

Follow the bright upper edge and darker underside across the [western canopy](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021607180999B&from=PC) and compare the [nearer rim](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021607196429B&from=PC). The model rounds the reflection across the existing strip. Its curvature, copper colour and the amount of shade under the lip are estimates. At the foot of each column the dark edge now follows the circular ledge. The horizontal tile joints sit 4 mm above the face, matching the vertical ones.

Four connected sections replace the overlapping cylinders at each column. [The geometry checks](../tests/lake-north.test.mjs) cover the ledge, shared edges, collar shading and rim. The three supports use 384 triangles combined, down from 576. The module grew by 210 bytes with gzip -9. Looking from the turn at (385.65, 395.5) with a 54° vertical field of view, draw calls fell from 428 to 427 on desktop Chromium and from 121 to 120 on touch WebKit. Both completed the 418.69 m walk with no WebGL errors and a maximum step of 3.67 cm.

## Mirror and direction board at the north entrance

[Look south from the road](../index.html#survey/407.4/370/180/0/68/1.6). On the west side of the timber park plan, the [next panel in the 2 May 2017 panorama](https://mapsv0.bdimg.com/?qt=pdata&pos=3_13&z=5&sid=09004800121705021549281199B&from=PC) shows a red-rimmed convex mirror and a blue board. The [lower panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800121705021549281199B&from=PC) shows the left arrow and a scooter by temporary striped cones. The adjacent [park plan](https://mapsv0.bdimg.com/?qt=pdata&pos=3_12&z=5&sid=09004800121705021549281199B&from=PC) fixes their order. The lettering is indistinct, so the board uses short strokes. The cones and scooter are omitted. The offsets from the plan, sign height and mirror angle are estimates.

The mirror shares the sky reflection material with the 绿怡 street mirror. It shows the environment lighting without rendering traffic a second time. Its curved face uses 80 triangles. In the view from (411, 371) the two new objects increased submitted geometry including shadows by 816 triangles in both profiles. Chromium reported 2,070,868 and compact WebKit 450,241. These counts do not measure frame rate.

## Two notices inside the north walk

[Look toward the water from the footway](../index.html#survey/405.65/377.5/179/-8/54/1.57). The [mirror side of the 2 May 2017 Baidu panorama](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021607237959B&from=PC) shows the left edge of a green-framed notice across the pavement from the red mirror. The [adjoining image across the panorama seam](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021607237959B&from=PC) completes the notice and shows a shorter one with a red symbol to its right. The [road junction view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800121705021549281199B&from=PC) confirms the planting and footway behind the mirror.

The two signs face the path, clear of the entrance to the three canopies. The spacing, post heights and ring with a diagonal stroke are estimates. The original text and the object within the ring are indistinct. No rule is inferred from the mark. The two panels share the existing plain material, adding 98 triangles in total and no new draw calls in either test view.

## From the 福荫路 crossing to the lake

The [junction view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_11&z=5&sid=09004800121705021549281199B&from=PC) and [next panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_12&z=5&sid=09004800121705021549281199B&from=PC) show the trees and the approach across 环湖北路. The short turn from the west end of the existing 福荫路 zebra to the [north entrance](../index.html#explore/414/371/12) is an inferred connection for the game. The road across to the park is unmarked in these views. The walk joins the old lake route at its first point, keeping the overlook and the three canopies in place.

Compare the [left half of the direction board](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800121705021607237959B&from=PC) with its [right edge](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021607237959B&from=PC). The [game view](../index.html#survey/408.15/375.1/180/1/42/1.7) approximates the landscape, pale vertical shape, white rows and ochre line above the arrow. The printed shapes and colours are estimates. The diagram on the adjacent timber plan now uses a single front panel. Together these changes save eight triangles in both graphics profiles.

The [walk test](../tests/fuyin-lake-walk.cjs) crosses from the east pavement and reaches the rail before returning. The [map test](../tests/campus-map-start.test.mjs) follows the west pavement from the garage crossing to the same rail in both directions.

## Finding the shelters from the map

The [three silver roofs](../index.html#explore/384/402/12) and the [red gable](../index.html#explore/349/396/12) use the same centres and dimensions as the 3D shelters. The paving outlines follow the modelled terrace edges and connecting walk. The roof fills let the route show through. Tapping a silver roof selects the overlook walk clear of its column. The red roof leads to the gap between the two supports.

The 2017 views above show reflective panels over a narrow warm rim. The [view farther west](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021607147909B&from=PC) shows the red tiled shelter. Roof sizes, underside colour and the exact paving edges under trees are estimates. The light sectors on the map indicate reflections, not a count of panels. The images do not establish a continuous upper path through the trees, so the map keeps the existing trail alignment.

The silver panels meet the rim directly. Sharing the edge vertices and removing the covered cap saves 34 triangles per roof in both detail levels. The map reuses the existing cached canopy drawing and adds no image files.

## Crossing the clearing

From [between the columns](../index.html#survey/387.8/402.7/299/-11/62/1.73), compare the pale pads with the two adjacent May 2017 views linked above. The dark line at the inner edge of each blue-green band and the shade around the base are estimated from the photographs. Both use the existing paving colours at the vertices. The breaks through the bands remain level.

Between x = 381 and 389.8 the western terrace covers the full width of the approach. It now carries the walk by itself, saving 312 triangles including the buried sides. Sharing paving corners of the same finish removes 2,813 duplicate vertices. The route, planting and collision boundaries stay in place.
