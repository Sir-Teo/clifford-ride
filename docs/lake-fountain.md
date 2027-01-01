# 祈福湖 · north bank pool

The clearing sits south of 环湖北路 and east of 环湖西路, among the trees on the northwest corner of the lake. [Esri World Imagery at level 19](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227770/427186) shows a pale blue circle about 18 m across with a small dark mark near the centre. A warm band surrounds it. On the [adjoining tile to the south](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227771/427186) an ochre path bends away under the trees. These images guided the geometry. No aerial pixels are bundled.

The [model](../lake-fountain.js) puts the centre at (268.5, 398.3) in the game grid. It keeps the interpretation as a shallow pool. The dark mark is represented by a low metal fitting under 2 m across. The earlier broad island, two-tier bowls, twelve jets and five bright domes lacked support in the visible clearing. Later [street-view checks](lake-north-trail.md) confirm the pale pool and the path approaching from the east. The fitting is too far away to identify. The fitting, water depth, tile size, stonework, planting and hidden sections of path are estimates. The imagery does not establish how the pool is used or whether a fountain operates.

A level water plane sits above the highest ground on the rim. More of the retaining wall shows on the downhill side. Stone coping follows the collision boundary. A ring of paving follows the local slope and joins a narrow path that curves south between existing trunks. The same outline sets wheel height and keeps grass off the paving. The visible route fades into the canopy near (260, 443). Both graphics settings reuse the lake's moving normal map to ripple the surface and distort the tile joints.

Run `node --test tests/lake-fountain.test.mjs tests/lake-recreation.test.mjs` for ground clearance, the closed boundary, fitting size, paving alignment and compact geometry budget. The southwest approach at (258.4, 410.5), heading 42° with an 8° downward tilt and a 62° vertical field of view, shows the wall and path together. See also [lake recreation](lake-recreation.md).

## North approach from 环湖北路

Two adjacent Baidu panoramas dated 2 May 2017 show the clearing from the road. The [eastern view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121705021607032359B&from=PC) shows a paved junction beside trimmed planting with the pool behind it. The [western view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021607012199B&from=PC) shows paving through a break in the shrubs. A small board in the [next panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021607032359B&from=PC) is too blurred to transcribe.

The cameras fall near (279, 373) and (271, 373) after local alignment of Baidu projected coordinates. The model fits a short connection between the street edge and the pool ring through the existing trunks. The bend, approximately 1.8 m width, hedge lengths and paving colour are estimates. Branches beyond the opening are partly hidden. No imagery is shipped.

Use `#survey/272.7/376/180/-9/73/1.76` to look south. Run `node tests/lake-pool-entry.cjs` with the local server and again with `WEBKIT=1` to walk in, circle the pool and return.

The [second angle on the small board](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800121705021607012199B&from=PC) shows the same red prohibition mark and dark frame to the east of the paving. Approximate bearings of 193° and 145° meet near (276.8, 381.7). The single post stands at (276.05, 381.85) in the game to clear the mapped trunk at (277, 381.2). Its 90 × 46 cm size and height are estimates. The face uses a red slash and simple strokes because the specific restriction is unclear.

### Notice beside the pool

[Look south at the notice](../index.html#survey/276.05/379.45/180/-2/58/1.56). On 2 May 2017 the [eastern camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021607032359B&from=PC) and [western camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800121705021607012199B&from=PC) both show a tall ring to the left of two groups of print. Short strokes stand in for the unreadable text. The support now meets the back of the plate, clearing the lower line that it previously covered. Its 55 mm setback is fitted to the model.

The existing texture, panel count and collision line are unchanged. Before and after the change the linked view submitted 1,928,548 triangles in 432 calls in desktop Chromium and 485,699 in 179 calls in compact WebKit. The source module grew by 102 bytes gzipped.

### Stone edge and tile rings

[Look down at the south wall](../index.html#survey/268.5/408.56/0/-32/65/1.4). The two adjacent imagery tiles above show a warm strip around the pale water. The precise joint spacing, the shade under the wall and the darkening where the water meets the centre fitting are estimates. The first paving course carries the shadow in its vertex colours. It fades to the original paving colour at 9.47 m from the centre.

The six water rings share 480 vertices during construction, down from 1,600. The inner ring ends just inside the fitting. The outer ring extends under the coping. Reusing the paving sections brings the [pool fixture](../tests/lake-fountain.test.mjs) from 2,220 terrain samples to 932. The minified module grew by 79 gzip bytes. Four matching views from the north entrance, southwest approach, south wall and overhead kept identical triangle and draw counts in each browser. The [88.67 m circuit](../tests/lake-pool-entry.cjs) had a maximum height change of 2.49 cm per tick on desktop Chromium and touch WebKit.

### Low stones at the water’s edge

The [view through the hedge](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121705021607032359B&from=PC) shows a low, uneven group projecting over the pale blue surface at the left of the pool. In the [view from the next camera west](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021607012199B&from=PC) the same shapes overlap the far edge beside the path. The aerial resolves the outline of the clearing but lacks the detail to place individual stones. The three overlapping forms, their southeast position and their 15–39 cm exposed height range are estimates. All stay inside the coping. The central mark remains a low fitting without the previously inferred ten pairs of small cylinders.

The model trades 640 cylinder triangles for 57 stone triangles in the existing plain batch. Adjacent coping sections reuse 960 profile points in place of 3,520 separate point calculations. The masonry and vertical joint faces now wind towards their normals. The source grew by 307 bytes under gzip -9. The collision ring, paths and water are unchanged.

The [pool test](../tests/lake-fountain.test.mjs) checks the stone heights, clearance and face directions. Desktop Chrome and compact mobile WebKit completed the [88.67 m circuit from 环湖北路](../tests/lake-pool-entry.cjs) with maximum steps below 2.49 cm and no WebGL errors.
