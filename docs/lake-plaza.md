# 祈福湖 · plaza behind the landing

[Ride towards the landing](../index.html#lakeplaza) from the west side of the reflecting pool. Follow either edge of the pool, then turn towards the centre opening beneath the red roof.

## What the aerial shows

[Esri World Imagery at level 19](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427190) shows a pale clearing extending southeast from the square roof to 环湖南路. The jetty, the square and a narrow blue-green feature share an axis. Its long edges run parallel to the jetty and its inland end comes to a point. An open fan of paving faces the road. Lateral branches meet two smaller red roofs behind the trees.

The [plaza model](../lake-plaza.js) measures distances from (562, 795) in the game grid. The southeast axis follows the [pier](../lake-pier.js) back towards the road. The dark inset extends from 10.18 to 28.43 m along this line, with an estimated width of 3.72 m before edging. The earlier rectangular pool stood across this line. The new outline preserves the interpretation of the dark feature as a shallow reflecting pool. Aerial colour alone cannot establish its depth, purpose or current condition.

The pale paving follows the terrain and rises to meet the entire 12.35 m landing edge. An unbroken stone lip surrounds the level water. Collision segments follow the outer edge of that lip. The tree line opens around the two paths and the two doorways. The paving colours, stone courses, side paths under the crowns and planting are estimates. No source tiles are included.

## Checks

Run `node --test tests/lake-plaza.test.mjs tests/lake-recreation.test.mjs tests/lake-view.test.mjs`. The checks cover both routes around the pool, landing height, clearance from the two neighbouring buildings and lake outline, and the join with the ring road pavement. The eye-level comparison is from (587.45, 820.45), looking northwest at 315° with a 50° vertical field of view and a 5° downward tilt.
