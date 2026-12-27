# Rolling traffic wheels

The eight packed cars in `models/cars.json` use material kind 3 for tyres and rims. At startup `prepareRollingWheels` groups those vertices by the signs of local X and Z. Each wheel turns around the centre of its own bounding box. This matters on the sedan, where the front hubs differ by 17 mm along Z.

The front and rear offsets below are distances in metres from the model origin, averaged across the left and right hubs. The rolling radius is the mean of the four half-heights. The code measures these values from the loaded meshes.

| Car | Front (+Z) | Rear (−Z) | Radius |
| --- | ---: | ---: | ---: |
| sedan | 1.4388 | 1.4108 | 0.3317 |
| suv | 1.4441 | 1.3094 | 0.3790 |
| hatch | 1.2347 | 1.3172 | 0.3185 |
| mpv | 1.5963 | 1.4539 | 0.3415 |
| compact | 1.1187 | 1.2796 | 0.2796 |
| wagon | 1.4322 | 1.3919 | 0.3265 |
| offroad | 1.4113 | 1.2691 | 0.4130 |
| coupe | 1.2495 | 1.2832 | 0.3153 |

Each frame, the signed distance advanced along the car's heading divided by its radius gives the angle change in radians. Positive travel turns the bottom of the wheel towards −Z. Sideways motion and respawns are excluded. The four wheels share one spin angle, so this approximates travel on turns and slopes. The two bus models tag their own tyres, metal hubs and fasteners for the same rotation. Their measured front and rear offsets are 3.0 and 3.1 m, with 490 mm rolling radii. The arch linings, chassis and mirrors remain stationary relative to the body. Untagged fallback cars keep static wheels.

The moving fleet keeps one [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) per model. The vertex shader spins the wheel about its local X axis before steering it about its upright axis. The shadow pass uses the same transform. Each moving geometry wrapper adds three floats per vertex for the hub coordinates. Each instance has one spin sine and cosine pair and the two steering tangents in an [InstancedBufferAttribute](https://threejs.org/docs/pages/InstancedBufferAttribute.html). Parked cars retain their original geometry and material.

## Steering

The [lane curve](../junction-path.js) connects the incoming and outgoing lane positions with a cubic Bézier. Its endpoint tangents follow the carriageways. A car can use 6.5 m of each leg, a bus 9 m. Each curve uses at most half of the road between successive decisions, keeping the two bends separate even on a short connector. Averaging the lane normal over a 7 m span softens abrupt changes in the survey line.

For the [Ackermann steering geometry](https://www.mathworks.com/help/vdynblks/ref/kinematicsteering.html), the rendered change of heading per metre gives a signed curvature k. With wheelbase L and half the front track h, the left and right steering tangents are Lk/(1−hk) and Lk/(1+hk). Both share a turn centre. The arch clearance limits the inner tangent to 0.42 on cars and 0.28 on buses. These limits and the dead-end return paths approximate real manoeuvres. Steering holds in a stopped queue and resets on respawn.

## Verification

Run `node --test tests/wheels.test.mjs tests/traffic-turns.test.mjs` for the hub, travel and fallback checks. With the repository served on port 8791, run `CHROMIUM_PATH=/usr/bin/chromium node tests/wheels.cjs` for isolated WebGL renders. Set `RIDE_URL` to use another server. The test compares both sides of each model with a stationary second instance, checks both brake lamps and submits the colour and depth shaders in one draw each.
