# Development notes · Main gate to Clifford Lake

For the latest pass see [the 342-route planner and street tests](route-planner.md), [building sources](footprint-sources.md), [station entrances](shiguanglu.md) and [rendering measurements](render-submissions.md). The results below describe the earlier school and lake build at `b260c4f`.

Start from the aerial map and choose **Gate to School**. The first exit takes the rider east. After turning onto 学院路, look for the school on the left. Stop to explore or choose **Continue to lake**. The same bike sets off at sunset. [Setup and controls](../README.md) · [Research methods](city-methods.md) · [Data sources](place-facts.md)

## What changed after the first lake ride

- **Two guided rides.** The 866.21 m morning path follows the centreline of roads 8, 120, 569, 11 and 192 in the current export. The itinerary selects by shared coordinates, street names and travel order. A missing or ambiguous leg hides the morning option. Guidance projects the rider onto the path and looks six metres ahead. Waiting in traffic keeps the remaining distance steady. At the school the onward choice stays available while parked. Moving more than ten metres from the stop dismisses it.
- **School entrance.** A booth crossed the simulated drop-off lane and made the bike jump back to the road. Both gatehouses now clear the approach. The planting pass also moves foliage clear of their roofs. [Tests](../tests/school-gate.test.mjs) sample the loop every 20 cm and include a collision margin. These positions are game corrections.
- **Terraces.** Twenty-two exposed Zone E terrace ends facing 学院路 qualify for recessed arches, trim, guards and planted sills. Those details are illustrative. A deterministic placement rule limits them to the intended street and building type. The meshes share existing materials. [Geometry tests](../tests/frontages.test.mjs) check the selection, shape and budget.
- **Cruise.** At a reversal on streets up to 5.5 m wide, Cruise reduces its speed target to 1.5 m/s and increases available steering until it faces within 45 degrees of the return direction. Manual steering is unchanged. On these streets it projects parked cars onto the road axes, including their overhang. Eight of the 7,641 exported car positions sit within 1.2 m of an eligible narrow road centreline. The runtime omits those placements. The map export is unchanged.
- **Road data.** Five additional shared vertices restore turns onto one-way loops. The overlay now restores 661 nodes across 235 records. All 342 directed pairs of distinct starts have paths. A further 46 single-road groups remain isolated. See [the road audit](cruise-islands.md) before editing the network.
- **Discoveries and building evidence.** Eight place cards have bilingual source notes. The discovery count remains 482. A separate [review map](building-evidence.md) handles 183 conflicting floor counts across 1,772 candidate matches. Neither the evidence table nor any external service is loaded by the game.

## Replay the checks

Use the versions and server setup in [city methods](city-methods.md#running-the-checks). At that revision the 24 Node and 15 Python tests run offline with no OSM XML files. Run the browser scripts separately from the repository root. Run one Chromium session at a time on low-memory machines.

| Check | What to inspect |
| --- | --- |
| `node tests/startup.cjs` | Error handling and retry, both languages, missing optional assets and WebGL availability |
| `node tests/tour.cjs` | Two guided legs, takeover, pause and return, continuing from the same coordinates, independent sunset rides and all 19 Places |
| `node tests/cruise.cjs` | Four reproducible segments, with the initial road selected after the last random turn |
| `node tests/cruise_sweep.cjs runs.json` | Three rounds across 19 starts, 90 simulated seconds per ride. Save per-ride results and inspect flags. |
| `node tools/route_audit.mjs routes.html` | Select a pair and check the directed route before and after the junction overlay |
| `python3 -B tools/building_review.py buildings.html` | Inspect conflicting footprints, verify the OSM history links and compare the CSV |

### How to read the measurements

The browser tests use Chromium at a 390 × 844 touch viewport, reduced motion and a seeded random stream. They advance the game clock in 50 ms steps with draw submission disabled. The morning ride took 183.70 simulated seconds. Continuing to the lake took another 144.10 seconds. Two independent sunset rides took 143.95 seconds each. These times exclude waiting at school. They describe this test scenario.

On the four targeted Cruise segments, a negative peak edge distance means the centre of the bike stayed within the mapped pavement. The free-ride sweep counts an off-road sample at the game's existing threshold of 0.4 m beyond the edge. A jump is motion over 1 m in one step. The sweep counts emergency resets independently by instrumenting the local browser response.

| Segment | Road | Worst edge distance | Largest 50 ms step |
| --- | ---: | ---: | ---: |
| Wonderland | 615 | −0.328 m | 0.229 m |
| Kangyi west | 495 | −0.807 m | 0.459 m |
| Kangyi Sixth Street | 496 | −0.266 m | 0.249 m |
| Hospital parking bend | 604 | −0.905 m | 0.246 m |

When a vehicle reversed at the western entrance to the gate roundabout, the previous moving-car collision response always pushed the rider sideways. Two 50 ms steps exceeded one metre. Moving cars and buses now resolve contacts through the closest face of their padded rectangle. A rerun with just the collision change reduced that ride’s largest step from 1.065 m to 0.385 m. The final map also restores the missing entrance so traffic can follow the circle.

On the south side of the lake, an eastbound car began braking only after a turning rider had entered its lane. The bike went 0.48 m beyond the edge at the worst point. Drivers now project lateral separation at the expected meeting time, up to 1.5 seconds ahead. The first Clifford Lake pass followed the same sequence of roads (621, 5, 330, 19) and went from three off-road samples to zero. [Unit tests](../tests/cruise.test.mjs) check a crossing, parallel riding, moving away, and an equivalent turn after rotating the scene.

### Free Cruise across all 19 starts

Every sweep covers 57 rides, or 102,600 samples over 85.5 simulated minutes. The first build below is the earlier improvement branch. It already included 656 restored junctions.

| Build | Off-road time | Jumps over 1 m | Emergency resets | Largest 50 ms step |
| --- | ---: | ---: | ---: | ---: |
| Earlier lake build `1fdfe0c` | 12.30 s | 1 | 1 | 7.000 m |
| School clearance only `bad8ac7` | 7.45 s | 0 | 0 | 0.631 m |
| Combined update `ccb4a53` | 0 s | 0 | 0 | 0.284 m |

All 57 rides finished with Cruise active, covering 24.260 simulated km. The longest stretch with under 1 cm of movement per step was 0.25 s. In 38 of 57 comparisons the sequence of distinct road records encountered differed from the earlier lake build. The seed controls the random stream, but traffic and route choices can diverge after an edit. Use these results to assess coverage and the fixed segments to check specific problems. Passing the sample cannot guarantee every possible free ride.

### Rendering cost

Two matched sunset viewpoints in desktop Chromium with SwiftShader isolated the terrace work. The first view stayed at 694 calls and 316 textures, with submitted triangles rising from 10,134,504 to 10,163,472. The second stayed at 871 calls and 320 textures, rising from 11,619,285 to 11,648,253. This includes multiple passes. The change was under 0.3% in each view. The mobile layout uses different facade variants. Real-device GPU time, memory use and thermal behaviour remain unmeasured.

## Next checks by priority

1. Test cold start, a full turn and the switch to sunset on physical Android and iOS devices. Record device, browser, viewport, time to first control and 95th-percentile frame time. Check Chinese text, reduced motion, label overlap and a second visit with saved discoveries.
2. Expand the sweep across independent traffic seeds and frame steps. Log the longest stop, proximity to moving buses and corners where the near-road query changes streets. Keep the four fixed segments for regression testing.
3. Identify one block per discrepancy group with dated evidence and count podiums separately. Leave unverified floors unchanged. The [subsequent replay](footprint-sources.md) traced the remaining 4,013 records.
4. Audit the era of the bus destination signs. [Guangzhou’s transport notice](https://jtj.gz.gov.cn/zwgg/ywgg/ggjt/gjxldzgg/content/post_11058335.html) says route 312 moved from 祈福新邨总站 to 金山谷花园总站 and added a stop at 地铁市广路站 on 24 October 2026. Keep the illustrated vehicle and current-service information separate until the intended year is settled.
