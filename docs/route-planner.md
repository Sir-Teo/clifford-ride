# Plan a ride through Clifford Estates

Open [Map ride](https://teozeng.dev/clifford-ride/?quality=map) and select two places. This separate map cannot steer the bike. Drag the elevation chart or use the arrow keys on it. The dot follows the selected distance. The chart reads the game terrain at intervals no longer than ten metres. Climb and descent sum positive and negative changes separately. Short, abrupt changes depend on the sample interval and the terrain grid.

The plan covers the nearest rideable stop at each end. A building’s door can be on a different street. For example, the metro stop takes the rider to a nearby lane. [Shiguanglu’s three entrances](shiguanglu.md) have their own mapped locations. Take over with steering or braking, rejoin with **Follow** or continue on your own. The **View on map** action stays available at the destination while parked.

## What to try first

| Route | What to check |
| --- | --- |
| Main gate → Clifford Lake | 1.57 km. Approximately 23 m up and 17 m down. Compare the direct route with continuing through the school on the two preset rides. |
| Lakeview homes → Clifford Avenue | The shortest directed ride at 143.56 m. |
| Hilltop towers → Hillside towers | The longest at 3,547.54 m. Reverse the endpoints to see how one-way streets affect the route. |
| Clifford Hospital → Hilltop towers | Largest estimated ascent at 58.43 m and 11 turns. |
| Mall and towers → Clifford School | A 135.7° turn and a pair of closely spaced turns. |
| Clifford Hospital → Clifford Estates School | Watch for the left fork at about 73 m, even though the underlying street ID stays the same. |

## How the map calculates a route

1. [Place selection](../navigation.js) lands the rider on the simulated network. The planner projects each stop onto the selected road and splits that road at the projection. The [graph](../route-graph.js) shares vertices at decimetre precision after the [junction restoration](city-methods.md). It follows the game's one-way flags.
2. A queue relaxes edges in metres until no shorter path is available. Keep the predecessor and exact road interval for each improvement. The current origin’s shortest paths are reused when changing only the destination. Each of the 342 ordered pairs is computed independently of its reverse.
3. The [elevation chart](../ride-charts.js) reads positions from the selected route. Moving the slider updates the marker and elevation readout.

The travel direction follows the local game data. Access permissions, real traffic, barriers, live construction, turn restrictions and bicycle-specific exceptions are incomplete. These routes are for play only.

## Historical coverage and faults in the former guided build

The 342 shortest paths total **572.670 km**, counting shared sections each time they occur. Only **89 of 871** eligible road records occur in those paths. Merging overlapping intervals separately for each direction gives **46.676 km** on 137 road directions, or 13.2% of the 352.765 km available when both directions of two-way streets count separately. A perfect planned-ride result alone leaves most street geometry untested.

The earlier street sweep placed the bike on each street independently in every allowed direction. It travels between endpoints inset by 4 m, reduced to one fifth of the length on short streets. This covers **340.686 km** over 1,531 runs, including disconnected streets and loops, with no traffic. The sweep tests individual streets. It cannot establish that a rider can reach an isolated street or negotiate every possible turn onto it.

| Street sweep | Flagged directions | Finding |
| --- | ---: | --- |
| Initial | 188 | 176 of the flagged directions lay on records crossing the 30 m boundary strip. The other 12 involved buildings, parked cars or decorative screens. |
| Experimental 2 m boundary | 18 | Four spawns still jumped. One short edge street doubled back along itself. |
| Extended terrain, 1 m inset, adjusted starting positions, steering and screens | 4 | Two directions on the same retraced stub and two bends with parked vehicles. |
| Retraced path handling and angled parking clearance | 0 | All 1,531 arrived. The largest step measured 0.302 m and the largest stop-to-endpoint gap was 4.511 m. |

### Corrections at street level

- The old terrain grid ended 8 m short of the eastern boundary and 4 m short of the southern boundary. The added outer row and column repeat the final elevation samples, preserving the original grid. The bicycle’s playable area now stops 1 m inside the map. The edge stays in the existing distance haze.
- On roads up to 6.5 m wide, the start and steering target measure nearby wall edges on both sides of the centreline. The rider aims for 95 cm clearance when available and the midpoint where the passage narrows further. The wall collider still has a 60 cm radius. This clears several alleys near the northern edge and 钟四工业一路 without deleting building outlines.
- Twenty-five parked car centres overlap the 1.2 m clearance band on Cruise roads. The rotated footprint test removes four more at sharp bends. Four marked bays fail these checks too. The unedited export retains the original positions.
- Two stone screens and their collision faces occupied 蝶舞七街. The screens now stand north of the road at local Z 398.5 m, with the two ornamental basins ending at 397.5 m. These are placement corrections for the game.
- The western edge clipped street 767 to a tiny out-and-back. Both directions had identical starting and ending coordinates. The guide now follows the outgoing arm to the turnaround and uses the bike's heading to recognize the return arm.
- At junctions a driver can see a rider alongside the vehicle even when its nose is already across the rider's path. The bike brakes before entering a crossing vehicle's footprint and finishes crossing when already ahead of the bumper. A driver can continue past a rider beside the body. Vehicle contact resolution remains active.

## What the traffic runs measured

These figures describe the planner build merged in `3440619`. See [traffic and brake lights](traffic.md) for the subsequent comparison at 50 ms and 25 ms, including how long contact lasted.

| Test | Arrivals | Steps | Largest step | Longest stop | Rides with vehicle contact |
| --- | ---: | ---: | ---: | ---: | ---: |
| Static placement | 342 / 342 | 2,359,532 | 0.667 m | 0.05 s | 0 |
| Standard traffic | 342 / 342 | 2,362,546 | 0.750 m | 2.50 s | 14 |
| Alternate traffic, seed 3101 | 342 / 342 | 2,362,905 | 0.667 m | 2.75 s | 13 |
| Individual street directions, static | 1,531 / 1,531 | 1,474,450 | 0.302 m | 1.00 s | 0 |

Every final row had zero forced resets, zero steps over 1 m and zero off-road samples. All planned rides stopped within 2.73 m of the end. There were **27 traffic runs with at least one vehicle contact**. The collision code can push the rider away from a vehicle. Completing a ride says nothing about how close the rider came to traffic. These two traffic streams and one fixed time step cover a small subset of possible encounters.

Earlier replays found several different failure modes. A parked row blocked road 7 in four static rides. Moving buses blocked crossing riders beside their long bodies, then testing a different traffic stream exposed riders braking while already in front of a stopped bus. The [traffic regression tests](../tests/traffic.test.mjs) retain those situations. Future work should measure near misses and contact duration, vary step sizes and include turning vehicles in both directions. The separate free Cruise sweep follows random turns. Its road choices may change after placement changes.

## Check the current map

Use the [test setup](city-methods.md#running-the-checks) with a static server on port 8791 and Playwright Chromium. The HTML atlases can be generated and opened separately.

```sh
node tools/ride_atlas.mjs rides.html
node tests/ride_atlas.cjs rides.html
node tests/map-ride.cjs
```

The browser test opens the map without WebGL, checks controls in both languages and returns to the 3D startup screen.

The street CSV uses zero-based game road indices. Direction 1 follows the source polyline, −1 reverses it. The planned coverage column merges repeated intervals in that direction. The isolated trial distance excludes the two endpoint margins. It is possible to have zero planned pairs and a successful street test. The JSON logs separately record the largest step, worst edge offset, contact resolutions and the longest interval under 1 cm of progress per step. A contact resolution can occur on several substeps of the same encounter.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Terrain uses the project’s Mapzen Terrain Tiles and SRTM grid plus game causeways.

### Historical release checks

The final 57 free Cruise runs covered 24.256 simulated km. Each of the 19 starts ran three times for 90 s with traffic, with no forced reset, step over 1 m or off-road sample. The longest pause measured 2.45 s. The standalone HTML also completed the English night ride to the metro, the takeover and the beginning of the Chinese return ride with networking disabled. Separate WebGL captures show the map, route planner, sunset approach and arrival. The 482 discovery IDs matched the previous order byte for byte. A managed Chromium policy blocked direct navigation to file URLs, so offline checks loaded the complete HTML into an empty tab. Device-specific file handling and saved-game persistence still need checks on physical phones.
