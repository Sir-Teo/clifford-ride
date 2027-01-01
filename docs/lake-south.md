# The circular garden beside 环湖西路

[Look southeast from the fork](../index.html#survey/250.9/828.4/57/-10/44/1.8). In the [near view from 2 May 2017](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121705021605347539B&from=PC) a dark face runs behind the clipped hedge. The [adjacent panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_2&z=5&sid=09004800121705021605347539B&from=PC) shows a narrow raised edge on the far side of the pale surface. The [camera farther north](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021605372109B&from=PC) places it behind the brick walk and palms.

The [north](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427186) and [south aerial tiles](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427186) show the diagonal bands inside the circle. The [placement notes](lake-recreation.md#环湖西路-and-the-circular-garden) explain the alignment. The game retains the seven bands and the 8.74 m collision radius. The 7 cm width and 5.2 cm rise of the inner lip, bevel and colours are estimates. The use of the circle remains unclear.

The rim shares its corner positions across the joins, closing the gaps between the old blocks. A single fan closes the top. The [mesh tests](../tests/lake-south.test.mjs) check that every exposed edge has a matching face. Only the buried perimeter stays open. The new profile and surface use 624 triangles in place of 1,344. The module grew by 373 bytes under gzip -9. Both desktop Chromium and compact WebKit completed the [90.43 m walk](../tests/lake-ring-walk.cjs) from the kerb around the fork and back, with a maximum height step of 2.02 cm and no WebGL errors.

In a repeat capture with the earlier garden served through a local browser override, submitted triangle counts varied by view. At the fork (251, 824.9), desktop Chromium fell from 3,269,361 to 3,267,921 and compact WebKit from 617,087 to 616,011. From the lower close-up at (250.9, 19.478, 828.4), desktop fell from 2,433,709 to 2,432,263 while compact rose from 220,133 to 221,801. Draw counts stayed at 357 and 121 respectively in the close-up. These counters include other visible scenery and render passes.

## Globe lamps above the brick walk

[Stand by the first palm](../index.html#survey/245.10/825.85/19/5/54/1.68). The [upper panel](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800121705021605372109B&from=PC) and [lower panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021605372109B&from=PC) from May 2017 show a warm globe, a slim dark shaft and a wider foot. [Looking across the path](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800121705021605372109B&from=PC) shows more globes against the trees. The nearest head spans about 30 pixels across roughly 250 pixels of visible height. The game estimates a 34 cm globe on a 2.67 m fixture. The three positions, tint and base moulding are approximate.

Shared rings at the neck and a single vertex at the crown replace five capped cylinders per lamp. The three lamps together fell from 780 to 243 vertices and 480 to 408 triangles. The minified module grew by 200 bytes under gzip -9. The collision footprints stayed in place. Desktop Chromium and mobile WebKit both completed the 90.43 m return walk with a maximum step of 2.02 cm and no WebGL errors.

## Sand court net

[Look along the shelter crossing](../index.html#survey/346/835.55/90/-2/62/1.7) or [stand beside the north post](../index.html#survey/354/831/119/8/62/1.7). The [two aerial tiles](lake-recreation.md#sand-court) establish the sand outline and the red apron. They do not identify the sport. The volleyball setup, including the 9.6 m weave and pale straps over the two sidelines, is inferred.

The net keeps its original solid posts, collision line, upper and lower tapes and 10.3 cm sag. The horizontal cords now end at the outer bindings. Narrow double-sided strips replace 199 boxes inside the tapes. With the tape beams included the net falls from 2,676 to 702 triangles and from 5,352 to 1,206 vertices. It uses the same distance limit as the post fittings and adds no texture.

The [court circuit](../tests/lake-sand-walk.cjs) starts under the western shelter approach, rounds both post pads and returns through the bay. Desktop Chrome and mobile WebKit covered 81.98 m with a maximum vertical step of 4.20 cm and no WebGL errors.
