# 祈福湖 · plaza behind the landing

[Ride towards the landing](../index.html#lakeplaza) from the west side of the reflecting pool. Follow either edge of the pool, then turn towards the centre opening beneath the red roof.

## What the aerial shows

[Esri World Imagery at level 19](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427190) shows a pale clearing extending southeast from the square roof to 环湖南路. The jetty, the square and a narrow blue-green feature share an axis. Its long edges run parallel to the jetty and its inland end appears to taper at this resolution. An open fan of paving faces the road. Lateral branches meet two smaller red roofs behind the trees.

The [plaza model](../lake-plaza.js) measures distances from (562, 795) in the game grid. The southeast axis follows the [pier](../lake-pier.js) back towards the road. The dark inset extends from 10.95 to 28.43 m along this line, with an estimated width of 3.72 m before edging. Aerial colour alone cannot establish its depth, purpose or current condition.

The pale paving follows the terrain and rises to meet the entire 12.35 m landing edge. An unbroken stone lip surrounds the level water. Collision segments follow the outer edge of that lip. The tree line opens around the two paths and the two doorways. The paving colours, stone courses, side paths under the crowns and planting are estimates. No source tiles are included.

## The shoulders seen from the road

At the [Baidu camera on 2 May 2017](https://mapsv0.bdimg.com/?qt=sdata&sid=09004800121705021601007149B), the [lower panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021601007149B&from=PC) resolves a rounded end between two short right-angled shoulders. The [upper panel](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021601007149B&from=PC) shows a pale slab above recessed turquoise panels at the far end. The [adjacent camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021600582389B&from=PC) places the low end walls and projecting cap against the blue lining. A small dark fitting breaks the water near the centre. No jet is clearly visible.

[Wayback 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227776/427190) and [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227776/427190) confirm a pale crosspiece at the arch end. These are edition numbers. I aligned the images at the pavilion and used the street views to resolve the outline. The 1.33 m radius, fitting, wall height and panel widths are estimates. The game omits the canopy and table shown beside the road because their permanence is unclear.

The water now has a rectangular section and a separate half-disc. Only the upper coping follows individual stone courses. The complete plaza drops from 2,876 to 2,582 source triangles, including the new wall and fittings. The module grew by 469 bytes under gzip. With concurrent shore edits the overhead comparison went from 1,274,431 to 1,272,227 submitted triangles and 213 to 214 calls. The first street view varied on load.

## Checks

Run `node --test tests/lake-plaza.test.mjs tests/lake-recreation.test.mjs tests/lake-view.test.mjs`. The checks cover both routes around the pool, landing height, clearance from the two neighbouring buildings and lake outline, and the join with the ring road pavement. The [continuous walking test](../tests/lake-plaza-walk.cjs) enters the centre arch between laps of the two sides. Desktop Chromium and compact touch WebKit completed 65.8 m with a maximum step of 2.60 cm and no WebGL errors. The eye-level comparison is from (587.45, 820.45), looking northwest at 315° with a 50° vertical field of view and a 5° downward tilt.

## Passing the corner column

The [overhead view](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427190) shows a clear strip across the head of the pool, parallel to the face of the square roof. In the game the old route of path 713 grazed the outer corner plinth on the southwest-bound approach. The adjusted route uses the same plaza and passes between the plinths and the reflecting pool. [Look along the corrected line](https://teozeng.dev/clifford-ride/#survey/571.45/796/225/-6/69/1.85).

The [two fitted points](../lake-climb.js) specify a riding line within the paving. The column bases, arches and pool have kept their original dimensions. Two nearby trees moved clear of the new line. The [pedestal test](../tests/lake-landing.test.mjs) checks lateral positions across the path against all twelve solid bases. The moving bicycle check also rides the complete walk in each direction.

## Looking through the arches from 环湖南路

[Stand behind the rounded end](../index.html#survey/590.28/823.28/315/-3/67/1.7). The [front elevation](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021601007149B&from=PC) shows flat cream jambs, darker stone above the arches and two wall lamps. The [oblique view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800121705021600582389B&from=PC) separates the pendant shades and shows the round panel under the small roof. Both cameras belong to the May 2017 sequence. The [adjoining lower view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021601007149B&from=PC) gives a finer grey paving pattern than the earlier game view.

The [landing model](../lake-landing.js) keeps all twelve bases and the same openings. Square sections on the far side are inferred. The circular panel is blank because no design can be resolved. Lamp dimensions, spacing and [light levels after dark](../index.html?time=night#survey/574.02/807.02/315/6/57/1.95) are estimates. The shades and two wall lamps share the existing light material. At full resolution replacing 36 cylinders with square sections saves 1,296 source triangles. The new fittings and trim use 376 of them.

Three visitors walk around the basin. A [side panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021601007149B&from=PC) shows pedestrians beside a temporary table. The group size, spacing, route and clothes in the game are illustrative. The [path test](../tests/lake-plaza.test.mjs) checks both sidesteps every 1/720 of a lap, staying on the paving at least 38 cm from the outer wall. In the [street camera check](../tests/estate-life.cjs), each walker advanced 0.678 m over 0.6 s. All three together used 17,519 triangles in desktop Chromium and 3,402 in touch WebKit in that view.

The entire 1060 × 642 daylight survey from the road submitted 9,248,112 triangles across 1,958 calls on desktop. Touch WebKit at 390 × 844 submitted 1,710,163 across 718. These are render counters including other scenery and passes. The long sightline across the lake is still expensive. A separate near view verified both pendants and both wall lights at night.

## Blue course at the waterline

[Look at the wall from the pool](../index.html#survey/571.26/805.72/338/-15/58/1.85). The [frontal panel from 环湖南路](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021601007149B&from=PC) shows a repeated pale pattern on blue directly below both low wings. The [upper panel](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021601007149B&from=PC) registers the centre against the arch. In the [oblique view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021600582389B&from=PC) the band meets the projecting centre wall. The two May 2017 cameras do not resolve the exact tile design. The six diamonds per side, spacing and colour are estimates.

The blue course closes the gap below the stone wings. Two flat faces replace the raised boxes on the centre panel. These changes add eight triangles to the model and reuse the existing stone batch. The linked view kept 1,796 draw calls on desktop and 795 on compact WebKit. The [geometry test](../tests/lake-plaza.test.mjs) checks that both courses reach below the waterline and that the diamonds stay between the cap and the water.

## Shared paving rows at the south landing

[View the landing from above 环湖南路](../index.html#survey/590/826/315/-26/82/18). Adjacent paving panels now share corners except where the edge colours change. The slope calculation uses the terrain sample already taken at the same point. Compared with 43f3f4f the plaza build takes 1,632 terrain samples instead of 2,912. The paving needs 1,684 vertices instead of 3,456, saving 56,704 bytes of populated staging attributes. The 1,728 triangles retain identical positions, normals, UVs and colours when expanded in index order. The minified module grew by 48 bytes gzipped.

[Walking around the reflecting pool](../tests/lake-plaza-walk.cjs) covered 65.8 m on desktop Chromium and touch WebKit with a maximum step of 2.6 cm. Both profiles also passed the [drive and walk from 环湖南路](../tests/lake-plaza-drive.cjs), finishing the 108.09 m foot section at the landing height of 18.8 m.

Before and after captures matched byte for byte in both profiles. The isolated desktop comparison held the other modules fixed and served the previous plaza through a browser route override. Counters stayed at 2,052 calls and 8,518,882 submitted triangles on desktop, and 819 calls and 1,881,520 triangles on touch. These totals include the distant scenery and render passes.

## Centre fitting and side walls

[Look back towards the arch](../index.html#survey/573.35/806.35/315/-9/45/1.85). In the 2 May 2017 street panorama the [upper frame](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021601007149B&from=PC) shows a pale rectangle between the turquoise panels. The [frame directly below](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021601007149B&from=PC) shows a dark opening on the short lip. The [view from the next camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021600582389B&from=PC) helps distinguish the projecting lip from the rear wall. The opening is drawn as a shaded face. Its 14.8 cm width, the inset proportions and shadow beneath the coping are estimates. The photographs do not establish whether water flowed from it.

The two low wings now extend into the centre block, closing a 15 mm gap on each side. Three faces per wing replace solid boxes, leaving the cap and blue course in place. Including the two new faces, the plaza drops from 2,590 to 2,582 triangles and saves 16 vertices. The source module grew by 246 gzip bytes. All details use the existing stone batch. The water outline and collision edges are unchanged.

## Stepped base facing 环湖南路

[Look towards the landing at the rounded end](../index.html#survey/584.8/817.8/315/-5/50/.92). In the [front view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021601007149B&from=PC), a dark lower course projects at both shoulders and runs around the curve. The [adjacent camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021600582389B&from=PC) shows the long side meeting the rising plaza. The 45 mm projection, 31 mm bevel and depth of the shadow below the coping are estimates. The model carries this course along both sides until the paving hides it. Its face stays 6 mm inside the collision boundary.

The simpler inner lining and omission of two buried faces at the arch bring the plaza from 2,582 to 2,578 triangles. The builder computes 153 profile points once and shares them between adjacent faces and collision segments, down from 578 point calculations. The module grew by 118 bytes under gzip -9 including the coordinate export. The low frontal view held at 975 draw calls in desktop Chromium and 303 in compact WebKit. Both completed the [65.8 m loop](../tests/lake-plaza-walk.cjs) with a maximum height step below 2.60 cm and no WebGL errors.

## Paving at the street edge

The [front view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021601007149B&from=PC) shows the grid of small pavers ending before the kerb. The [oblique view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021600582389B&from=PC) shows a broader grey stone course turning the corner. The model estimates its width at 48 cm and carries the side trim across the street end on the existing grade. The real corner appears rounded from the front. The model retains the straight surveyed segments and existing walking boundary.

Repositioning the last paving joint keeps the plaza at 2,578 triangles. The colour break adds nine vertices and the source grows by 119 bytes under gzip -9. The kerb now reuses the sampled ground height, reducing terrain lookups from 1,632 to 1,293 during construction. The paving and kerb faces follow their normals before batching.

Desktop Chrome and mobile WebKit completed the 65.8 m pool loop and a separate 22.2 m return crossing from station 30 to 41.1 on the centre line, with maximum steps of 2.60 cm and 1.52 cm respectively. Both crossings returned to the start with zero drift and no WebGL errors.
