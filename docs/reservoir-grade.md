# 七盏灯水库 · The two southern approaches

[Rounding the west bend](../index.html#survey/-2014/1466/190/-12/66/2) takes the rider from road 173 onto road 163. [Looking southwest on the eastern dam](../index.html#survey/-1621/1462/215/-9/66/2) shows the narrower path, road 145, arriving at the other fork. Both views put the camera 2 metres above the grade.

## Evidence and limits

The [west junction](https://www.openstreetmap.org/#map=19/22.95186/113.30333) and [east junction](https://www.openstreetmap.org/#map=19/22.95185/113.30709) follow the project's road lines © OpenStreetMap contributors, ODbL. In Esri World Imagery the [west turn](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227786/427153) continues onto a [straight crossing across the water](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227786/427154). At the east end a [straight paved strip beside a broad sloping bank](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227785/427159) disappears under [tree cover at the south end](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227786/427159). The imagery establishes the alignments. The junction detail under the trees, elevations, surface finishes, widths and bank angles are estimates. The capture dates are unknown.

## Building the approaches

The 12 m terrain mesh samples the reservoir floor under parts of road 163. The old causeway raised the middle of that road over the water. At each junction the side road climbed several metres in one step when it reached the edge of the fill. The old shoulder also ended 3.6 m below the crest, leaving a gap over the water.

The [height model](../reservoir-grade.js) uses the original 3 m causeway samples along the south bank. At the two forks it ties the approaches to landings near 34.86 m and 33.14 m in game coordinates. The road and path descend gradually towards their inland ends. Overlapping banks use the higher surface. An [unbroken mesh](../causeway-banks.js) follows those heights on a 2 m grid. Where a visible edge would miss the slope by more than 18 cm at its midpoint, both triangles share an extra vertex there. Beyond the shoulders the bank meets the underlying terrain. The compact pavement drops at the inside of the bend so its corner clears the lane.

[The game and the map](../road-surface.js) apply these elevations when loading the original causeway record. The water level, road centre lines, route lengths and source terrain grid stay unchanged.

## Checks

Run `node --test tests/reservoir-grade.test.mjs tests/map-snapshot.test.mjs tests/road-wear.test.mjs`. The checks sample the slopes along and across both forks, compare map and game heights and trace every exposed bank edge to verify it ends below the terrain. They also check the compact kerb budget and sample the lane and path triangles every 20 cm along and 25 cm across each road, in both graphics modes. Chrome checks included both approach views, the returns along road 163 and two views from over the water.
