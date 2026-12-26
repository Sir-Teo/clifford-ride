# Street lighting on Clifford Avenue

At night, look down the avenue from the main gate. The row of light pools continues beyond the four nearest dynamic lights. In daylight, look up at the bracket on either side. The dark housing and pale underside now project over the road.

## Fixing the direction

[The map generator](../tools/prep.py) stores each lamp's angle so the local positive X axis points toward the road. [The old lamp](https://github.com/Sir-Teo/clifford-ride/blob/3440619/models.js) extended in the opposite direction. So did its light. That first pass preserved every pole location. The subsequent parking check moved 11 poles along the kerb, as described below.

[The placement test](../tests/street-lighting.test.mjs) compares each lens with road records up to class 7 using the game's width and nearest-edge query. The number projecting over a road went from **44 of 3,656 to 3,656 of 3,656**. All 61 on Clifford Avenue face inwards. The test measures the simulated pavement. Lamp locations and optics are illustrative.

## Main gate parking

The gateway tower stands 3.4 m east of the midpoint of the parking rows south of it. The original flower bed continued on the tower alignment through the parked cars. Of 164 plant centres, 36 intersected parked vehicles’ padded footprints. The [median layout](../gate-median.js) now tapers the planting into the gap between the parking rows, clearing all 164 plants. Nine double-arm banner poles had also intersected the game’s padded vehicle footprints. The poles on this part of the avenue now follow the median centre.

Separately, 11 ordinary streetlight bases were within the same parking footprints or their 5 cm margin. A placement check shifts those bases in 10 cm increments along the avenue by up to 1.3 m. The lamps still point over the asphalt. No cars were removed. Run `node --test tests/gate-median.test.mjs` for the parking, plant and lens checks. This correction is local to the gate median.

## Lighting at two distances

- [NYC Roam’s street props](https://github.com/alexandriax/nycroam/blob/7f59f4e3e46db508c978166d71c3e44d6f3dc459/src/engine/streetprops.ts#L326-L357) separate the housing and light source. The Clifford model uses the existing metal and luminous batches. Its lens sits below the housing, about 6.5 m above the pavement.
- [The slop-newyork street lighting](https://github.com/mrdoob/slop-newyork/blob/c6426ce6d943a8309edc36e78bcecfc77fe35495/js/street-details.js#L979-L1114) uses a spatial index and fades at the selection boundary. [Clifford’s version](../street-lighting.js) keeps four point lights for nearby vehicles, riders and buildings. It checks 40 m grid cells and fades lights between 62% and 100% of the fifth lens's distance, capped at 34 m. Selection follows the rider independently of the slower scenery refresh.
- The game computes one 2,048 × 1,639 single-channel texture from the lamp positions at startup. An approximate downward beam covers a radius of 9.1 m with a soft edge. This costs about 3.2 MiB of base pixels and 4.3 MiB of GPU storage with mipmaps. The same texture supplies diffuse lighting to roads, lane markings, paths, kerbs and utility covers. Surface colour and wear remain visible. Morning turns off the effect. Sunset uses 35% of the night level.

The texture assumes a locally horizontal road, without shadows from trees, cars or overhangs. It approximates diffuse light. The four nearby sources add local highlights. Physical illuminance and performance on phones remain unmeasured.

Run `node --test tests/street-lighting.test.mjs` to verify the placement, overlap, edges and light selection. With the [browser setup](city-methods.md#running-the-checks), `node tests/street-lighting.cjs` checks rendered colour at the centre, 4 m and 11 m from a lamp across all three lighting settings.
