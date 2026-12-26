# Rain at street level

`rainField(scene,touch)` creates one transparent instanced mesh. Call `update(dt,camera,groundY,intensity,night)` after moving the camera. Time is in seconds, the sampled ground elevation is in metres, and the rain strength and night blend run from 0 to 1. Passing zero intensity hides the mesh, skips its draw and freezes its clock. A zero time step keeps drops still while allowing camera movement.

The mesh repeats a seeded 22 m cube in world space. Each drop fades before the edge of the cube, between 6 and 10.8 m from the camera. A separate near fade keeps drops out of the first 85 cm. Looking around or moving the camera changes the projection of the same drops. The wind displacement follows two smooth gusts across the street and one along the other horizontal axis. The derivative of that displacement sets the streak direction.

To limit floating-point drift, all movement repeats after 128 seconds. Each drop falls through 32 to 48 cube heights per cycle, giving speeds from 5.5 to 8.25 m/s. A short simulated exposure varies with drop size. Streaks taper at the ends, narrow at the sides and darken at night.

Desktop submits 6,200 quads, mobile 2,600. A seeded four-float attribute costs 99,200 or 41,600 bytes respectively. Per-frame CPU work updates a few uniforms. The vertex shader handles individual positions. Rain tests scene depth and leaves the depth buffer intact for ambient occlusion. The sampled floor clips the lower edge of each drop. On steep slopes the floor approximation can end drops above downhill ground. Nearby opaque objects cover rain behind them. The effect does not simulate overhead shelter.

## Checks

Run `node --test tests/rain-field.test.mjs` for seed repeatability, draw budget, timing, clock wrap and pause handling. With a static server on port 8791, run `CHROMIUM_PATH=/usr/bin/chromium node tests/rain-field.cjs` to exercise the WebGL shaders without booting the estate. Set `RIDE_URL` for another server or append an output PNG path to save the isolated daylight frame. Both desktop and mobile renders check ground clipping, a close opaque wall, pause stability and night brightness. A single controlled drop checks wind direction and camera parallax.
