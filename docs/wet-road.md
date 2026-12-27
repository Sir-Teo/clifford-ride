# Rain on road surfaces

[The wet-road shader](../wet-road.js) changes how the existing road, lane, paving and kerb materials respond to light. As the surface wets, the aggregate darkens and the roughest highlights soften into more defined reflections. Pooled areas smooth the photographed bump texture while retaining a little grain. Asphalt becomes glossier than paving or concrete. Surfaces facing sideways stay damp without horizontal puddles.

## Water and motion

One 256 × 256 texture serves all the surfaces, including the courtyard slabs, uphill flags, 千色园 walk and west lakeside paving. The floor below the west lookout stays dry, with a gradual change under the edge of the roof. The texture’s red channel contains six scales of smooth noise. The shader samples it at two orientations and sizes in map coordinates, so the patches follow the street as the camera moves. The other channels give nearby drops independent locations and phases. Each expanding ring briefly alters the surface normal, fades, then reappears elsewhere. The shader suppresses rings when the projected detail becomes too small to resolve.

Call `wetRoads(mats, wetness, clock, impact)` after the weathering and street lighting hooks, before the first render. The three controls are shared uniform objects.

| Control | Effect |
| --- | --- |
| `wetness` | Ranges from 0 for the original dry material to 1 for full wetting. |
| `clock` | Elapsed seconds used for timing the rings. |
| `impact` | Ripple strength from 0 to 1, defaulting to `wetness`. Setting it to 0 removes the rings entirely, including after a shower or with reduced motion. |

The normal and roughness changes use the existing Three.js environment and lighting calculations. The material writes one minus the local reflection strength into the opaque target's alpha channel. Dry pixels retain alpha 1. The camera pipeline can read this mask for local reflections. The material itself adds no render pass, geometry or light source.

Wet patches are illustrative. They use the supplied surface normals and procedural texture, without simulating drainage, accumulated water volume or changes in tyre grip.

## Isolated render check

With the project served on port 8791 and Playwright installed, run the following command from the project root. The optional output file shows dry shading, wet shading and reflection strength in three rows. Columns are road, lane, paving and kerb.

```sh
CHROMIUM_PATH=/usr/bin/chromium node tests/wet-road.cjs /tmp/wet-road.png
```

The check uses photographed materials, packed mesh buffers, the street light shader and a neutral prefiltered environment. It compares every dry pixel before shader installation and after drying, checks the alpha mask, and verifies that the environment, street lamps and moving ripples each affect the image. It also checks that a fixed clock gives repeatable output and zero impact removes the rings while leaving the surface wet.
