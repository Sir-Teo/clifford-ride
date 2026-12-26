# Reading traffic on a ride

Look behind a car or a bus as it slows in a queue. At [zebra crossings](pedestrian-crossings.md), the driver also keeps the brake lights on through the final slow approach to a waiting pedestrian. Both rear lights brighten together and stay bright while the driver waits. The lights work in daylight and at night. The original night lights stay on when the brakes release.

## What drivers see

The old check sampled the bike's sideways position at the instant it would pass the centre of a vehicle. Consider a bus travelling at 8 m/s toward a perpendicular crossing 9.6 m ahead. A rider 3 m from the lane centre is crossing at 5 m/s. When the **centre** of the bus arrives after 1.2 seconds, the bike will already be 3 m clear. But the **front** of the padded bus reaches the crossing after just 0.49 seconds. The bike will still be in its path.

[The driver check](../navigation.js) now compares the time between the front and rear bumpers passing the rider with the time the bike occupies the lane. It assumes constant headings and speeds for up to 1.5 seconds. [SUMO's conflict zone calculations](https://sumo.dlr.de/docs/Simulation/Output/SSM_Device.html) use predicted entry and exit times. [CARLA's Traffic Manager](https://carla.readthedocs.io/en/latest/adv_traffic_manager/) checks extended vehicle bounds along a path. The game uses straight-line projections in each driver's local coordinates. A turn, sudden steering input or parking avoidance can invalidate that prediction.

- Drivers also slow down behind a nearly parallel cyclist on the same road when lateral separation is under 3 m. The earlier 1.9 m test allowed a driver to start passing just before a lane narrowed.
- At a crossing, the rider and driver now allow an extra 25 cm ahead of the padded bumper when deciding who should wait. In earlier tests, riders sometimes started crossing a few millimetres inside the nose of a stopped car. A cyclist already crossing in front of the bumper can still finish crossing.
- If both the guide and driver remain stopped for three seconds at an oblique crossing, the driver can pass a waiting rider outside the padded side. This requires a straight stretch long enough for the tail to clear before the next road vertex. Manual riders keep control. Changing the rider’s intent or resuming motion ends the release.
- The physical collision rectangles, rider controls and stopping acceleration are unchanged. All distances are game tuning values.

## What the rider sees

[SUMO's vehicle signals](https://sumo.dlr.de/docs/TraCI/Vehicle_Signaling.html) use deceleration and standing traffic to control the brake lights. Here the signal comes from the driver's target speed. A reduction of more than 0.15 m/s or a target below 0.15 m/s lights the lamps. A quarter-second hold prevents flicker as the driver adjusts speed. A respawn clears the timer.

The [car shader](../assets.js) brightens the existing red rear lens pixels. [Bus materials](../models.js) use the two rounded lamp shapes in the rear texture. Each moving instance carries its own signal, so other vehicles sharing a material can keep rolling. No additional meshes, light sources or draw passes are needed. The fleet now allocates each of eight car models exactly as many times as it occurs in the traffic loop. Rounding every model up left two unused car instances on touch devices and six on desktop with identity transforms at the centre of the map.

## Reproduce the checks

Use the [local test setup](city-methods.md#running-the-checks). Run one browser at a time on machines with limited memory.

```sh
node --test tests/cruise.test.mjs
node tests/brake-lamps.cjs
node tests/planner.cjs
node tests/route_replay.cjs default.json --traffic
RIDE_TRAFFIC_SEED=3101 node tests/route_replay.cjs alternate.json --traffic
RIDE_TRAFFIC_SEED=721 RIDE_STEP_MS=25 node tests/route_replay.cjs shorter.json --traffic
```

[The lamp test](../tests/brake-lamps.cjs) renders two instances of each of eight packed cars, two bus liveries and the fallback car, viewed from the front and rear under both light settings. It switches on one instance's brake signal. The test checks for a measurable red increase in both rear lamps and no corresponding increase on the front or the other vehicle. [The planner test](../tests/planner.cjs) checks the instance count and drives the brake signal through the game's traffic update.

[The route replay](../tests/route_replay.cjs) accepts an integer step from 10 to 50 ms. The default is 50 ms. The stop threshold is 0.2 m/s at every step size. It skips material compilation, drawing and suspension matrices. It still simulates movement, parking avoidance, junction choices and collision response.

- `vehicleContacts` counts collision resolutions, including multiple substeps in the same frame. `contactSeconds` counts each frame with at least one resolution once, multiplied by the step duration.
- `closeSeconds` counts frames ending less than 50 cm from any moving traffic object's padded rectangle, including stopped traffic and overlaps. The distance is Euclidean at corners. This can include harmless parallel travel. It measures proximity, not a crash probability.
- `firstContact` records the frame, road IDs, positions, speeds and headings at the first resolution. The bike position is the candidate point before correction. Headings are in radians. A bike points along (sin h, −cos h) and a vehicle along (sin h, cos h).

Changing a braking decision can change later traffic because the random stream continues across trips. Compare totals over the entire run. Use the [fixed examples](../tests/cruise.test.mjs) to isolate a particular manoeuvre.

## Measurements

All 342 directed pairs arrived in each of three traffic streams before and after the crossing changes. Across 1,026 rides per build, the number with at least one collision resolution went from **40 to 17**. Frames containing contact totalled **41.000 s before and 8.625 s after**. The longest individual stop rose to 3.05 s in the 25 ms run, on Zone E villas → Hillside towers. No run flagged a reset, step over a metre, or a sample 40 cm beyond the edge.

| Traffic stream | Step (ms) | Build | Arrived | Rides with contact | Contact (s) | Within 50 cm (s) | Longest stop (s) | Total time (s) |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| default | 50 | Before | 342 / 342 | 14 | 14.850 | 55.100 | 2.500 | 118127.300 |
| default | 50 | After | 342 / 342 | 4 | 2.400 | 24.250 | 2.300 | 118026.800 |
| 3101 | 50 | Before | 342 / 342 | 13 | 15.000 | 52.900 | 2.750 | 118145.250 |
| 3101 | 50 | After | 342 / 342 | 4 | 1.350 | 27.050 | 2.750 | 118025.950 |
| 721 | 25 | Before | 342 / 342 | 13 | 11.150 | 39.525 | 2.650 | 118116.325 |
| 721 | 25 | After | 342 / 342 | 9 | 4.875 | 23.075 | 3.050 | 118047.825 |

The baseline is `3440619`. The comparison isolates the crossing interval, passing rule and bumper buffer. These runs used a mobile Chromium viewport with 14 cars and four buses. They preceded the separate three-second standstill release and the visual street details. The replay files describe simulated trips, not real traffic or wall-clock performance.

The standstill release has a separate [regression check](../tests/cruise.test.mjs). On 366 synthetic straight-road cases at 16, 25 and 50 ms, the driver cleared a stationary, yielding guide without contact. The test also rejects a release just before a road vertex or while the driver is still turning. The check does not predict lane shifts around parked cars or handle every possible standstill on bends.

The longest contact total in the default updated run was 2.15 s on Hillside towers → Clifford Hotel. The first resolution was against a stopped bus on road 226 while the bike was on road 410. This is a useful case for investigating turning paths and remaining bumper contacts.
