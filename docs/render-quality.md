# Temporal blending, culling and the benchmark

`temporal.js` moves the lens by part of a pixel each frame and blends the frames. It replaces 4× multisampling in full mode and adds the only antialiasing compact mode has. `?aa=taa`, `msaa`, `none` or `both` compares them.

`hiz.js` tests the boxes of static batches and planting cells against the last depth picture on the GPU and skips what stayed hidden. Shadows never use it. `?cull=0` turns it off. Above about 50 km/h at 15 frames a second, or 190 km/h at 60, it pauses, because an answer would be out of date.

The governor in `graphics.js` lowers surface work, then the shadow rate, then resolution. `?surface=0..3` and `?scale=0.4..1` hold a value.

Open the ride with `?bench=1` to measure your own device. `tools/bench.cjs` compares two addresses. Figures from a software renderer only compare builds. They say nothing about the speed of a real device.
