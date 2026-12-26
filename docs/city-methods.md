# Clifford Ride · city methods and verification

The most useful change for this neighbourhood was keeping junctions intact while simplifying roads. A street can look continuous and still be impossible for a virtual rider to turn onto. This work uses three.js, WebGL 2, static files and the existing local coordinate system. No API key or live map request is needed.

## What to borrow from other cities

| Reference | Method | Application here |
| --- | --- | --- |
| [New York scene culling](https://github.com/mrdoob/slop-newyork/blob/c6426ce6d943a8309edc36e78bcecfc77fe35495/js/scene-culling.js) | Split large batches into spatial groups so each camera can reject unseen objects. | Group distant trees in 625 m cells. Keep bounds for the full cell so turning your head cannot hide newly visible trees. Measure the extra draw calls. |
| [NYC Roam road graph](https://github.com/alexandriax/nycroam/blob/7f59f4e3e46db508c978166d71c3e44d6f3dc459/src/engine/population/roadGraph.ts) and [vegetation budgets](https://github.com/alexandriax/nycroam/blob/7f59f4e3e46db508c978166d71c3e44d6f3dc459/src/engine/vegetationLod.ts) | Test street connectivity independently and budget detail by distance. | Use the same road geometry, eligibility and landing queries in Node and the game. Test each start. Use simple silhouettes for distant parked cars. |
| [Living Boston architecture](https://github.com/RealMithrandir/living-boston/blob/a0ba8ba50f7724fda38c9d2cc91703f7df4dee53/ARCHITECTURE.md) | Bake expensive data offline and keep city-specific source records and tests. | Generate an auditable junction file and two avatar packs. Validate both before release. Keep the game independent of the map provider at runtime. |
| [Cesium's NYC buildings](https://cesium.com/blog/2017/05/05/nyc-3dtiles/) and [Boston Planning's citywide model](https://www.bostonplans.org/3d-data-maps/3d-smart-model/citywide-3d-model) | Use a citywide view to examine large areas and manage detail at multiple scales. | Keep the existing neighbourhood map and add a framed lake view. Revisit streamed 3D Tiles if the project expands across Panyu. |

These are design references. The game uses its own geometry, data and implementation. Boston and New York data do not describe Guangzhou.

## Applying those methods to the ride planner

- New York’s visibility work suggested testing the main camera and shadow camera independently. [The rendering experiment](render-submissions.md) reorders static indices once and submits one contiguous range per draw. An isolated A/B comparison holds the camera positions, scene content and viewport constant.
- The road graph now has one implementation shared by the browser and offline checks. A [replay](route-planner.md) tests each ordered pair against actual steering and collisions. A second sweep covers streets missed by the shortest paths.
- Boston’s separation of city data from the runtime is particularly useful here. The [building replay](footprint-sources.md) can depend on pinned geometry software. The game continues to ship static files. The offline review records uncertainty without loading audit tables in WebGL.

## Rebuilding the map overlay

The base export in `data/world.json` at `f91de88` simplified lines individually. For example, [node 13127319913](https://www.openstreetmap.org/node/13127319913) is shared by [绿怡南路](https://www.openstreetmap.org/way/102349243) and [学院路](https://www.openstreetmap.org/way/458294610). One straight section lost the shared vertex, removing the turn. Joining arbitrary lines that cross in a flat map could also connect a bridge to the road below.

1. Obtain local OSM XML extracts with way references, nodes and restriction relations. The original check used these [west](https://api.openstreetmap.org/api/0.6/map?bbox=113.2997,22.9481,113.3230,22.9825) and [east](https://api.openstreetmap.org/api/0.6/map?bbox=113.3230,22.9481,113.3463,22.9825) bounding boxes. Keep the input files locally for repeat checks. The live map changes. For repeated updates use a regional extract and follow the [OSM API usage policy](https://operations.osmfoundation.org/policies/api/).
2. From the project root, run `python3 -B tools/junctions.py west.osm east.osm`. This uses Python 3.9+ and the same road alignment as `tools/places.py`. The generated comments record each recovered node and its pairs of game road indices and source way IDs. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
3. Review the diff. A candidate needs a shared node ID, matching direction, class, ordered retained vertices and endpoints, and alignment within 40 cm of the simplified segment. The source check also compares names, allowing the estate's renamed avenue. It skips ambiguous matches, tagged barriers, selected access restrictions, bridges, tunnels and nonzero layers. It cannot certify public access or cover all turn restrictions.
4. Run the checks below. With a stale base geometry the browser discards the complete overlay and warns in the console. The tests also fail on a mismatch. For a future full export, preserve shared IDs before simplifying each intervening section and retain the source way IDs through the pipeline.

### Measured change from f91de88

The overlay restores **661 unique shared nodes across 235 road records**. The original file and retained coordinates stay intact.

| Check | Original | Updated |
| --- | ---: | ---: |
| Cruise roads, classes 3–7 longer than 8 m | 871 | 871 |
| Connected groups ignoring direction | 283 | 54 |
| Isolated road records | 239 | 46 |
| Roads in the largest group | 431 | 748 |
| Starts in the largest group | 15 of 19 | 19 of 19 |
| Reachable ordered pairs of distinct starts | 196 of 342 | 342 of 342 |
| Shortest directed path from Main gate to Clifford School | 3,832 m | 866 m |
| Unique discovery IDs in the game | 468 | 482 |

Run `node tools/route_audit.mjs ride-routes.html` to generate a standalone interactive map. It uses the same projected starts and graph tests, first with the base roads, then with the restored junctions. Select any pair, reverse it or toggle the paths. A start without a valid road landing prevents generation. The output includes map-derived data under ODbL.

The shortest path from Main gate to Clifford School through the updated graph uses 鸿福路. The restored 绿怡南路 junction is a separate example of the underlying problem. All 342 ordered pairs of distinct starts have a path under stored one-way flags. This measures connectivity between projected starts. Free Cruise chooses turns with heading preferences and randomness. Both the gate-to-school and school-to-lake rides have fixed guidance. None of these distances are real-world cycling directions.

Finds uses a distance of 85 m to a rideable road for ordinary mapped places. That covers the most distant existing ordinary place and preserves all previous IDs. Featured places keep their exceptions. The detection radius still accounts for the nearest road, so a rider can collect a place from the street.

## Performance evidence

Avatar geometry and animation data, including the index, went from 4,720,439 bytes to 1,630,237 on touch devices and 3,541,657 on desktop. These are uncompressed file sizes, excluding texture images. The loader starts avatar requests after the loading screen goes away. Optional asset failures can leave simpler models or neutral textures. Core startup failures offer a retry.

These numbers describe the first performance pass at `1fdfe0c`. The [development notes](development.md) separate the later terrace geometry measurements. The following are single-frame three.js counters for comparable views in Chromium with SwiftShader, reduced motion and a held simulation clock. They include multiple render passes. Each pair is triangles in millions and draw calls. The touch viewport was 390 × 844 and desktop was 1200 × 720.

| View | Original | Updated |
| --- | ---: | ---: |
| Touch map | 12.35 M / 716 | 10.01 M / 767 |
| Touch Clifford Avenue | 13.10 M / 762 | 10.48 M / 786 |
| Desktop map | 16.44 M / 1,329 | 14.62 M / 1,417 |
| Desktop Clifford Avenue | 19.15 M / 1,224 | 16.85 M / 1,263 |

Fewer triangles came with more draw calls. Frame rate, battery use and GPU memory on actual phones remain unmeasured.

## Running the checks

Use Node 22.12+ and Python 3.9+ for these checks. Running the game has no build step.

```sh
node --test tests/*.test.mjs
python3 -B -m unittest discover -s tests
python3 -B tools/pack_people.py --check
```

For browser checks, install [Playwright](https://playwright.dev/docs/library) and its Chromium browser locally. Start `python3 -m http.server 8791 --bind 127.0.0.1` in another terminal. Use `CHROMIUM_PATH` for a local Chromium executable or `RIDE_URL` for another test server.

```sh
node tests/startup.cjs
node tests/tour.cjs
node tests/planner.cjs
node tests/cruise.cjs
node tests/cruise_sweep.cjs cruise-runs.json
```

The startup suite simulates missing assets, map failures, a missing module and disabled WebGL. The tour suite suppresses draw calls and advances the actual simulation in 50 ms steps. It checks takeover, return to guidance, a full morning ride, continuation at sunset, two direct sunset rides, arrival, the lake view, both languages and Cruise from all 19 places. Visually check terrain, shadows, labels, frame pacing and lighting in a normal browser as well.

## Next development priorities

1. **Profile on phones.** Capture a cold start, a map zoom and the same fixed ride on one mid-range Android device and an iPhone. Use [Chrome Performance](https://developer.chrome.com/docs/devtools/performance) and [Spector.js](https://spector.babylonjs.com/) to separate JavaScript, shader compilation, geometry and shadow costs. Measure 95th-percentile frame time before choosing a cell size or shadow budget.
2. **Review the remaining islands.** Check the [remaining 46 isolated roads](cruise-islands.md) in [QGIS](https://docs.qgis.org/3.44/en/docs/training_manual/create_vector_data/topo_editing.html) against source IDs, access and elevations. Leave real separations intact. Add regression examples for confirmed entrances and gates.
3. **Test more rides.** Vary traffic seeds and simulation step sizes on both guided rides. Record the worst waits, collisions and manual takeovers. The planner now computes each direction separately. Extend testing across frame steps and lighting transitions.
4. **Bake more only where profiling supports it.** Try preparing static street furniture or building batches offline if first load is CPU-bound. Keep detailed near objects and simpler shadow geometry where needed. Recheck graphics on the same route after each change.

## Which tools to use next

| Question | Tool to use | Test before committing to a change |
| --- | --- | --- |
| Can the game draw this view with less work? | Keep three.js and WebGL 2. Inspect [BufferGeometry draw ranges](https://threejs.org/docs/pages/BufferGeometry.html) and compare the actual camera and shadow passes in [Spector.js](https://spector.babylonjs.com/). | Capture a fixed street corner, rotate 360°, then repeat at sunset on the same phone. Track total frame time alongside triangle count. |
| Are the exported streets connected in the right places? | Use the game's own [directed graph](../route-graph.js) as the reference for gameplay. Inspect candidate edges in [QGIS](https://docs.qgis.org/3.44/en/docs/training_manual/create_vector_data/topo_editing.html). [OSMnx](https://osmnx.readthedocs.io/en/stable/user-reference.html) is a useful external check for directed network construction and independent shortest paths. | Retain disconnected components when comparing. Align travel modes, shared nodes, access filters and edge weights first. Compare endpoint coordinates as well as path lengths. |
| Do the tower footprints and assigned levels have a traceable origin? | Keep the Python [Shapely replay](footprint-sources.md) pinned and use a separate [source review](floor-review.md). | Match the exported ring exactly. Then identify an approved document for the same phase, block and above-ground floors before changing height. |
| Is a new feature playable offline? | Keep the small [Playwright](https://playwright.dev/docs/library) scenarios for the normal and standalone builds. Compare against a real WebGL capture. | Exercise the modal, both languages, keyboard takeover, a full arrival, missing assets and a stored-progress upgrade. Rerun the route and street sweeps after collision edits. |
| Should the city be streamed? | Keep the single neighbourhood export for now. Evaluate [OGC 3D Tiles](https://www.ogc.org/standards/3DTiles/) for a larger region. | Measure load time, memory, texture upload and stalls at tile boundaries. The moving bike needs surrounding collision data even where the camera is facing away. |
