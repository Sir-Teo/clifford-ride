# 祈福湖 and 景观大道 · Two short crossings

On [the path towards the road](../index.html#survey/536.9/609.7/349/-10/62/1.75), the kerb opens at the end of the railings. [Looking back down from 环湖北路](../index.html#survey/556.3/598/262/-11/62/1.75) shows how the road meets the path. Further south, [景观大道 bends beside the ponds](../index.html#survey/-480.2/1587.3/23/-7/65/1.75).

## What the imagery shows

The [祈福湖](https://www.openstreetmap.org/#map=19/22.95977/113.32822) and [景观大道](https://www.openstreetmap.org/#map=19/22.95112/113.31843) centre lines come from the project's OpenStreetMap data © OpenStreetMap contributors, ODbL. In Esri World Imagery a [narrow strip through the trees](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227773/427189) meets [the larger lakeside road](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227773/427190). The other crossing [passes a fork beside water](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227787/427175) and [continues northeast](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227787/427176). Capture dates are unknown. Trees hide parts of both approaches. Elevations, the landing, kerb opening and shoulder shapes are estimates derived from the game terrain. The images do not establish current public access.

## Changes to the ride

- Road 717 had an 11 cm step at the wooded end and briefly reached a 66% grade 35 m along its centre. A [continuous climb](../crossing-grade.js) now levels out at the junction with path 713 and climbs again to meet road 620. The peak centre grade is 15%. The shoulder extends along 环湖北路 until it meets the terrain. A generated car would have left only 1.1 m from its tail to the centre line. The [parking filter](../parking-clearance.js) removes the car, painted bay and kerb cut together.
- Road 558 had a 24 cm step at the start of its raised section. A wider support follows both bends along 景观大道, including the pavements. Between 26 and 98 m along this road the centre grade stays below 8%.
- [Both graphics modes and the map](../road-surface.js) apply these grades to the original causeways. The water and terrain data, road lengths and route lines stay unchanged.

Run `DENSE_ROADS=1 node --test tests/{crossing-grade,reservoir-grade,road-relief,road-wear,parking-clearance}.test.mjs`. The local checks sample slope and crossfall at 5 cm intervals and probe the actual street triangles at 20 cm intervals along each approach. They also check that the bank edges meet the underlying terrain, the path has a clear entrance and the map restores the same heights. Rider checks covered both directions in both graphics modes.
