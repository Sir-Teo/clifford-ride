# 千色园 · The tortoise and the rabbit

Choose **Places → Qianse Garden (千色园)** in the 3D game or [ride south from the winding path](../index.html#parkride). Pedal with **W** or the screen control. The rabbit sits to the left and the tortoise to the right. The north end of the path curves west to the sidewalk on 绿怡东路. The south end meets the fan of paving at the [circular plaza](qianse.md). In the 3D map open **Places → Photo views** and choose **Qianse · Tortoise and rabbit** or **Qianse · Brick path** for the two standing views.

The fourth supplied photo shows a painted turtle with orange panels and a downturned mouth. A pale rabbit with orange inner ears lies farther along the opposite side. Both figures rest on green pads. A retaining wall runs along the left. The [sculptures](../park-animals.js) have rounded castings, a patterned shell and faded paint. Their collision outlines leave a passage between them.

The fifth photo shows small pinkish pavers with muted green accents, a metal drainage channel, low ribbed lights, dense ground cover and mature trees. The [path](../park-walk.js) follows the terrain under the pavers and the bicycle. The colours under the trees combine dappled shade baked into the stone vertices with the moving scene light. The patterned dome, leaves, paving and light fittings are generated locally.

The photographer identified the sculptures as part of 千色园. Both casts and their collision boundaries sit within mapped garden area 135. The model puts the figures at game point (120, −304), about 47 m north of the plaza centre, with a view south between the two parallel streets. The exact spot within the garden, the dimensions of the castings, the 48 m walk and the connection to the fifth photograph are estimates.

The bicycle minimap shows both links. The 2D route planner uses the existing mapped park label and the closest suitable road, while the 3D Places button starts on the walk itself. The imported road graph and survey files remain unchanged.

Run `node --test tests/park-walk.test.mjs` to check mesh indices, ground levels, connections and clearance.

At dusk, eleven ribbed bollards cast warm pools along the path. Two small recessed lamps pick out the figures. The lamp positions, spotlights and night colours are artistic estimates. The [lighting pass](../garden-lighting.js) uses the direction each surface faces and its distance from the fittings. It stores a light level in the unused colour channel on the garden meshes. Daylight, dusk and night share the same geometry without adding live lights.
