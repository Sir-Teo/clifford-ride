# 千色园 · The three arches and tube slide

[View from 绿怡东路](../index.html#survey/107.65/45.25/84/4/62/2.32) · [Look behind the arches](../index.html#survey/111.61/51.81/45/3/73/2.32) · [See the slide exit](../index.html#survey/128.9/53/315/-7/74/2.65)

This play terrace fronts the western side of [千色园](qianse.md). It lies on the garden side of 绿怡东路 at the 绿怡一街 bend. The zebra separates it from the [alphabet terrace](qianse-sun.md). Both are on the internal street network, more than 400 m from the estate boundary.

## Reading the different views

* In the [first view coming round the bend](https://map.baidu.com/@12616648.47,2611314.84,19z#panoid=09004800011705030937382229B&panotype=street&heading=126&pitch=4&l=19&tn=B_NORMAL_MAP), a palm hides much of the right side. The [more direct view](https://map.baidu.com/@12616651.02,2611306.08,19z#panoid=09004800011705030937352199B&panotype=street&heading=84&pitch=6&l=19&tn=B_NORMAL_MAP) shows a green arch on either side of the taller cream one. The [lower tile](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800011705030937352199B&from=PC) also shows the short seat, row of rectangular flags, blue litter bin and tiled entrance steps.
* From [beside the zebra](https://map.baidu.com/@12616655.32,2611298.99,19z#panoid=09004800011705030936532769B&panotype=street&heading=52&pitch=3&l=19&tn=B_NORMAL_MAP), three yellow panels in a thin frame stand at the edge of the raised strip. Their lettering is indistinct. This bearing also reveals a curved ladder and the turquoise guard rails behind the arches.
* [From farther south](https://map.baidu.com/@12616654.48,2611288.93,19z#panoid=09004800011705030936502329B&panotype=street&heading=48&pitch=4&l=19&tn=B_NORMAL_MAP), a cream tube winds past the play frame and turns down into a turquoise sleeve and yellow open exit. Compare the [upper return](https://mapsv0.bdimg.com/?qt=pdata&pos=3_14&z=5&sid=09004800011705030936502329B&from=PC) with the [open end](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030936532769B&from=PC).

## Position and shape estimates

All four Baidu stations are dated 3 May 2017. Projecting bearings of about 127°, 84° and 44° from the first three camera positions puts the centre of the arcade near x117, z45. The rays disagree by roughly one to two metres. The model puts the centre at x117.25, z44.80, about six metres south of its earlier location. The shifted west entrance meets the existing pavement at z44.10. The 26.794 m terrace datum, higher northern stair flight and adjacent crossing stay in place.

The two side views place the yellow end around x126, z50. The model uses x125.18, z50.58. A single turn around a central support connects the visible portions of tube. Part of that turn is hidden. The radius, diameters, support brackets, stepped platforms, shape of the back edge, precise heights and the width of the surrounding clear strip are estimates. The climbing frame and tubular slide are scenery. The bike can reach both green arches and follow the strip outside the exit.

[Geometry checks](../tests/qianse-slide.test.mjs) cover the five exposed borders, clearance over the terrain, centre seat, two outside portals and the descent and clearance at the lip. The [stair checks](../tests/qianse-play.test.mjs) compare each rendered tread with the wheel surface. Local Chromium checks use three tracks per route in both directions on both graphics settings. They follow the west steps, upper stair, two green portals, four edge runs and adjoining alphabet stair. Offsets narrow from ±0.69 m at the entrances to ±0.18 m on the short strip beyond the yellow exit. All 108 terrace and 72 nearby street runs finished on their first attempt.

## The steps from 绿怡东路

[Look up the steps](../index.html#survey/108.25/44.55/91/-6/69/1.64). Two adjoining tiles of the 3 May 2017 panorama show the [flags beside the seat](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030937352199B&from=PC) and [the stair and hooded bin](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030937352199B&from=PC). The pale mark on the bin is visible but unreadable. The riser joints suggest a single course across each face. The model fits sixteen tiles across the existing width and two courses across each tread. The exact count, the bottom return behind the car and the colour under the canopy are estimates.

The palms outside the terrace now start at ground level. The six flags now share the paving batch and the step surfaces reuse the garden tile texture. The [geometry test](../tests/qianse-play.test.mjs) checks the three treads and four vertical faces against the old walking heights. Chromium and touch WebKit each completed the [23 m out and back](../tests/luyi-arches-walk.cjs) through the green arch in 100 steps, with a maximum change of 16.13 cm and no WebGL errors.

## Yellow slide exit

[Look back towards the tube](../index.html#survey/127.59/52.12/313/-11/49/1.18). The [side view beside the zebra](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030936532769B&from=PC) shows a high yellow side continuing to the end. The [upper return](https://mapsv0.bdimg.com/?qt=pdata&pos=3_14&z=5&sid=09004800011705030936502329B&from=PC) and the [adjacent strip below it](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800011705030936502329B&from=PC) show the turquoise sleeve behind the opening. A trunk obscures the centre. The model estimates a 30 cm outer edge at the lip and keeps the lowest point about 4.5 cm above the play surface. The collision footprint stays fixed.

Each coloured section now shares rings. The short straight reaches use fewer rings, and the end faces have separate normals to keep the light even around the lip. The tube mesh falls from 3,724 vertices and 3,920 triangles to 2,261 vertices and 3,596 triangles. The module grew by 338 bytes with gzip -9. The [slide tests](../tests/qianse-slide.test.mjs) check the rise on both sides, the closed ends of the yellow shell and clearance on the way past.

Desktop Chromium and compact touch WebKit completed a 71.15 m walk from the west steps through the green arch, around the slide exit and back. The maximum height change was 11.23 cm per tick. Both kept their earlier draw counts for the close side view, 733 and 255 respectively.
