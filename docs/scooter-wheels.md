# Rolling scooter wheels

The [Derbi DS-50 scan by Scanamatics](https://sketchfab.com/3d-models/moped-derbi-ds-50-scooter-5e3ba0954ffc4a8f853c86cb7fdaa91b) is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its 9,264 vertices all have the same material tag. The original tyres are welded to the fork and rear bodywork, with flat spots at the floor. Turning those vertices directly would stretch the frame.

I fitted circles in the YZ plane to the exposed tyre outlines after the loader turns the scan to face +Z. The rear mudguard covers much of the upper arc, so the rear fit uses the lower outline. Both radii rounded to 213 mm. The table gives the local wheel centres and the signed correction to add to the ground elevation at each axle. All values are in metres.

| Wheel | X | Y | Z | Radius minus Y |
| --- | ---: | ---: | ---: | ---: |
| Front | 0.003 | 0.1965 | 0.663 | 0.0165 |
| Rear | −0.026 | 0.2305 | −0.581 | −0.0175 |

Only the moving scooter wrapper gets a new index and extended vertex arrays. A cylindrical cut removes the fused wheel faces. Rounded tyres, rims, five spokes, hubs and valves use the fitted centres, measured profiles and neutral swatches from the original texture. The cut approximates the seams around the fork and mudguards. The resulting geometry has 12,040 triangles, up from 10,996. It still renders in one instanced draw per pass. The parked asset and untagged fallback keep their original geometry.

Call `scooterWheels(mesh)` once on a private material and geometry wrapper. Its return value takes the current instance slot and cumulative metres travelled since spawn. Repeating a distance preserves the phase even when visibility changes the slot. Passing zero resets it. Both colour and shadow passes use the same vertex rotation as the moving cars.

Run `node --test tests/scooter-wheels.test.mjs` to check contact height, phase and fallback handling. With a static server on port 8791, run `CHROMIUM_PATH=/usr/bin/chromium node tests/scooter-wheels.cjs` to compare both sides in colour and depth with the lamp shader active. Set `RIDE_URL` to use another server.
