# Daylight on the Lower Elementary walk

[Look up between the tiled columns](../index.html#survey/274.17/-59.8/0/38/57/1.71). In the [graduation film at 03:28.90 and 03:29.48](https://www.bilibili.com/video/BV1w4411K7jb/?t=208), the bright inner wall of a circular opening passes overhead. Two darker fittings separate successive openings. [Photo 1 and the aerial](academy-west.md#the-colonnade-at-eye-level) guide the placement of this walk. The film's railing differs from the planting in the photograph, so the exact stretch of walkway remains uncertain.

The [model](../academy-arcade.js) estimates how the light fades down the opening and across the projecting lip using vertex colours. All ten openings remain clear. The roof panels share two long outside edges. Omitting the hidden faces between panels and behind the ceiling saves 496 triangles in both graphics profiles without another texture. The [geometry checks](../tests/academy-arcade.test.mjs) compare the roof area with the footprint less the ten polygonal openings.

## Shadows across the beams

In the [graduation sequence](https://www.bilibili.com/video/BV1w4411K7jb/?t=209) at 03:29.22, the dark dome hangs against a lighter strip between the two side beams. At 03:29.75 the next opening passes between darker corners above the tiled columns. The [division and event notes](wechat-sources.md#division-and-event-searches) distinguish the Lower Elementary building from the gym and exhibition rooms. The [photo and aerial comparison](academy-west.md#the-colonnade-at-eye-level) remains the basis for the location. The film supplies a lighting reference. The railing and temporary screen do not establish that this is the same bay.

The model estimates a 28% falloff in the underside colour towards the columns and along the top of each vertical face. The effect stays fixed as the sun moves. Each of the 21 crossbeams meets the ceiling and the inner faces of the side beams, so the model can omit the top, both ends and the duplicate underside. The existing lamps, collision boundaries and textures remain unchanged.

In the view linked above, desktop Chromium went from 259,939 to 259,813 triangles at 109 draw calls. Mobile WebKit went from 141,368 to 141,242 at 73 calls. The module grew by 220 bytes under gzip. Walking north from [the south end](../index.html#bike/274.17/-53/0) to Z −122.21 and back covered 138.42 m in both profiles with no lateral drift and a maximum height change of 2.04 cm.
