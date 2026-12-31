# Basketball sideline beside the teaching block

[Look west from the end of the tiles](https://teozeng.dev/clifford-ride/#sideline2019). In the [2019 graduation film at 03:55.03](https://www.bilibili.com/video/BV1w4411K7jb/?t=235), two square covers interrupt the pink courses in the paving. A dark folded item hangs over the hedge. The camera tilts up to a white screen with six rows of openings under a shallow canopy. Lower rails continue towards the glazed hall.

The [opposite view at 08:40.8–08:45.6](https://www.bilibili.com/video/BV1w4411K7jb/?t=520) shows the tall screen beside the east gate. The hedge follows the classroom windows continuously. At 08:43 a bin has two reddish slatted fronts, pale labels and a dark shared hood. This view places the taller screen at the east end and replaces the earlier guess of two doorways spaced along the hedge.

The [model](../school-court-walk.js) estimates a 50 m hedge, a 3.24 m raised screen and one recessed doorway. The tile size, hatch positions, dark bottle, fabric folds and exact bin locations are interpretations. Two bin units appear in the game. The film does not establish how many stood there at once.

[Look under the shared hood](https://teozeng.dev/clifford-ride/#survey/377.92/-340.54/153/-22/48/1.46). At [08:42.85 and 08:43.25](https://www.bilibili.com/video/BV1w4411K7jb/?t=522), two pale marks appear on the divider above a smaller glint. The model interprets these as two plates and a latch. The dark openings, five slats on each side and shading under the hood are estimates. The labels use the same flat material as the plates to keep the paving grid off the bin.

The [geometry check](../tests/court-sideline.test.mjs) covers the screen, planting and door approach. The [walking check](../tests/academy-forecourt.test.mjs) follows the path past the practice courts. The fittings use 2,164 triangles with foliage, down from 2,228 before replacing the boxed bin trim with single faces. Paving uses the shared tile shader and a 496 × 38 colour map at full detail.

The [reverse shot at 08:39–08:43](https://www.bilibili.com/video/BV1w4411K7jb/?t=519) also shows a cream hut with broad dark windows beside the pale gateposts. In the [east boundary model](../school-court-edge.js), the door faces the path and the windows turn the corner towards the courts. The 2.1 × 3.05 m hut, 6 m gate span, closed leaves and 62.4 m run of fencing are estimates fitted around the surveyed trees. Only the portion visible through the trees is established by the film.

At [08:42](https://www.bilibili.com/video/BV1w4411K7jb/?t=522) the gaps between the players reveal white curtains, outward-tilted panes and narrow louvres in the classroom façade. [Look back from the court](https://teozeng.dev/clifford-ride/#survey/367.1/-355/130/-5.8/38/1.66). The [court side](../school-court-wing.js) starts at the lower court grade. Its six banks, individual hinges, grille spacing and choice of open panes are estimated. The [CA film at 01:39](https://www.bilibili.com/video/BV1ft411Q7r5/?t=99) looks across the pool at the other side of the teaching wing.

The [03:55.03 camera](../photo-views.js) uses the upper edge of the hedge, the inspection covers and the far canopy to estimate lens height and pitch. No video, soundtrack or film still is loaded into the game.

A second check of 03:55.03 and 03:55.45 against 08:41.8, 08:43.4 and 08:45 in the [2019 film](https://www.bilibili.com/video/BV1w4411K7jb/?t=235) shows small shoots rising past the trimmed shoulder. The leaf geometry previously carried zero vertex opacity, so only the hedge core appeared. The same 200 textured quads now retain their alpha, with slight variation in their lean. The hedge footprint and the tiled walking line stay fixed.
