# Grass, roots and worn verges

Ride past the [palms on the east shore](../index.html#tianhu) to see soil in the grass between the trunks and the kerb. The open bank on the right of [the hill at 毓秀](../index.html#yuxiu) has larger, drier patches where the slope steepens. The narrow [千色园 walk](../index.html#parkride) shows the ground between shrubs close to the path lights. Use **T** to compare the grass under morning sun and the bicycle headlight.

## Visual evidence

The [supplied photographs](photo-views.md) show several kinds of ground cover. Photo 1 shows a dark green foreground by 祈福湖. Photo 2 shows fine, lighter foliage between trunks beside the uphill footway. In photo 4, a strip of reddish earth separates the stone flags around the tortoise from the grass. In photo 5 the bare spots are smaller, especially along the edge of the winding path. The [A区 street photograph](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/30/40f7409e-82ba-49eb-85b1-b05a6d9295b5/1400x1050.jpg?t=1) shows the narrow planted verge beside the parking apron.

Those references informed the colour range, blades and patchy wear. Root shade, soil exposure, kerb wear and changes in vegetation with slope are illustrative across the estate. The model uses the existing [Poly Haven grass texture](../tex/grass.jpg) and its compact version. The supplied photographs stay outside the game.

## Shared rendering

[The terrain builder](../world.js) keeps the original land-cover canvas and the same elevation grid. It records the vegetation placement mask before adding wear to the canvas alpha channel. Streets, raised sidewalks, the garden walk and building footprints share this channel. Once the planting list is final, a soft 24 × 24 pixel stamp adds shade at ground-level trees and palms. The mask is coarser on compact devices, where an entire texel covers about 3 m. It cannot outline every individual root.

[The terrain shader](../turf.js) reads a single generated 256 × 256 tile at three scales, plus two samples of the existing grass photograph. The tile contains a seamless density field and the shading and surface normals of individual blades. Fine relief fades between 8 and 36 m. Paving and court paint retain their base colours. The terrain stays opaque for the wet-road reflection pass. Both quality settings use the same shader, with no added ground mesh or draw call.

Run `node --test tests/turf.test.mjs` to check the tile, margins and night lighting. With the local server running, `node tests/turf.cjs` renders a 32 m sample in Chromium and checks the shade under a palm, the kerb, the undisturbed paving and the final opacity. The [device test](../tests/device.cjs) covers the compact canvas budget and graphics recovery.
