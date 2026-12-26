# Riding over the rubber strips

On 祈福大道, 学院路 and 福怡路, look for alternating black and yellow modules across the street. At 18 km/h the front and rear tyre sounds should be about 0.3 seconds apart when riding straight across. Sound follows the game's mute control. The browser's reduced motion preference disables the added camera lift and pitch. The bike itself still moves.

## Shape and placement

The original game marked 41 approximate locations. Some straight rows had drifted away from the curved streets. On the western carriageway near local z = 5 m, the old row centre sat 7.4 m off the centre of a 7.6 m-wide road. The clipping rule left only a few modules.

[The placement pass](../speed-humps.js) locates each row on its road, turns it across the local direction of travel and fits whole half-metre modules. It keeps 60 cm or more free on each side for drains and moves rows clear of joining streets and crossing paint. Each strip sits in a straight three-metre section. Heights follow the same triangle diagonal as the road mesh. The 713 modules add 28,520 triangles in the existing kerb batches. They share the street lighting material.

- [China's national standards portal](https://std.samr.gov.cn/hb/search/stdHBDetailed?id=A699784788C2F344E05397BE0A0A8F18) identifies GA/T 487-2020, 橡胶减速丘. [The published draft, section 4](https://hbba.sacinfo.org.cn/portal/download/d86cd9e81e7bc64a469bb15c4008cd85f5c0fc2b270410422259b0fe113ba0fa#page=5) describes alternating colours, curved or trapezoidal profiles and recessed bolt holes.
- [A Guangxi procurement example](https://www.qianlima.com/bid-636538998.html) gives 500 × 350 × 50 mm modules. Those dimensions informed the scale of the model. It uses narrow seams, a segmented curved profile and dark mounting marks.

The game retains the locations as artistic estimates. A [street photograph](bqu-evidence.md) shows a strip near the 福临十一街 sign. A [second photograph](aqu-evidence.md) shows one on 福祥八街. The model adds a short row in each location, bringing the total to 43. The offsets and lengths are estimates.

## Contact and motion

Each bicycle tyre samples a rounded approach to the strip at intervals of up to 7.5 cm between frames. The front wheel follows the steering pivot at the head tube. The rear tracks the frame. Smoothing each wheel separately gives a brief nose-up motion followed by nose-down motion. Crossing a seam between adjacent pieces counts as riding on a single strip. The 1.49 m axle spacing comes from the rendered bicycle.

Street traffic uses front and rear axle samples for the visual rise and tilt of cars and buses. These are visual approximations. Grade, speed, route following and collision detection are unchanged. The rider can still coast over a hump at full speed. The tyre sound is a short synthesized impact. The response has no measured suspension or tyre-pressure calibration.

Run `node --test tests/speed-humps.test.mjs` to check all crown heights against the generated triangles, lateral clearances and tyre timing. The cases include a crossing between frames at 11.5 m/s, angled and reverse crossings, steering lock, rest and relocation.
