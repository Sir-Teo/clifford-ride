# Ride performance on GitHub Pages

## 海晴居 pedestrian rendering

At `#bike/-622.4/251.64/1.57` in 960 × 540 Chromium, 41 pedestrians submitted 408,212 triangles during startup before this change and 181,892 afterward. Once the detailed figures loaded, submissions fell from 149,156 to 131,519. The compact 390 × 844 touch WebKit sample had four figures and fell from 10,396 to 9,372. These counts include fresh shadows and describe pedestrians alone. They do not measure frame rate.

Temporary figures use fewer segments around the shoes and small facial details. Each camera and shadow pass skips trailing figures outside the frustum using a three metre radius for animated poses. The [crowd check](../tests/haiqing-crowd.cjs) holds the model swap until the initial frame is measured. Enabling the visibility check preserved the rendered pixels in both stages and restored the instance counts after drawing.

## Safari startup and riding

The default page opens the 3D aerial view. Choose **2D** to open the searchable Qifu map. Panning, zooming, route planning and **2D walk** load no WebGL world, models or surface textures. **3D walk** and the aerial **3D** control load compact graphics at the selected location. Switching between the map and 3D replaces the current history entry. If a killed tab retains session storage, it can reopen on the map near the last checkpoint. When WebGL is unavailable a walk launched from the map continues in 2D.

The 3D builder packs repeated vertices, uses smaller storage for eligible material attributes and releases arrays after GPU upload. On iOS it limits spare capacity as buffers grow. The renderer skips occluded geometry, shares shader programs, coalesces resize events and leaves the drawing buffer alone when only the viewpoint changes. Compact mode retains the existing 800,000 pixel ceiling and adapts resolution while riding.

### Indoor artwork

Each occupied room builds its own artwork and lighting. Once the GPU has received a static canvas or the lighting volume, the game releases its backing pixels. Changing the time of day or weather updates the lighting without repainting the canvases. The dance studio’s live mirror keeps its own render target. Leaving the room still releases the meshes, textures and floor mask.

In a compact Chromium render of [the assembly stage](school-stage.md) at 800 × 600, the eleven drawing canvases and one lighting array held 9,811,752 bytes before upload. The retained pixel data after upload was 44 bytes across eleven 1 × 1 placeholders. This measures those CPU copies only. The GPU textures stay full size. In a pixel comparison the first frame matched the restored daylight view after a switch to night and rain.

### Map and 3D ride follow-up

This pass compares local bundles from `fda109e` and `80f8007`. The viewing distances, texture resolutions and scene detail stayed the same. Measurements use the same macOS WebKit profile as the startup checks below. Each cell shows the median of three independent process peaks in MB.

| Scene | WebContent before | WebContent after | GPU before | GPU after |
| --- | ---: | ---: | ---: | ---: |
| Free map | 80 | 77 | 242 | 250 |
| No. 2 gate | 1,108 | 1,084 | 794 | 785 |
| 千色园 ride | 1,116 | 1,078 | 632 | 609 |
| Two laps of 11 stops | 1,250 | 1,083 | 1,052 | 1,025 |

The two-lap test jumps to each bookmark in sequence and renders one frame at each stop. It checks for GL errors, context loss and changes in resource counts between laps. All three new runs ended both laps with 1,703 geometries and 534 textures. The 167 MB reduction in median peak WebContent memory applies to that tour. Continuous riding and device memory limits can give different results.

The map's GPU peak rose by 8 MB in this sample. During a drag at neighbourhood scale, the map temporarily caches up to three million pixels of roads and buildings. It frees that surface on idle, resize or departure. In a separate Chromium check at 390 × 844, the average time to paint and read back a frame during a 52-frame pan of the opening map fell from 15.5 to 3.0 ms. Zooming still redraws the vectors.

Compact 3D releases eligible canvas and raw texture data after the GPU upload. A Chromium inventory of those pixel buffers at `#ride18` fell from 80.54 to 38.41 MiB after startup and from 75.69 to 13.69 MiB after visiting 11 locations. These are estimates using four bytes per canvas pixel plus raw texture byte lengths. They exclude browser overhead and GPU resources. All 12 captured RGB frames matched the reference pixels at 412 × 830, including a return in night rain.

The renderer now splits large opaque batches where at least 4,000 consecutive triangles can be skipped. It checks each camera and shadow pass independently. The following totals include shadows across nine street views in `tests/render-submissions.cjs`. That script suppresses GPU draws, so the counts measure submitted work only.

| Detail | Triangles before | Triangles after | Draw calls before | Draw calls after |
| --- | ---: | ---: | ---: | ---: |
| Compact, 390 × 844 | 11,400,201 | 10,336,470 | 4,373 | 4,459 |
| Full, 1200 × 720 | 71,484,386 | 67,722,139 | 10,496 | 10,776 |

### Earlier WebKit startup measurements

These are the median process peaks from three fresh starts per case with local Pages bundles at `1d408ee` and `31f5c46`. Each run used macOS Playwright 1.66.1 WebKit with an iPhone 14 profile, reduced motion and external fonts blocked. The test renders the first frame and pauses the animation loop. The first row compares the two default landing pages. The other rows open the same compact 3D scenes.

| Start | WebContent before | WebContent after | GPU before | GPU after |
| --- | ---: | ---: | ---: | ---: |
| Default page, aerial view to free map | 1,871 MB | 80 MB | 1,062 MB | 242 MB |
| No. 2 gate, `#no2` | 1,838 MB | 1,106 MB | 871 MB | 787 MB |
| 千色园 ride, `#parkride` | 1,887 MB | 1,102 MB | 688 MB | 626 MB |

The macOS `footprint` utility reports each process's high-water mark independently. The peaks can occur at different times and should not be added. Desktop WebKit cannot reproduce iOS memory pressure, a physical device's thermal behaviour or Safari's tab termination policy. For the lowest memory use, ride in 2D.

Serve the two packed versions at the respective local addresses. Run the measurement alone on macOS with Playwright WebKit installed. The optional baseline can be omitted for a single build. For the interaction checks, serve the current build at the same address.

```sh
export RIDE_URL=http://127.0.0.1:8796/
BASELINE_URL=http://127.0.0.1:8797/ node tests/webkit-startup.cjs
RIDE_TOUR=1 BASELINE_URL=http://127.0.0.1:8797/ node tests/webkit-startup.cjs
node tests/render-submissions.cjs
WEBKIT=1 RIDE_CHECK=1 node tests/explorer.cjs
WEBKIT=1 node tests/device.cjs
node tests/tablet.cjs
```

## Earlier Pages optimizations

The Pages build packs the survey's integer coordinates, item types, headings and scales into separate byte columns. It checks every row after decoding. Coordinate differences wrap at 16 bits, preserving jumps between opposite ends of the map. Standalone and source builds still use the original JSON.

The WebGL-free map uses its own snapshot. A build step runs the same terrain grading, road preparation and building replacements as the source build. Only the outlines, map decoration, roads, stops, water and elevation data ship to this page. A regression test compares every road, outline and elevation sample on all 342 directed routes. Route playback moves a marker. Manual controls are available in 2D and 3D.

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

### GPU memory

[`tools/memory-ledger.cjs`](../tools/memory-ledger.cjs) wraps every WebGL allocation and adds up the sizes from format, mipmaps and samples. Drivers add padding, so the totals describe what the ride asks for, not what a device resides. These figures are in MB (2²⁰ bytes) at 1280 × 720 for full detail and 390 × 844 for compact.

| | Full, startup | Full, after a tour | Compact, startup | Compact, after a tour |
| --- | ---: | ---: | ---: | ---: |
| Before | 1,378 | 2,029 | 372 | 473 |
| Smaller formats | 1,110 | 1,746 | 332 | 435 |
| Packed positions and mip levels on demand | 803 | 1,048 | 299 | 359 |

- The [sun's shadow](../shadow-depth.js) is one 16-bit depth texture. Three keeps a packed colour copy and a second depth buffer. One depth step is 8.5 mm across the 560 m volume, far below the shadow bias.
- [Static batches](../pack-geometry.js) store tiled coordinates as half floats where the error stays within 1/128 of a tile, and tints as square-root bytes. Batches with wide indices are divided so that each part fits 16 bits.
- Static [positions](../pack-position.js) take 8 bytes instead of 12. Every batch uses the same grid, so joints still meet. The error is at most half a millimetre. Batches beyond 2,047 m east or west keep floats.
- Signs, paving, shop art, façades, figures and buses hold only the [mip levels this view can show](../art-residency.js). The [density](../art-density.js) of each picture on its surface and the lens give the sharpest level the filter can read at a distance. A lossless PNG (63 MB in full, 11 MB in compact) replaces the canvas. A worker encodes it and the browser decodes it off the main thread. Uploads are cut into pieces of 2 MB, one a frame, except for 90 frames after a jump.
- A picture read by a custom shader at another scale, or on anything which moves without a known distance, stays at full size. So does the terrain: at 1.1 texels a metre its largest level is in use out to about 570 m.
- Façade window light is one channel. Shop signs and rooms take their night light from the daytime sheet in the shader.
- Normal maps hold x and y. The shader recovers z. The façades' metal and roughness masks share two channels.
- The phone has its own [vehicle atlas](../tools/compact-cars.py), so it no longer decodes the full picture. Run that tool again after changing `cars.webp`.
- The rider on foot and the same figure in the crowd share one pair of pictures.

`node tests/memory-pixels.cjs compact out` draws fixed views, morning to night, for comparison with another build. Compared with float positions, edges round differently and coplanar roofs in the view from 260 m flicker in other places. `node tests/art-residency.cjs compact` checks the mip levels: at eight cameras it compares each view with every picture at full size. In compact (morning, sunset and night) and full detail (sunset and night) no pixel changed. It then moves the camera along 学院路 and two more streets at 50 km/h. Over 4,284 frames in full detail, one of two runs had a picture one step too soft for 7 frames. The other had none, like the compact run. The slowest step took 25 ms in full and 10 ms in compact, in a software renderer on a busy machine.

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

## People and scooters outside the frame

Riders and walkers keep moving when the camera turns away. On both profiles we now skip drawing them, including the people at the gates, when neither the person nor a conservative allowance for their shadow can reach the frame. The allowance grows as the sun drops. Campus walkers still decide which side to pass on before this check.

Across nine paired frames in daylight, at dusk and at night, every RGBA byte matched after refreshing shadows. The reference includes all nearby people and scooters even behind the camera.

| Browser | Reference triangles | With visibility check | Draw calls saved across nine frames |
| --- | ---: | ---: | ---: |
| Desktop Chromium | 62,972,405 | 58,013,293 | 128 |
| Compact WebKit | 11,877,418 | 10,939,186 | 56 |

Desktop submits 7.9% fewer triangles in these views. At the [south lake gate](../index.html#survey/384/870.6/0/-5/67/2.45), the daytime reduction is 1,218,512 triangles. Mobile already skipped many people outside the frame, so its comparison with the uncapped reference includes earlier savings. These are rendering counts with forced shadow updates. Frame time on a phone depends on its GPU and the route.

Run against an unbundled local server with `RIDE_URL` pointing to its root.

```sh
RANGE=crowd QUALITY=full node tests/traffic-range.cjs
RANGE=crowd WEBKIT=1 node tests/traffic-range.cjs
```

## Small shop displays seen from other districts

The [fruit stall near 福怡路](../index.html#survey/-518.018/-697.532/271.214/-15/61/1.62) has eight crates. Each crate has 14 pieces of fruit with 18 triangles each. Previously those 2,016 triangles per shop shared the building trim batch. A view looking down 绿怡八街 could submit fruit more than 1.5 km away.

Only the 12 cm fruit now uses a separate batch, sharing the existing material. Crates, awnings, signs and façades keep their normal range. The 445 m street limit expands with optical zoom and leaves shadows and aerial views alone.

In desktop Chromium at 1376 × 820, four PNG captures matched byte for byte between the original and revised builds. The counts include fresh shadows. These results measure rendering work on this route. The compact renderer uses a different building model.

| Camera | Before triangles | After triangles | Before calls | After calls |
| --- | ---: | ---: | ---: | ---: |
| [绿怡八街](../index.html#survey/74/-150.6/282/3/65/1.77) | 7,404,334 | 6,165,589 | 1,164 | 1,142 |
| [Tennis court at 688](../index.html#survey/814/246/1/-21/75/7) | 7,277,952 | 6,403,420 | 1,405 | 1,402 |
| [Approach to 康怡居](../index.html#survey/-307/484/91/0/64/1.74) | 7,741,915 | 7,215,011 | 1,237 | 1,237 |
| Fruit crates close up | 1,193,624 | 1,180,552 | 470 | 472 |

The four views together submitted 11.2% fewer triangles. At the counter itself the new batch costs two draw calls. The compressed application grew by 72 bytes.

For a repeatable check of the distance limit in isolation, run `RANGE=produce node tests/traffic-range.cjs` against a local source server. This keeps the new batches, switches their range off and on within the same frame and compares raw RGBA values. Across nine views, including an aerial and a narrow lens, submissions fell from 47,684,517 to 43,536,652 triangles and all pixels matched.

### Looking down a residential lane

On the full profile, nearby opaque walls can screen detailed trees, scooters, lamps and parked cars. The instance pass shares the [same wall planes](../wall-view.js) as the street meshes. Three r170 increments its frame number between the scene callback and the individual mesh callbacks, so the scene prepares the panels for the upcoming draw. The [instance filter](../instance-view.js) checks a box enclosing the entire wind-expanded sphere, keeps a partially visible object, and still submits a hidden shadow caster to the light. Models below 160 triangles bypass the check. Compact mode retains the frustum test alone.

Run `RANGE=screens node tests/traffic-range.cjs` with the local server in `RIDE_URL`. The ten Chromium views include 青怡居, 海晴居, 天湖居, 康怡雅园, the school, two narrow street views, an overhead view and a night scene. With simulation time fixed and shadows refreshed, every output pixel matched. Together the frames went from 44,424,296 to 43,870,297 submitted triangles and saved 58 draws. The largest reduction in the sample was 13.2% at night. Three views saved no triangles, including the aerial.

A local CPU check forced the instance lists to refresh 120 times per sample at nine street positions. The differences between median selection costs with and without the extra check were under 0.05 ms per update. A stationary camera reuses the selection until a wall, object band or shadow frustum changes. These measurements describe submission work on this machine. They do not predict frame rates on other hardware.

## Reproducing the checks

Use Node 24 and the packaging commands in [the Pages workflow](../.github/workflows/pages.yml). The generated files go under `site/bundles/`. Serve `site` on port 8791. With Playwright and its browsers installed, run the following from the repository root.

```sh
node --test tests/graphics.test.mjs tests/instance-view.test.mjs tests/mesh-merge.test.mjs tests/map-snapshot.test.mjs
node tests/map-ride.cjs
node tests/render-submissions.cjs
WEBKIT=1 node tests/device.cjs
```

Browsers that lack WebGL 2 or report very little memory can use the map. Full detail still requires substantial memory and a capable GPU. A mobile viewport on a software renderer cannot predict frame rates or thermal limits on a particular phone.
