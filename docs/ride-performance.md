# Ride performance on GitHub Pages

## What changed

The Pages build packs the survey's integer coordinates, item types, headings and scales into separate byte columns. It checks every row after decoding. Coordinate differences wrap at 16 bits, preserving jumps between opposite ends of the map. Standalone and source builds still use the original JSON.

The WebGL-free map uses its own snapshot. A build step runs the same terrain grading, road preparation and building replacements as the source build. Only the outlines, map decoration, roads, stops, water and elevation data ship to this page. A regression test compares every road, outline and elevation sample on all 342 directed routes. The map player moves a marker. All 3D riding uses manual controls.

## Size of the files requested at startup

Comparisons use the previous published build at `e859c67`. The 3D rows include the app module, world and compact outlines. The map rows include its JavaScript module and data. HTML, fonts, textures and optional models are excluded. Gzip estimates compress each file separately at level 6. Actual transfers depend on the server and browser cache.

| Files | Previous bytes | New bytes | Reduction |
| --- | ---: | ---: | ---: |
| 3D world alone | 3,656,176 | 2,475,814 | 32.3% |
| Compact 3D code and data | 7,676,079 | 6,477,997 | 15.6% |
| Compact 3D code and data, gzip | 2,590,420 | 2,264,479 | 12.6% |
| Map code and data | 4,459,524 | 2,082,365 | 53.3% |
| Map code and data, gzip | 1,449,654 | 579,593 | 60.0% |

## Memory

In a Chromium snapshot after startup and garbage collection at `?quality=compact#ride18`, the JavaScript heap fell from 93.56 MB to 87.47 MB. Array and external string storage fell from 90.60 MB to 84.62 MB. These are separate Chromium DevTools Protocol `Runtime.getHeapUsage` counters. The comparison used a 1200 × 720 viewport, fixed random seed, paused animation loop and suppressed WebGL draws. It excludes GPU memory and does not measure peak usage.

## Rendering

Distance bands retain the existing viewing distances. The scene tests nearby instances against both the camera and the sunlight. The shadow pass can draw offscreen casters. The camera uses the visible prefix of the same instance buffer. Distant canopies are culled in smaller subcells during a ride and restored on the overhead map. Bounds account for wind, scale and every part of each model.

Sky shading runs after solid surfaces at far depth. Repeated startup lighting settings reuse the previous environment map. Full detail uses single-channel occlusion masks and reconstructs view coordinates from the camera projection, including zoom. In compact mode the final pass can filter isolated bright pixels on foliage and railings after six fast sampling windows at full resolution. It drops the filter below 42 frames per second. This uses the existing render targets.

The table totals nine street views measured with `tests/render-submissions.cjs` in Chromium at pixel ratio 1. Both builds used compact mode, the same camera locations and the same random seed. Counts include shadow draws. This test suppresses GPU draws and measures submitted work only. Separate WebKit tests render pixels with WebGL, check the canvas after rotating the device, ride, turn, brake and switch to night and rain.

| Work submitted | Previous | New | Reduction |
| --- | ---: | ---: | ---: |
| 390 × 844 triangles | 6,408,546 | 5,057,545 | 21.1% |
| 390 × 844 shadow triangles | 1,369,033 | 1,257,941 | 8.1% |
| 390 × 844 draw calls | 2,784 | 2,671 | 4.1% |
| 1200 × 720 triangles | 10,248,366 | 9,144,814 | 10.8% |
| 1200 × 720 shadow triangles | 1,426,135 | 1,316,843 | 7.7% |
| 1200 × 720 draw calls | 4,157 | 4,093 | 1.5% |

## Reproducing the checks

Use Node 24 and the packaging commands in [the Pages workflow](../.github/workflows/pages.yml). The generated files go under `site/bundles/`. Serve `site` on port 8791. With Playwright and its browsers installed, run the following from the repository root.

```sh
node --test tests/graphics.test.mjs tests/instance-view.test.mjs tests/mesh-merge.test.mjs tests/map-snapshot.test.mjs
node tests/map-ride.cjs
node tests/render-submissions.cjs
WEBKIT=1 node tests/device.cjs
```

Browsers that lack WebGL 2 or report very little memory can use the map. Full detail still requires substantial memory and a capable GPU. A mobile viewport on a software renderer cannot predict frame rates or thermal limits on a particular phone.
