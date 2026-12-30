# Street rendering checks

The [compact renderer](../static-range.js) limits individual leaves, grass blades and sprays to 255 m and selected small fittings to 390 m in street views. The distance is measured to the closest point of a group’s bounding box. A narrow lens extends the range. Overview, structural surfaces, the main canopy and shadow passes keep their existing ranges. Empty draws are skipped. Approaching, turning back or zooming in can select the same GPU buffers again.

## First comparison

In Chromium with compact graphics at 1032 × 632, I loaded the same scene with and without the new range selector. The camera lens, seed and simulation steps were held fixed. Each measurement includes a shadow refresh. Counts vary with the visible vehicles and plants.

| View | Draw calls before → after | Triangles before → after |
| --- | ---: | ---: |
| [Lake entrance, north](../index.html#survey/277/872/2/-7/72/2.5) | 1,764 → 1,700 | 5,484,078 → 4,878,314 |
| [School plaza, north](../index.html#survey/307.65/-135/0/2/67/1.68) | 1,050 → 986 | 2,929,475 → 2,513,627 |
| [青怡居](../index.html#survey/-338/-255/116/-3/65/1.9) | 1,238 → 1,176 | 3,802,624 → 3,576,750 |
| [缤纷汇, looking up](../index.html#survey/405/-689/9/41/66/26) | 250 → 155 | 340,976 → 340,976 |

The exported JPEGs matched at the entrance and plaza. Across eight distinct poses, the largest image difference affected 628 of 652,224 pixels. Changes in a small part of a scene can affect a whole JPEG block. This comparison does not measure frame rates on hardware. The [range tests](../tests/static-range.test.mjs) exercise a return visit and a change of lens. The [browser check](../tests/static-range.cjs) compares six WebGL frames including shadows.

## Looking past the first row of buildings

[Wall selection](../wall-view.js) now considers opaque panels out to 190 m perpendicular distance. A short list of up to 14 panels favours the centre of the view. A single real panel still has to conceal the **entire** bounding box. A sliver above or beside it keeps the group visible. Looking around a corner builds a new list. The [tests](../tests/wall-view.test.mjs) include a facade 156 m away, clearance at each edge and a return visit.

These measurements compare the same second-pass scenery with the old and new wall selection. The added scenery accounts for small differences from the previous table.

| Compact street view | Draw calls before → after | Triangles before → after |
| --- | ---: | ---: |
| Lake entrance, north | 1,705 → 1,666 | 4,881,640 → 4,438,983 |
| 青怡居 | 1,176 → 1,175 | 3,578,026 → 3,041,083 |
| School plaza | 991 → 978 | 2,513,687 → 2,450,720 |
| East of the lake, looking north | 1,431 → 1,432 | 3,695,335 → 3,649,595 |

All eight JPEG comparisons matched. A split draw may trade an extra call for a large gap in the index buffer. In a separate Chromium timing check over five camera poses, median panel selection stayed below 0.01 ms and testing 2,649 scene boxes took up to 0.104 ms per pass on the development Mac. With 20 panels the same test reached 0.193 ms. These are isolated CPU timings, not device frame rates.

## East to west across the estate

In compact street views the [range selector](../static-range.js) now limits four ground finishes to 800 m at a normal lens setting. These are kerbs, hedges, paving and lane surfaces. Zoom extends visibility. Elevated views and shadow passes retain their ranges. The [compact builder](../compact-blocks.js) also checks the base of each shared wall against the two ends and midpoint of the terrain profile. A wall is redundant only where its exact reverse spans the full height. This removed 438 repeated quads and brought the compact frontage fixture from 350,981 to 349,229 vertices with the new [villa bays](hupan.md#four-gardens-north-of-the-east-crossing) in place. The budget stays at 350,000.

The comparison used a fixed seed, Chromium at 1032 × 632, a refreshed shadow map and the same scenery in each pair. The near plane follows the game's street and elevated camera rules. Values include the whole frame.

| Looking west from local metres | Draw calls before → after | Triangles before → after |
| --- | ---: | ---: |
| [1321, 190](../index.html#survey/1321/190/270/0/68/1.8) | 1,848 → 1,741 | 5,357,304 → 3,856,254 |
| [1475.7, −35.7](../index.html#survey/1475.7/-35.7/270/0/68/1.8) | 1,904 → 1,796 | 5,999,833 → 4,306,958 |
| [1346, −455.6](../index.html#survey/1346/-455.6/270/0/68/1.8) | 1,818 → 1,723 | 5,708,015 → 4,126,805 |
| [1488.7, 461.8](../index.html#survey/1488.7/461.8/270/0/68/1.8) | 1,759 → 1,645 | 5,078,620 → 3,528,837 |

Seventeen of 18 PNG comparisons matched exactly, including all four above. The [western hill](../index.html#survey/-1131.6/814.2/64/-6/67/1.85) differed at two pixels out of 652,224. The lake entrance fell from 4,442,587 to 3,488,458 triangles. The school plaza fell from 2,450,925 to 2,259,953. Distant streets seen across the estate still cost several million triangles. These counters do not predict frames per second on a phone.

## The view through the garden gates

The 迎风阁 grille has open ironwork. The camera can see through the garden towards the next row of towers. The renderer now fills spare slots in the existing 14-wall list with narrower or more distant opaque walls from the same grid search, up to 270 m away. The original near walls keep priority. A group is skipped only when a single opaque panel hides its entire bounding box. The [wall tests](../tests/wall-view.test.mjs) cover an exposed edge, a group in front of the wall, a camera turn and a full list of nearer walls.

With a fixed camera, seed and shadow refresh, all 24 compact Chromium frame pairs at 1032 × 632 had identical RGB pixels. Seven views submitted fewer triangles. The other 17 were unchanged. A split draw can add a few calls. Here are the counts from a separate compact WebKit run at 624 × 832 on the same scenery, changing only the wall selection.

| View | Draw calls before → after | Triangles before → after |
| --- | ---: | ---: |
| [East through the gold grille](../index.html#survey/-1105/372.4/89/0/39/1.57) | 648 → 648 | 2,155,114 → 2,141,669 |
| [Turn towards the pool](../index.html#survey/-1105/372.4/74/0/39/1.57) | 935 → 936 | 2,542,187 → 2,478,550 |
| [Across the zebra](../index.html#survey/-1117/334.6/90/-2/65/1.82) | 1,041 → 1,045 | 3,057,287 → 2,936,906 |
| [Palms and roofs](../index.html#survey/-1116.3/351.4/89/22/66/1.58) | 996 → 992 | 2,928,402 → 2,902,176 |
| [Lake entrance](../index.html#survey/277/872/2/-7/72/2.5) | 1,312 → 1,307 | 3,011,375 → 2,964,153 |
| [School plaza](../index.html#survey/307.65/-135/0/2/67/1.68) | 648 → 647 | 1,628,437 → 1,616,473 |

These counters include the whole scene. Walking along the pavement gives a different view from looking east through the grille. The crossings still cost millions of triangles on the longer sight lines. Device frame rates remain unmeasured.

### Download check for the three street photos

Using the same Pages packaging and gzip settings as the previous photo pass (6e1f371), the two JavaScript files loaded on startup grew from 2,999,008 to 3,004,410 bytes combined. The packed world stayed at 841,318 bytes compressed. The increase is 5,402 bytes. The mobile WebKit and desktop Chromium checks both opened directly into the 3D world and neither requested the 2D bundle. The figures cover JavaScript and world data only.

## Moving vehicles at the lake and hospital

[Traffic rendering](../instance-view.js) now skips the last consecutive group of cars and buses outside the active view. The camera and sunlight each use their own six planes. The original positions in the instance buffer stay fixed, so the plates, paint and turning wheels still belong to the same vehicles. The test includes a turn back toward a previously hidden car and a vehicle crossing the edge of the frame.

[Browser comparisons](../tests/traffic-range.cjs) switch the optimisation off and on with the simulation held still. Six views cover two points on the northern hospital aisle, the lake gallery, school, 迎风阁 and the office tower. Each frame includes a shadow refresh. All 18 before and after pairs had identical pixel values. The table totals six frames per profile, including the new scenery in both runs.

| Profile | Triangles before | Triangles after | Draw calls saved |
| --- | ---: | ---: | ---: |
| Chromium compact, 1032 × 632 | 9,917,049 | 9,276,591 | 34 |
| WebKit compact, 390 × 844 | 6,222,076 | 5,443,342 | 44 |
| Chromium full, 1032 × 632 | 38,914,460 | 37,092,406 | 97 |

These counts depend on traffic and camera heading. They measure submissions in a browser, with device frame rates still unknown. From the previous photo pass through the gallery, hospital and rendering changes, the gzipped game entry and shared JavaScript grew from 3,004,410 to 3,012,629 bytes. The gzipped world stayed at 841,318 bytes.

## The hillside approach and western gate

After selecting the strong nearby walls, [the renderer](../wall-view.js) now ranks spare candidates by their width across the screen. This favours a broad face over a narrow view of a gable. The same 14-wall cap and five-plane containment tests apply. [Coverage tests](../tests/wall-view.test.mjs) preserve open sightlines above and beside a low wall.

With the same poses and scene inputs, the 19 compact Chromium frame comparisons matched, including a separate paired run for the 月明轩 angle. At [the upper approach](../index.html#survey/739/316/0/1/71/2.05) submissions fell from 1,164 to 1,146 calls and from 1,523,576 to 1,461,935 triangles. Eight compact WebKit comparisons at 624 × 832 also matched visually. Seven were unchanged in cost and the eighth submitted 1,916 more triangles. These counters measure renderer submissions. Physical phone frame rates remain unmeasured.

The later 湖景居 mobile pass restored two court surfaces and five planted seating areas. Across eight local views, the simplified version saved 26,888 submitted triangles in total compared with using the full planting layout. It still adds 3,566–19,858 triangles per view compared with empty grass.

With the [hillside](ridge-court.md), [月明轩](yueming-annex.md), [A区](ac-unmatched.md), [E区](equ-unmatched.md) and [Lake View shop](hujing-shop.md) integrated, the packed app and its common JS chunk grew from 3,012,629 to 3,025,970 bytes gzip relative to eda9960. The compressed world stayed at 841,318 bytes. These totals exclude textures, later downloads and the optional planner. The bundled startup checks loaded the 3D view on desktop and mobile without requesting the planner.

## Selecting nearby objects on the move

The [distance filter](../distance.js) checks a group of 16 consecutive objects against the camera target's range before testing their individual distances. It keeps the original order, including the cutoff when a batch fills. Row order matters because a cap can otherwise change which parked car or tree appears. The aerial view still ranks its parked cars separately.

Run `node tests/estate-bands.cjs` against the local source server with `RIDE_URL` set. The check uses the real scene data from Chromium, including the school, main roundabout, east shore and western villas. It compares both street and orbit selection with a linear scan. The timing columns cover the street selection alone. Each number is a median across nine rounds of 12 positions, with the order of the two implementations alternated.

| Profile | Ordered row comparisons | Extra bounds storage | Linear scan | Grouped scan |
| --- | ---: | ---: | ---: | ---: |
| Compact | 624 | 103,384 bytes | 3.23 ms | 0.50 ms |
| Full | 696 | 142,208 bytes | 5.22 ms | 0.93 ms |

All ordered lists matched. A separate 360 × 780 WebKit check matched all 624 compact comparisons and measured 4.67 ms for the linear scan and 0.50 ms for the grouped scan. Absolute timings vary with machine load. The simulation normally refreshes these bands after 14 m in street mode, and the benchmark excludes the draw calls, GPU uploads and simulation. A physical phone frame rate remains unmeasured.

In the local packed build the gzip total for the app module and its shared chunk rose from 3,025,970 bytes before the roundabout and lake changes to 3,033,280 bytes after them, then to 3,034,853 bytes with the three residential changes and distance filter. The separately downloaded world data stayed at 841,318 bytes compressed. The same vehicle, palm and wall textures serve both profiles.

I also compared five compact Chromium views with the same seed, a forced shadow refresh and a 1032 × 632 canvas. The linear and grouped runs submitted the same number of draws and triangles in every view. The JPEGs matched byte for byte at 湖景一街, the 康怡雅园 apron, the 577 parking row and the school plaza. At the 119 reflecting pool, 305 pixels differed within the rightmost 25 columns, with a largest channel change of 10 out of 255. The cause of this small difference remains undetermined.

## Garden posts and the eastern paths

The compact model reuses a fence corner when the next home ends at the same point with the same normal, texture position, baked colour and lighting control. [The frontage builder](../compact-frontages.js) compares the last 32 vertices in the current buffer. Shorter walls can share a lower corner without sharing the top. [The test](../tests/compact-frontages.test.mjs) compares every triangle corner against an unshared copy, including all four colour channels.

In the full export fixture this took the combined geometry from 349,877 to 347,976 vertices. The compactHome batch kept all 133,920 indices. The savings of 1,901 vertices represent 60,832 bytes of attribute data at 32 bytes per vertex. Actual street batches split at 500 m boundaries and omit the generic shells replaced by site models. The fixture isolates the effect on the shared geometry.

Against c13c48c the compressed startup scripts grew from 3,034,853 to 3,043,040 bytes across the eastern and lakeside passes. The packed world remained 841,318 bytes compressed. Both profiles launched directly into the aerial 3D view. The [eastern walk](../tests/estate-east.cjs) uses normal movement ticks to climb each tower doorstep and the kindergarten stairs. The [street selection comparison](../tests/estate-bands.cjs) matched 624 compact and 696 full samples, using 103,528 and 142,216 bytes respectively. The route check completed all 556 directions per profile on the first attempt.

## Looking across the mall

The 181 m north wall and 239 m east wall exceeded the old 132 m limit. [Wall selection](../wall-view.js) now accepts opaque panels up to 256 m. Consecutive rectangles in one mesh can act as one wall only when their entire shared edge coincides, with identical horizontal direction, length and facing. [Tests](../tests/wall-view.test.mjs) include a slit, an offset and a diagonal view past an edge. The foundation behind the east shop fronts reaches the upper wall. The open arcades retain their cutouts.

The comparison switches between the selector in f5c5b39 and the revised one in a single loaded scene with the same geometry. It fixes the simulation tick, camera and random seed, and refreshes shadows in both draws. The figures include shadow submissions. They measure work sent to WebGL, not frame time. Each pair of PNGs matched byte for byte across 24 poses in each of three configurations, including night, overhead, school and residential views. All 72 checks returned GL error 0.

| Street camera | Browser and profile | Calls before → after | Triangles before → after |
| --- | --- | ---: | ---: |
| [North entrance](../index.html#survey/417.78/-907.48/175/12/55/2.25) | Chromium 1032 × 632 full | 1,619 → 1,197 | 10,700,031 → 2,827,386 |
| North entrance | Chromium compact | 1,082 → 956 | 831,470 → 483,144 |
| North entrance | WebKit 390 × 844 compact | 570 → 450 | 627,785 → 317,304 |
| [East doors](../index.html#survey/600/-748/270/8/68/2) | Chromium full | 1,613 → 1,201 | 10,492,861 → 2,501,820 |
| East doors | Chromium compact | 1,142 → 925 | 2,042,870 → 577,612 |
| East doors | WebKit compact | 473 → 419 | 501,590 → 373,432 |

The 24 poses also include open views where the selector saved no work. The subsequent mobile clock and street plate changes are outside this comparison. Across the combined pass, the two startup scripts grew from 3,049,939 to 3,056,641 gzip bytes (+6,702, about 0.22%). The packed world stayed at 841,318 gzip bytes.

## Distant detail in full mode

At an ordinary street lens the full renderer now stops drawing individual sprays and leaves after 510 m, small fittings after 610 m, and kerb, lane, paving and hedge finishes after 1,050 m. The camera can still see structural walls, roofs, tree crowns, roads and the terrain beyond them. The range increases when zoomed in. Aerial and sun views retain their previous reach. The compact distances are unchanged.

Run `RANGE=ground node tests/traffic-range.cjs` with Playwright and `RIDE_URL` pointing at the local source server. The harness toggles the range check between two draws in the same frame. It compares every framebuffer channel after refreshing shadows. Without the environment variable the same script still checks moving vehicles.

In Chromium at 1032 × 632 the 18 full-profile cameras submitted 121,785,934 triangles with the filter and 134,565,963 without it. That saved 9.5% of triangles and 778 draw calls in total. No framebuffer channels differed and all WebGL checks returned zero. The view from the lake entrance dropped from 15,623,085 to 12,996,628 triangles and the palm view at 迎风阁 dropped from 14,413,616 to 11,620,913. Frame time on physical devices was not measured.

The tower lights, three boarding areas and full distance changes together added 1,274 compressed bytes to the two startup scripts, for a total of 3,057,915. The packed world remained 841,318 compressed bytes.

## Checking the parking lines and covers

The [street renderer](../static-range.js) keeps parking stripes and drain covers within 780 m on both profiles at ordinary street angles. A trial with a 610 m cutoff changed three colour channel values in the [zoomed western view](../index.html#survey/-478/77/273/0/49/1.69). Extending the range restored that view. The underlying street, crossing stripes, signals, buildings and overhead map keep their previous settings. A narrow field of view extends the range for close inspection.

Run the [frame comparison](../tests/traffic-range.cjs) with `RANGE=markings` and the local game in `RIDE_URL`. In each of thirteen views, the harness holds the simulation and camera still, draws once with the previous ranges and once with the new ones, then checks every RGBA channel. The views include the school, the lake, both sides of 千色园, the new E区 gate, the junction outside the bank and an aerial view. These are sums across those frames with shadow refreshes. They do not measure frame rate on a physical phone.

| Browser and quality | Triangles before | Triangles after | Draw calls saved | Changed channels |
| --- | ---: | ---: | ---: | ---: |
| Chromium compact | 29,734,581 | 29,430,877 | 138 | 0 |
| Chromium full | 97,817,914 | 97,446,276 | 155 | 0 |
| WebKit compact, 390 × 844 | 17,902,963 | 17,790,031 | 62 | 0 |

Use `QUALITY=full` for the second row, or `WEBKIT=1` for the third. The default is compact Chromium. After both batches of street and garden changes, the packed app and shared chunk total 3,063,843 bytes with gzip, up 5,928 bytes from the preceding local build. The world data still takes 841,318 bytes.

## Fine leaves from the drop-off lanes

The [鸿福路 bridge view](../index.html#survey/380/-616.8/266/-9/68/2.5) faces the garden across the estate. A trial at 155 m changed 37 pixels from the full view, five of which changed by more than ten levels in a colour channel. The chosen cutoff is 212 m in full and 170 m in compact for the individual leaves in the garden beds, fine sprays and 千色园 ground litter. The hedge, canopy, buildings and other plant groups keep their ranges. A narrow lens still increases the range. Shadow and overview passes retain all distances.

Run `RANGE=leaves node tests/traffic-range.cjs` on a local source build. Set `QUALITY=full` or `WEBKIT=1` for the other profiles. The check compares 12 matching poses with each profile's original setting, including a zoom and an overview. Each pair uses the same simulation step and refreshes the shadows.

| Profile | Triangles across 12 frames before | After | Draw calls saved | Changed RGBA channels |
| --- | ---: | ---: | ---: | ---: |
| Chromium compact, 1032 × 632 | 31,858,665 | 31,357,576 | 14 | 0 |
| Chromium full, 1032 × 632 | 74,231,125 | 73,580,760 | 16 | 0 |
| Touch WebKit compact, 390 × 844 | 18,572,896 | 18,317,619 | 13 | 0 |

The bridge frame in compact Chromium went from 2,979,832 to 2,792,218 triangles. The narrower phone frame went from 1,133,586 to 1,132,226. The counts measure the geometry submitted in these views. Frame times depend on the device. With the [six district parking changes](estate-coverage.md#angled-and-set-back-spaces) and leaf adjustment together, the app and shared module total 3,125,114 bytes gzipped, up 2,457 bytes. The world remains 841,318 bytes gzipped.

## Directional wall selection on residential streets

The renderer now keeps up to 40 actual wall panels. When there are eight or more, [wall-view.js](../wall-view.js) groups them by horizontal bearing into 32 sectors. Each wall enters every sector between its two ends as seen from the eye. If a box is hidden by a panel, the ray to the centre of the box must also cross the panel. This lets the renderer skip unrelated walls before checking all five planes. A box spanning several sectors still needs to fit wholly behind one wall to disappear. No changes were made to wall meshes, lighting, visibility distance or collision.

The [unit test](../tests/wall-view.test.mjs) compares sector lookup with scanning the full list for 16,384 boxes over eight camera headings. It covers both windings and the sector boundary at positive X. A separate trial that kept only 14 panels after rejecting fully obscured ones missed most of the benefit at the mall and on the school plaza.

Run `RANGE=facades node tests/traffic-range.cjs` with and without `WEBKIT=1`. The reference keeps the first 14 ranked walls. Both renders use the same simulation state and refresh shadows. At 1032 × 632 on desktop Chromium and 390 × 844 on compact WebKit, all 24 comparisons matched in every RGBA channel.

| View | Full triangles before → after | Compact triangles before → after |
| --- | ---: | ---: |
| [青怡居 playground](../index.html#survey/-173.65/-288.85/276/-5/59/1.82) | 3,930,993 → 3,838,313 | 823,913 → 823,481 |
| [迎风阁](../index.html#survey/-1070/335/75/-2/69/1.7) | 8,220,905 → 7,741,500 | 2,017,902 → 2,017,902 |
| [School plaza](../index.html#survey/307.65/-135/0/2/67/1.68) | 4,580,610 → 4,435,847 | 1,000,258 → 985,123 |
| [Mall at night](../index.html?time=night#survey/833/-749/263/-6/66/2.37) | 3,713,533 → 2,434,209 | 720,352 → 632,685 |
| All 12 views | 69,707,142 → 66,849,708 | 14,031,157 → 13,922,847 |

The 12 views saved 170 desktop and 38 compact draw calls in total. All three lake views were unchanged. The sector lists cost some per-frame sorting and storage. These measurements count submitted geometry, not frames per second on a physical phone.
