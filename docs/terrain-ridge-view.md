# Looking west from 天湖居

On [the bend of road 241](../index.html#survey/1241.4/232/270/-3/68/2.2), the hill blocks much of the estate. Low buildings more than a kilometre away were still being sent to the GPU. The [wall visibility pass](../wall-view.js) now accounts for the hill in this small corridor. Tall roofs and crowns that clear the hill stay visible. Shadow draws use their own camera as before.

## Why this works

The [terrain](../world.js) has a continuous surface between the street and the crest. A sightline starting above this surface and passing below it at a cross section must hit the ground before it can reach anything farther away. The renderer skips a group only when its **entire** bounding box lies beyond one section and inside that section's projected edges. The sections are mathematical bounds. They add no meshes or materials.

These values are metres on the game grid. The ground column is the lowest modelled point along each line, using the 12 m grid. The lower thresholds allow some margin. These heights describe the game terrain, not field measurements.

| East coordinate | South interval | Lowest ground | Screen up to |
| ---: | ---: | ---: | ---: |
| 1106 | 176–380 | 36.16 | 35 |
| 986 | 176–464 | 36.16 | 35 |
| 926 | 284–412 | 59.32 | 55 |
| 866 | 284–636 | 50.05 | 48 |
| 806 | 344–620 | 64.20 | 58 |

After modifying the terrain for ramps and before freeing its CPU arrays, the game verifies both triangles of all 1,520 cells across the corridor. A missing triangle, shifted grid point or low crest disables the optimization. Only 377 heights are retained for testing the camera against the local surface. The eye must be looking west, within x 1130–1256 and z 175–485, less than 7 m above ground and clear of the ground across the entire near clipping plane. The slope checks bound the change in height along each axis by one metre per metre. The factor 1.74 covers the combined vertical and two horizontal components of any offset within the near plane radius. The extra 24 cm keeps very low views out.

The garage cut sits east of the eligible corridor. The test also excludes doorway views and cameras that cannot see the terrain layer. All ground tiles must remain attached, visible, opaque and untransformed. The section identities participate in the existing instance cache so a stationary camera can recover a view if the ground is hidden.

## Measurements

[Browser comparisons](../tests/terrain-ridge.cjs) hold the camera and simulation still and refresh shadows on both draws. Only the hill test changes. The first west-facing frame gave these counts.

| Browser and profile | Draw calls before → after | Triangles before → after |
| --- | ---: | ---: |
| Chromium full, 1032 × 632 | 2,110 → 1,986 | 9,162,394 → 5,478,152 |
| Chromium compact, 1032 × 632 | 1,667 → 1,565 | 3,736,290 → 1,976,560 |
| WebKit compact, 390 × 844 | 846 → 722 | 2,232,516 → 741,886 |

All ten comparisons per profile matched every framebuffer channel, including the zoomed night view, a return to the bend, the garage, a very low camera and a higher overview. WebGL returned no errors. Submission counts vary with the moving scene. They do not measure frame rates on physical devices.

Run `node --test tests/terrain-ridge.test.mjs tests/wall-view.test.mjs` for the geometry and guard checks. With Playwright and the local source server in `RIDE_URL`, run `node tests/terrain-ridge.cjs` for compact Chromium, then repeat with `QUALITY=full` and separately with `WEBKIT=1`.
