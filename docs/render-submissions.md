# Static geometry at street level

The renderer submitted **40.38% fewer triangles** across nine touch-sized street views and **23.49% fewer** across the nine desktop views. Three.js reported the same number of draw calls in all 20 comparisons, including the two map views. These measurements isolate the static mesh change against `b260c4f`, before other work from the same development pass.

## Original measurement method

Buildings and roads share 500 m cells grouped by material. A cell’s bounding sphere can intersect a narrow street view even when almost all its triangles are outside the camera. The directional light’s close shadow camera covers a smaller region still. On Clifford Avenue, the static batches accounted for about 8 million of 10.48 million submitted triangles in the touch view.

[The range selector](../static-range.js) uses a tighter box on static batches of at least 1,000 triangles. For opaque batches of at least 15,000 triangles it also groups triangle indices in a 16 × 16 grid in Morton order. Every triangle keeps its orientation and original vertices. All three corners contribute to the bounds, including geometry that spans cells. Transparent geometry keeps its original order.

Before each camera or shadow draw the selector projects the camera planes into mesh space. It skips invisible runs at both ends of the index buffer and leaves invisible runs between visible ones in place. Each material still uses a single draw per mesh. The shadow pass uses the light’s camera, so a building behind the rider can still cast a visible shadow. Texture resolution, detail distances, scene geometry and shadow resolution stay the same.

There are costs. Clustering processes the index buffer at build time and needs temporary space for one copied index array and a byte per triangle. A mesh retains up to 256 box records after upload. Each view checks its own bounds. Three.js can report a zero-length draw for a rejected mesh. A change in opaque ordering can affect the appearance of exactly coplanar surfaces. Avoid this approach on vertex-deformed geometry without conservative displacement bounds.

## Measurement

| Nine street views combined | Before | With range selection | Reduction |
| --- | ---: | ---: | ---: |
| Touch triangles | 71,905,874 | 42,872,635 | 40.38% |
| Touch shadow triangles | 23,144,814 | 9,904,903 | 57.20% |
| Desktop triangles | 107,021,583 | 81,882,488 | 23.49% |
| Desktop shadow triangles | 30,069,925 | 16,711,960 | 44.42% |

Each row below compares one frame. Totals already include shadow triangles. The aerial frame reuses the cached shadow map. The touch viewport measured 390 × 844, the desktop viewport 1200 × 720 and both used pixel ratio 1.

| Viewport | Place | Calls each | Total before | Total after | Shadow before | Shadow after |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Touch | Map | 767 | 10,023,645 | 9,166,072 | 0 | 0 |
| Touch | Clifford Avenue | 790 | 10,482,228 | 6,175,684 | 3,531,633 | 1,597,687 |
| Touch | Main gate | 574 | 5,308,582 | 2,663,850 | 2,317,519 | 935,363 |
| Touch | Clifford School | 714 | 8,275,896 | 4,466,121 | 3,609,466 | 1,160,603 |
| Touch | Clifford Lake | 573 | 6,460,796 | 2,783,686 | 3,362,823 | 1,135,550 |
| Touch | Clifford Hospital | 770 | 7,260,261 | 4,022,186 | 2,124,187 | 862,477 |
| Touch | Mall and towers | 774 | 8,934,455 | 5,212,782 | 2,635,697 | 964,772 |
| Touch | Metro, Line 22 | 1,030 | 9,295,221 | 7,235,013 | 1,069,028 | 662,754 |
| Touch | Zone A villas | 996 | 12,423,313 | 7,705,436 | 2,889,454 | 1,475,072 |
| Touch | Lakeside towers | 506 | 3,465,122 | 2,607,877 | 1,605,007 | 1,110,625 |
| Desktop | Map | 1,417 | 14,634,681 | 14,522,581 | 0 | 0 |
| Desktop | Clifford Avenue | 1,265 | 16,840,713 | 12,274,672 | 4,547,751 | 2,599,385 |
| Desktop | Main gate | 729 | 7,877,896 | 5,322,649 | 3,132,309 | 1,741,837 |
| Desktop | Clifford School | 1,002 | 11,366,427 | 8,002,998 | 4,371,792 | 1,899,641 |
| Desktop | Clifford Lake | 725 | 9,074,608 | 5,144,980 | 4,112,877 | 1,870,214 |
| Desktop | Clifford Hospital | 1,105 | 11,959,967 | 8,791,221 | 2,766,741 | 1,505,251 |
| Desktop | Mall and towers | 1,147 | 12,654,023 | 9,786,146 | 3,273,157 | 1,569,022 |
| Desktop | Metro, Line 22 | 1,554 | 14,144,731 | 12,587,017 | 1,613,447 | 1,204,127 |
| Desktop | Zone A villas | 1,523 | 17,395,807 | 14,998,168 | 3,750,107 | 2,315,561 |
| Desktop | Lakeside towers | 584 | 5,707,411 | 4,974,637 | 2,501,744 | 2,006,922 |

## Reproduce the comparison

Run the game with the [local server and browser setup](city-methods.md#running-the-checks). Run these commands in the project directory.

```sh
node --test tests/static-range.test.mjs
node tests/static-range.cjs
node tests/render-submissions.cjs > submissions.json
```

To compare another build, serve it separately and point `RIDE_URL` at its local origin when running the same [profiling script](../tests/render-submissions.cjs). Keep the browser version, camera positions, assets and map revision fixed. Changing any of them may affect the counters.

The profiling script uses Chromium, a seeded random generator and explicit 50 ms steps. It suppresses low-level GPU draws while Three.js performs its normal visibility and draw selection. The tests cover index integrity, changing camera headings, independent shadow selection and transparent ordering. The measurements do not establish a frame rate, startup time, battery benefit or visual equivalence on a physical phone.

The separate [WebGL test](../tests/static-range.cjs) renders 1,600 packed boxes with directional shadows in Chromium using SwiftShader. All six 150 × 200 pixel buffers matched the unmodified mesh byte for byte. This synthetic scene checks the real draw path and does not prove whole-city pixel equivalence.

## Combined build

The final game at `2cc4605` matched the horizontal camera locations of all 20 samples. The combined results include changed station geometry, parking, scenery and terrain edges. Use the isolated measurements above when attributing the savings to range selection.

| Nine street views combined | Submitted triangles | Included shadow triangles | Calls | Triangle reduction vs. `b260c4f` |
| --- | ---: | ---: | ---: | ---: |
| Touch | 42,738,976 | 9,831,038 | 6,709 | 40.56% |
| Desktop | 81,626,309 | 16,584,260 | 9,611 | 23.73% |

The combined aerial samples submitted 9,179,323 triangles in 766 calls on touch and 14,485,383 in 1,417 calls on desktop. These counters describe submitted work. The comparison does not measure actual phone FPS.

## Compact rendering and adaptive resolution

The same 20 camera locations were sampled on the original site at `34a1759`, the first compact build at `b32e578`, and the optimized compact renderer at `a1f1731`. The two compact builds used compact settings on both viewports. The original used its touch and desktop defaults. Each street row sums nine views including shadow passes.

| Submitted work | Original | First compact build | Optimized compact | Reduction from first compact |
| --- | ---: | ---: | ---: | ---: |
| Touch street triangles | 58,663,764 | 18,193,347 | 14,680,605 | 19.3% |
| Desktop street triangles | 112,425,558 | 21,473,721 | 17,675,641 | 17.7% |
| Touch street draw calls | 5,688 | 2,993 | 2,901 | 3.1% |
| Desktop street draw calls | 9,327 | 4,281 | 4,185 | 2.2% |
| Touch aerial triangles | 13,943,069 | 1,963,936 | 1,803,125 | 8.2% |
| Desktop aerial triangles | 21,623,725 | 2,496,467 | 2,335,656 | 6.4% |

The renderer shares unit boxes across repeated trim, skips distant small architectural elements, and keeps the original index buffers for curved landmark parts. Compact mode uses the built-in vehicle models and skips several post-processing passes. The historical full-detail and compact views have different visual detail.

Use the current `tests/render-submissions.cjs` against each checkout. Set `RIDE_URL` to the local server URL, adding `?quality=compact` to select compact mode explicitly on a high-memory desktop. These measurements used Chromium with SwiftShader, accelerated 2D canvas disabled, a device scale factor of 1 and the fixed clock described above. Suppressing the actual draws keeps the counts reproducible. Frame time and memory consumption require separate measurements on the target device.

## Manual ride and compact rendering

Comparison with the previously published build at `52c32f6`. The same nine street positions were sampled in each viewport, with a separate aerial view. These are Three.js submission counts. The benchmark suppresses GPU draws and cannot measure frame rate.

| Work submitted | Previous compact | Manual compact | Reduction |
| --- | ---: | ---: | ---: |
| Phone street triangles | 14,680,605 | 6,408,546 | 56.3% |
| Phone street shadow triangles | 3,894,724 | 1,369,033 | 64.8% |
| Phone street draw calls | 2,901 | 2,784 | 4.0% |
| Phone aerial triangles | 1,803,125 | 1,588,984 | 11.9% |
| Desktop street triangles | 17,675,641 | 10,248,366 | 42.0% |
| Desktop street shadow triangles | 3,894,724 | 1,426,135 | 63.4% |
| Desktop street draw calls | 4,185 | 4,157 | 0.7% |
| Desktop aerial triangles | 2,335,656 | 2,276,982 | 2.5% |

The terrain tiles share vertex and index buffers. Each tile selects visible triangle ranges independently. The skyline uses instanced blocks in 2.5 km cells, with bounds that include the shader displacement. Compact traffic shares a car body across paint variants. The simulation continues for people outside the view, while drawing skips distant figures outside the camera and its shadow margin.

In the default compact view the twelve texture files total 482,355 bytes, down from 2,522,366 bytes. The nine downsampled JPEGs account for 101,379 bytes. The three garden images are unchanged. These totals exclude JavaScript, map data and fonts.

## Continuous grid traversal

On the current estate the [range selector](../static-range.js) sorts opaque batches of 2,000 triangles or more along a Hilbert curve. Every step between bins now crosses a shared edge, including the steps between terrain tiles. The 256-byte lookup is built once. Triangle winding, transparent order, range limits and camera and sun tests are unchanged. A gap of at least 4,000 invisible triangles still permits a separate draw.

This comparison used the same game files and changed only the traversal from the Morton order at 36c8763. Chromium used compact at 390 × 844 and full at 1200 × 720, seed 66, five 50 ms ticks per stop, one refreshed shadow pass and suppressed low-level draws. The camera columns give east, south, heading, pitch, vertical field, eye height and optional time preset 2 for night. Counts include shadows.

| Camera | Compact before | Compact after | Full before | Full after |
| --- | ---: | ---: | ---: | ---: |
| 141.5,245,5,-4,67,1.75 | 1,830,617 | 1,786,379 | 7,457,479 | 7,347,325 |
| 174,-40.2,359,19,64,1.89 | 1,361,322 | 1,312,693 | 7,113,746 | 7,253,882 |
| 519,-493,0,-8,52,2.1 | 595,107 | 585,704 | 2,527,208 | 2,536,577 |
| -382,474,101,-9,70,2.24 | 1,197,526 | 1,159,363 | 6,346,187 | 6,282,760 |
| 307.65,-135,0,2,67,1.68 | 1,151,800 | 1,093,097 | 5,863,120 | 5,868,317 |
| 590,-897,41,30,71,1.7,2 | 380,828 | 384,869 | 1,801,316 | 1,799,945 |
| 409,383,0,-2,70,2 | 1,538,924 | 1,471,684 | 7,863,144 | 7,839,054 |
| -398,-808,255,-6,73,2.15 | 629,720 | 610,524 | 3,278,451 | 3,237,594 |
| -1106.68,354.7,113,31,47,1.21 | 610,438 | 611,575 | 2,035,392 | 2,025,787 |
| 550,846,345,-2,71,1.7 | 2,384,621 | 2,312,689 | 9,895,143 | 9,842,086 |
| 277,872,2,-7,72,2.5 | 2,476,907 | 2,423,196 | 9,966,879 | 9,922,631 |
| 1475.7,-35.7,270,0,68,1.8 | 2,435,084 | 2,418,237 | 10,503,064 | 10,492,759 |
| Total | 16,592,894 | 16,170,010 | 74,651,129 | 74,448,717 |

Compact dropped 2.55% in submitted triangles and went from 7,160 to 7,158 calls. Full dropped 0.27% and went from 16,368 to 16,331 calls. Results vary with direction. The full 六街 view added 140,136 triangles and saved 19 calls. A smaller gap threshold increased draw calls in both profiles and was discarded. These counters cannot establish frame rate on a phone.

The [grid test](../tests/static-range.test.mjs) checks continuity across all 256 bins, tile boundaries and independent shadows. The [synthetic WebGL comparison](../tests/static-range.cjs) matched the reference pixels on all six headings. That scene cannot rule out changes to coplanar surfaces elsewhere.

## Gate lights on the western streets

The small luminous pieces on the 康怡居 entrances, 祈福大道 gate and 青怡六街 use the shared `kyGlobe` material. These include the porch light faces and gate bulbs. The standard street camera now keeps those batches out to 390 m in compact and 610 m in full, the same as the existing small ironwork. A narrow lens extends the range. The sky view, shadow pass, gates, structures and larger street lights retain their previous treatment.

[Look west on 241](../index.html#survey/1241.4/232/270/0/67/1.9). With the same lens and a refreshed shadow pass, the lamp batches in desktop Chromium at 1376 × 820 fell from 125,772 to 792 triangles. In touch WebKit at 540 × 960 they fell from 25,126 to 792. The day and night counts agreed. These figures isolate the bulb material before enabling [ridge occlusion](terrain-ridge-view.md). They measure submissions at this camera. The other four comparison views included the Banshan sign, lake canopies and road 14, where no bulb batches were removed, and the water club, where full fell from 8,458 to 792.

Run `node --test tests/static-range.test.mjs` to check return on approach, zoom, overhead and shadow passes.

## Close architectural trim

The existing 125 m [detail tiles](../detail.js) include railings, panels and other close architectural details. For opaque meshes with at least 1,000 triangles, [trimRange](../static-range.js) checks the box around the whole tile. From 2,000 triangles up, it also groups the 16 × 16 Hilbert grid into 8 × 8 bins by dropping the low two bits of the index. All three triangle corners contribute to the bounds. This adds CPU work and up to 64 bin bounds per eligible mesh. The renderer can release its uploaded arrays. No trim acts as an occluding wall.

For tiles with at least 100 instanced boxes, the renderer can skip the whole batch by setting its instance count to zero. It restores the count after the pass and leaves the shared box geometry alone. The main camera and shadow camera select their own ranges. [Storage tests](../tests/static-storage.test.mjs) exercise opposing camera directions after upload and boxes shared by multiple tiles.

Serve the unbundled checkout locally, set `RIDE_URL` and `CHROMIUM_PATH`, then run [node tests/trim-range.cjs](../tests/trim-range.cjs). Each pair uses one simulation state, one set of uploaded buffers and the same index order. Both renders refresh the shadows. Only the trim visibility callbacks change. This isolates selection from any effect of reordering triangles at construction.

| Profile, 16 views each | Triangles disabled | Triangles enabled | Reduction | Draw calls disabled → enabled |
| --- | ---: | ---: | ---: | ---: |
| Chromium 1376 × 820, full | 77,101,036 | 72,589,848 | 5.85% | 18,908 → 18,764 |
| Touch WebKit 540 × 960, compact | 18,548,803 | 18,020,189 | 2.85% | 8,742 → 8,713 |

All 32 pairs matched byte for byte in RGBA with no WebGL errors. Individual views can vary in draw calls. These totals measure submitted geometry. Frame time and device memory were not measured.

## Wall tests for large street views

An opaque building may hide several parts of a [static batch](../static-range.js). For each side of its projected outline, [batchWalls](../wall-view.js) checks the corner of the batch farthest *inside* that side. If even this corner falls outside, the wall cannot hide anything in that batch. Remaining walls still get the full five-plane test for every candidate range. The temporary list is reused. This applies to full-profile batches with at least 24 ranges and over 4,000 triangles. Compact, close trim, terrain and shadow passes retain the direct check. The extra filtering showed no consistent benefit in portrait WebKit.

The table measures CPU time for the range callbacks in desktop Chromium at 1032 × 632. Each comparison used the same loaded meshes and camera, alternating the two selectors in runs of 100 small yaw steps. Values are medians after warm-up in milliseconds per selection pass. They exclude GPU time and other frame work.

| Looking along the street | Before | After |
| --- | ---: | ---: |
| [A区 west](../index.html#survey/928/-167.73/270/-6/66/2.37) | 1.313 | 1.065 |
| [Tianhu west](../index.html#survey/1241.4/232/270/-5/66/2.37) | 1.224 | 0.805 |
| [B区 east](../index.html#survey/692/-85/89/-5/66/2.37) | 0.462 | 0.388 |
| [Mall approach](../index.html#survey/833/-749/263/-6/66/2.37) | 0.823 | 0.694 |

The [wall tests](../tests/wall-view.test.mjs) compare direct and filtered decisions at the centres and corners of 897 boxes. For the four views above, paired renders with fresh shadows also matched every pixel, triangle count and draw count in Chromium and 390 × 844 touch WebKit. The mall comparison used night lighting.

## Looking across 祈福湖 from 环湖南路

The [low road survey](../index.html#survey/590.28/823.28/315/-3/67/1.7) looks along the basin and across the water. The lake reflection samples existing scene depth. The large triangle count in the steady daylight frame was predominantly from the main view. Here are the full frame counters with cached shadows, including the three walkers, compared with commit `5183256`.

| Browser | Before | After | Reduction | Draw calls |
| --- | ---: | ---: | ---: | ---: |
| Chromium 1060 × 642 | 9,248,112 | 7,872,388 | 14.88% | 1,958 → 1,919 |
| Touch WebKit 390 × 844 | 1,710,163 | 1,479,801 | 13.47% | 718 → 692 |

* The [low camera selector](orbit-instances.md) removes off-screen instances while retaining shadow casters. The separate same-frame comparison matched all pixels with fresh and cached shadows.
* The [fixture builder](../landmarks.js) sends small opaque cylinders, spheres and bars to the same 125 m tiles as window trim. These tiles follow the existing 230 m desktop or 100 m compact range, extended for zoom. The test uses the wider end of a tapered post and the larger axis of a scaled ball. Each fixture stays intact. A distant small fitting can disappear with the rest of its tile. Larger supports, lit materials and custom imported geometry keep their previous behaviour.
* Four additional materials use the existing [detail range](../static-range.js) of 610 m on desktop and 390 m on compact streets. These cover cloth, two types of ironwork and the Hongfu interior. Shadow passes retain the geometry. A trial applying the same limit to general railings changed the lake image, so those keep their full reach.

For the combined check, open the survey at the two sizes above with reduced motion and pause the normal frame loop. Tick 12 times at 50 ms, render, then repeat and capture the canvas. The two mobile PNGs matched in every decoded channel. Nine desktop pixels differed out of 680,520, with a maximum channel change of 8 on a scale of 255. This comparison covers one view. The counters measure submitted work and do not predict frame rate on a phone.

The [repeatable nine-stop benchmark](../tests/render-submissions.cjs) uses Chromium on both profiles with WebGL draws suppressed. It checks the same positions in both builds and includes fresh shadows. The figures below exclude the opening aerial view. All nine street views submitted fewer triangles in each profile. The mall added one call in each profile and the hospital added one desktop call.

| Profile | Before | After | Reduction | Draw calls |
| --- | ---: | ---: | ---: | ---: |
| Full | 86,280,919 | 82,645,397 | 4.21% | 12,544 → 12,516 |
| Compact | 27,615,988 | 26,084,299 | 5.55% | 6,303 → 6,281 |
