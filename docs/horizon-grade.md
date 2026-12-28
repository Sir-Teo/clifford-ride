# 祈福天湖一街 · Road level at the north bend

From the [garden beside 13座](../index.html#survey/1357/239/128/-3/74/2.1), ride southeast to the [red court by 12座](../index.html#survey/1377/260/132/-6/78/2.2) and [blue bin west of 11座](../index.html#survey/1420/283/104/-7/73/2.4). In the previous model, the outer kerb near the red court rose nearly 95 cm above the inner one across a 4.6 m road. In the fitted model the difference there is 4 cm.

## Evidence and limits

The Baidu views of the [two entrances at 13座](https://map.baidu.com/@12618019.85,2611085.54,19z#panoid=09004800121705021703193249B&panotype=street&heading=227), [the start of the turn](https://map.baidu.com/@12618040.3,2611064.09,19z#panoid=09004800121705021703132809B&panotype=street&heading=145) and [the section facing 11座](https://map.baidu.com/@12618073.48,2611045.0,19z#panoid=09004800121705021703052629B&panotype=street&heading=102) date from 2 May 2017. They show a continuous kerb and short pedestrian connections to the [three paired entrances](horizon-bend.md). The horizontal alignment, 4.6 m width and entrance levels come from the existing model. The longitudinal curve and nominal 0.9% crossfall towards the buildings are estimates. The photographs cannot establish exact grades.

Distance below increases southeast from the eastern arm of the roundabout. The changed elevations lie behind the Tianhu checkpoint. Road 240 is outside the 天湖居 district and keeps its original terrain. The transition areas on 241 retain some of the old tilt so that the fitted road meets the unchanged approaches. The short grass bank beside 13座 is still steep.

## Comparison

The table uses the absolute difference in the two edge heights divided by the width. The terrain immediately before this fit includes the five earlier samples beneath the tower entrances.

| Distance along 241 | Location | Prior crossfall | Fitted crossfall |
| --- | --- | ---: | ---: |
| 22 m | Unchanged approach | 15.65% | 15.65% |
| 47 m | Atrium garden | 18.80% | 0.81% |
| 68 m | 13座 | 18.01% | 0.74% |
| 98.41 m | Previous maximum | 20.60% | 0.91% |
| 140 m | By 11座 | 17.28% | 1.38% |
| 167 m | End of main fit | 15.19% | 1.75% |
| 179 m | Eastern transition | 11.70% | 4.93% |
| 194 m | Unchanged continuation | 6.16% | 6.16% |

The [grade tests](../tests/horizon-grade.test.mjs) sample every 2.5 cm from 36 to 179 m. Between 36 and 167 m the peak crossfall falls from 20.60% to 1.75%, and the steepest longitudinal grade at five lateral offsets falls from 13.96% to 12.85%. The road still descends 6.97 m over those 131 m. Crossfall stays under 5% through the next 12 m of transition. The 5% result applies to this section only.

## Construction and verification

[The fit](../horizon-grade.js) interpolates ten heights and tangent slopes with cubic curves. It blends back into the hill over a shorter distance at 13座, preserving the piers and landing. A 1 m triangular grid carries the revised height through the road and adjoining verge. The outer triangles meet the original 12 m grid on its existing planes. Finer polygons on the pedestrian links keep grass below the climbing surfaces.

Of the 5,296 local mesh triangles, 3,943 have a changed height at one or more vertices. Their union measures 1,971.5 m² and lies wholly inside the first estate polygon and the 天湖居 district, clearing the boundaries by 8.21 m and 0.12 m respectively. The others subdivide existing ground on the same plane. The net terrain cost is 5,230 triangles. The map reconstructs the same field using the road points and a single activation flag. The three roof records and all six doorways are unchanged.

Both graphics modes completed roads 240 and 241 in both directions without a retry in the controlled test with moving traffic off. The dense paving check covered all 1,115 prepared roads. The local tests also compare mesh heights to the bike and map samplers, and check the entrance paving where it crosses the finer grid edges.

Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Street photography remains with Baidu.
