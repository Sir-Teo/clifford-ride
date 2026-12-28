# 青怡居 · The ends of 七街, 八街 and 九街

[七街19栋](../index.html#survey/-439.9/-324.9/180/9/55/1.81) · [八街2栋](../index.html#survey/-183/-401.8/0/13/63/1.81) · [九街1栋](../index.html#survey/-183.6/-476.5/180/15/59/1.75) · [七街 from above](../index.html#survey/-244/-340/0/-85/60/62)

## From the private passages

Both modes now show the 58 five-storey entrances on these three streets. The numbered plaques follow the source footprints. The separate low buildings at 七街9栋 and 九街12栋 retain their [lower profiles](qingyi-low.md). The 50 additional compact fronts sit on the existing approach paths. The fitted corners beside 青怡路 retain their individual details.

| Street | Additional west roofs | Additional east roofs | Total doors including earlier work |
| --- | --- | --- | ---: |
| 七街 | 394, 401–404, 434–436 | 412, 421–427 | 19 |
| 八街 | 387–389, 395, 397, 437–439 | 410, 414, 428–433 | 20 |
| 九街 | 390–392, 396, 441–446 | 417, 418, 447–452 | 19 |

[Fang exterior 4](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/e393c506-a2ee-493e-961a-9c102edae629/4000x3000.jpg?t=1) shows the green 7 plate near an exposed side with two pale end piers and equipment recessed between them. The [central 青怡路 survey](qingyi-wings.md) explains the likely match to 七街12栋. Eight outside ends have the same 16-corner outline within the 20 cm registration tolerance, allowing for rotation. On 392, 395, 396 and 397 the fitted recess faces west. On 410, 412, 414 and 417 it faces east. The positions of individual condensers, rails and washing are estimates.

[Fang exterior 5](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/b961d413-f3f2-46f9-a73b-2f056949ac66/4000x3000.jpg?t=1) shows 19, a projecting hood with stepped capitals, lamps and a bowed black railing with bright studs. Several streets have a 19栋. The number alone cannot identify this as 七街19栋. The wider entrance treatment follows the long front of roof 404. The two shorter ends at 八街19栋 and 九街19栋 follow their narrower stair elevations. The date in the Fang URLs is a file date. The photography date is uncertain.

## Roof colours on 七街

Two Esri World Imagery Wayback releases retain distinct surface contrasts. Use the notches as local alignment points because the roof displacement varies with view angle. In each tile north is up.

| View | Observation |
| --- | --- |
| [West 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227760/427177) and [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227760/427177) | Pale northeast area on 20栋 (435) and a pale step back from the south edge of 13栋 (401). |
| [East 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227760/427179) and [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227760/427179) | Opposing pale southwest and blue northeast areas at 8栋 (426). |
| [Near the low deck 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227760/427178) and [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227760/427178) | Light blue-grey on the northwest portion of 7栋 (421). Its outline is less clear in the [live layer](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227760/427178). |

The colours and dimensions are approximate. The views do not establish raised structures, equipment or a use for these areas. The four patterns replace generic rooftop boxes. They add 30 triangles to the existing decks in each mode.

## Checks

Each of the 50 outlines plus a 1.3 m buffer fits inside both 祈福新邨 and 青怡居. The smallest unbuffered clearances are approximately 53 m to the estate boundary and 1.5 m to the district edge at 七街1栋. The tests also check the projecting geometry, both edges of each approach, the lane clearances and both roof elevations. The 50 compact shells use 65,740 fixed triangles and 1,950 fittings. Drawing the same outlines with the detailed returns would take 141,794 and 8,727 respectively.

Run `node --test tests/qingyi-{seventh,wings,first}.test.mjs tests/compact-grounds.test.mjs`. Local ride checks covered the three passages in sections at the centre and ±60 cm, and the 50 approaches at the centre and ±34 cm. Each line was ridden in both directions with moving traffic disabled, 408 passes per graphics mode.
