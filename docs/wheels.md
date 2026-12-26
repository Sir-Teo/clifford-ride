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

Each frame, the signed distance advanced along the car's heading divided by its radius gives the angle change in radians. Positive travel turns the bottom of the wheel towards −Z. Sideways motion and respawns are excluded. The four wheels share one angle, so this approximates travel on turns and slopes. The two bus models tag their own tyres, metal hubs and fasteners for the same rotation. Their measured front and rear offsets are 3.0 and 3.1 m, with 490 mm rolling radii. The arch linings, chassis and mirrors remain stationary relative to the body. Untagged fallback cars keep static wheels.

The moving fleet keeps one [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) per model. The vertex shader rotates positions and normals around the local X axis, and the shadow shader uses the same rotation for positions. Each moving geometry wrapper adds a pair of floats per vertex for the hub coordinates (466,592 bytes over all eight models). Each instance has a sine and cosine pair in an [InstancedBufferAttribute](https://threejs.org/docs/pages/InstancedBufferAttribute.html). Parked cars retain their original geometry and material.

## Verification

Run `node --test tests/wheels.test.mjs` for the hub, travel and fallback checks. With the repository served on port 8791, run `CHROMIUM_PATH=/usr/bin/chromium node tests/wheels.cjs` for isolated WebGL renders. Set `RIDE_URL` to use another server. The test compares both sides of each model with a stationary second instance, checks both brake lamps and submits the colour and depth shaders in one draw each.
