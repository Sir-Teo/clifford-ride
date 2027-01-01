# The two shelters by the south court

From [环湖南路](../index.html#survey/329.3/870.2/0/-4/62/1.9), pass between the two parked cars. The first branch goes [under the long roof towards the sand court](../index.html#southcourt). Staying on the path brings you to [the gabled shelter](../index.html#survey/329.75/830/0/-3/52/1.7). Turn right at the shelter for the twin sails and the boat landing. A diagonal path on the left heads towards the round garden.

## What the views show

Baidu photographed the road on 2 May 2017. [Facing the lake](https://map.baidu.com/@12616891.51,2610407.84,19z#panoid=09004800121705021557291609B&panotype=street&heading=6&pitch=0), water is visible through the cream piers under a red tiled gable. A second open structure stands to the right with raised edges where people sit. [From the west](https://map.baidu.com/@12616880.4,2610407.89,19z#panoid=09004800121705021557272099B&panotype=street&heading=20&pitch=0), the second red roof is longer, with a low hip at the near end. There are globes on dark posts, a five-globe light next to a palm, clipped hedges, dotted parking lines, and a short yellow and black block by the kerb. [From the east](https://map.baidu.com/@12616902.56,2610407.77,19z#panoid=09004800121705021557311599B&panotype=street&heading=347&pitch=0), cars face the street in front of the palms.

The [upper aerial tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427187) and [lower tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427187) show the red roof near the junction and the red strip against the western end of the sand. The street views help interpret that strip as a covered sitting area. The [south court](lake-recreation.md) retains its inferred volleyball net. The aerial date and present condition of the structures are unknown.

## Reconstruction choices

Path 718 keeps its mapped approach from the street. Its paving follows the 70 cm lateral shift over the first 47.4 m. The path meets 713 at (329.9, 822.8). The game widens the paved entrance to 2.44 m and keeps a gap between the two cars there. The photos show a busy parking row and do not establish public bicycle access. The roof spans, pier spacing, benches, precise parking and lighting positions, stone colours, planted edges and lighting at night are estimates.

Run `node --test tests/lake-access.test.mjs tests/lake-recreation.test.mjs` to check the junction, the crossing towards the net, parking clearances, both roof profiles and lighting.

## Visitors under the long roof

The [May 2017 view through the piers](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021557291609B&from=PC) shows people at the raised edge. The [adjacent tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021557291609B&from=PC) shows a visitor in red at the sand. The [scene](../index.html#survey/336.2/834.4/167/-2/73/1.7) uses two standing neighbours talking beside the seat and another visitor beyond the pavilion. Poses, head count and exact positions are inferred. The [clearance test](../tests/lake-pavilion-people.test.mjs) checks the raised edges and the 2.36 m passage. The [walk](../tests/lake-pavilion-walk.cjs) passes between the piers in both directions.

## Keeping the two shorelines consistent

The full renderer passed an old item list into the lake builder and replaced it at the end of the build. The missing objects included the eastern car at 718, three scooters by the [forecourt](lake-forecourt.md), 295 trees, three palms and 584 shrubs. These are counts of model instances. The [view across the parked row](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021557291609B&from=PC) supports a planted edge and outward-facing cars. The precise planting and choice of vehicles remain inferred.

Both renderers now keep the lake builder's objects. The full renderer assigns local headings and heights to plants that lack them, and appends the restored vehicle after assigning the other parking positions. This keeps the existing white car west of the entrance. The [departure check](../tests/lake-access-drive.cjs) uses the in-game car doors and steering, verifies the landing tree and three scooters, and drives each car onto road 5.

At [the south entrance](../index.html#survey/329.3/869/0/-26/84/4), before updating the paving, the same desktop probe went from 7,706,453 to 7,745,012 submitted triangles with 1,077 calls. Compact stayed at 2,009,436 triangles and 574 calls. The four modules added 267 gzip bytes combined. The [lake walk](../tests/estate-lake.cjs) completed 1,405 m in each renderer with no WebGL errors.

## Grass blocks and the gutter on 环湖南路

From [the centre camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021557291609B&from=PC), follow the white marks between the cars down to the [short stones at the road edge](https://mapsv0.bdimg.com/?qt=pdata&pos=5_8&z=5&sid=09004800121705021557291609B&from=PC). The [western camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021557272099B&from=PC) shows the open grid beside the planted island and striped block. The game uses the same grass blocks as 环湖西路. The 22 stone lengths across this opening, gutter depth, narrow returns to the flagstones and exact slopes are estimates.

The two bays now follow the terrain with the dotted edges in the shared texture. This replaces 40 boxes. The [height test](../tests/lake-access.test.mjs) samples the grid, lip, gutter, connecting strips and paving under both roofs. It checks the exposed triangles against the walking surface within 8 mm. The [pavilion walk](../tests/lake-pavilion-walk.cjs) now goes from the court to the gable and out between the cars to the road and back. In Chromium and touch WebKit the largest height change in one step along this 129.79 m route was 4.20 cm. On the previous 32.78 m route across the pavilion alone it was 7.07 cm.

After restoring the planting, the paving change removed 484 submitted triangles and one draw call in the desktop entrance view. On mobile it removed 466 triangles and kept the same call count. Three modules grew by 787 gzip bytes combined. No new textures are downloaded.

## Flared pier bases at the long shelter

In the [west camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021557272099B&from=PC), the cream shafts above the parked cars widen at the sitting edge. The [front view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021557291609B&from=PC) shows the pale shoulders catching the light above the darker bases. The [adjacent view toward the sand](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021557291609B&from=PC) shows the outer pier against the hedge. The 70 cm foot, 44 cm shaft, two sloping courses and flared capital are estimates. The smaller gabled shelter uses the same profile by inference.

Each of the twelve piers uses 50 triangles instead of 72. The six courses meet directly and the buried base stays open. Adjacent flagstones reuse their common edge, reducing terrain lookups across the [access model](../lake-access.js) from 531 to 287. The paving positions, baked vertex colours and collision footprints matched the prior build. The module grew by 284 bytes under gzip -9, without new materials or textures. Desktop Chrome and compact mobile WebKit both completed the [129.79 m walk](../tests/lake-pavilion-walk.cjs) with a maximum step below 4.20 cm and no WebGL errors.
