# 天湖居 · Three west entrances

From [祈福天湖一街](../index.html#survey/1250/271/105/10/62/2.36), head south and look east at the columns of [1座](../index.html#survey/1252/278/57/7/76/2.44), then the broad paving at [2座](../index.html#survey/1257/306/99/6/62/2.3) and the fanlights at [3座](../index.html#survey/1252/343/108/7/66/2.31). Each building has two visible entrances behind the same portico.

## Ground-level evidence

The Baidu panoramas below date from **2 May 2017**. The building numbers follow the existing map. Their order along the bend, the angle of the first end wall, the gap between the second and third buildings and the intervening driveway locate each pair of doors. Small lettering on the doors is too dark to establish stair or apartment identifiers.

| Tower and record | Camera views along road 241 | What is visible |
| --- | --- | --- |
| 1座 · 1148 | [Northern corner](https://map.baidu.com/@12617888.83,2611072.16,19z#panoid=09004800121705021658279209B&panotype=street&heading=121), [approach](https://map.baidu.com/@12617892.25,2611063.04,19z#panoid=09004800121705021658297719B&panotype=street&heading=115) and [entrance](https://map.baidu.com/@12617896.51,2611050.64,19z#panoid=09004800121705021658323239B&panotype=street&heading=70) | Recessed open sides with square stone supports, white columns on brown bases, a stepped canopy, two glazed doorways and a short flight by the south pavement and a separate doorstep at the arcade. The [higher-resolution frames](horizon-one.md) resolve the dark projections beside the windows into open side panes. |
| 2座 · 1150 | [Driveway](https://map.baidu.com/@12617899.93,2611034.24,19z#panoid=09004800121705021658363039B&panotype=street&heading=133), [front view](https://map.baidu.com/@12617900.78,2611025.27,19z#panoid=09004800121705021658382579B&panotype=street&heading=107) and [reverse](https://map.baidu.com/@12617901.64,2611011.75,19z#panoid=09004800121705021658407999B&panotype=street&heading=67) | A wider paved apron with a dark border, two door openings, pale steps, scooters at either side, a cluster of palms and a glass rail above the canopy. |
| 3座 · 1149 | [Approach](https://map.baidu.com/@12617899.95,2610990.37,19z#panoid=09004800121705021658448149B&panotype=street&heading=121), [close view](https://map.baidu.com/@12617898.23,2610980.81,19z#panoid=09004800121705021658467979B&panotype=street&heading=83) and [southern corner](https://map.baidu.com/@12617897.39,2610971.29,19z#panoid=09004800121705021658488199B&panotype=street&heading=50) | Two sets of brass handles, gridded transoms, a small panel on the central pier, dark nosings, tile joints and stone piers in the adjacent colonnade. |

## Geometry and limits

The [shared portico model](../horizon-west.js) replaces the lowest two ordinary façade bands on the western wall. The same openings, intercom, tiled supports, upper rail, stairs, palm planting, lamps and pavement appear in both graphics modes. The 17 mapped levels and 54.1 m envelope remain unchanged. Photographs support the taller lobby volume but do not settle the number of residential floors. Stair heights and counts adapt to the terrain. The recess depth, grille layout, colours, sign proportions, exact plantings and scooter positions are estimates. The doors are exterior scenery.

The apron edges follow the mapped kerb at 17 cross-sections per building. The main aprons raise the riding surface by 65 mm. Tower 1 has [two further stone approaches](horizon-flagstone.md), one by the garden fork and one behind two grey steps. Their riding heights follow the grade to the outer columns. Collision segments protect the columns and the stairs. The existing [Tianhu entry and pool](shore-evidence.md) and road alignment are unchanged.

The three footprints and new surfaces lie inside both the first estate polygon and the 天湖居 district. The nearest footprint is 61.5 m inside the estate edge. The complete road buffered to its 4.6 m width remains at least 9.4 m inside the estate. The western segment from z 258 to 364 m clears the district edge by 3.6 m or more.

[The geometry checks](../tests/horizon-west.test.mjs) compare the three rings and six doorways, test column and stair clearances, trace the paving and check a combined geometry allowance. The test rides on roads 240 and 241 completed both directions in compact and full graphics without retries with moving traffic disabled.

Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Baidu images remain with their publisher.

## Rings above the 3座 doors

[Look up from the apron](../index.html#survey/1258.8/343.3/102/16/64/1.65). The [2 May 2017 detail above the right door](https://mapsv0.bdimg.com/?qt=pdata&sid=09004800121705021658467979B&pos=3_8&z=5) shows a circular grille crossing the diagonal bars. The [adjacent view](https://mapsv0.bdimg.com/?qt=pdata&sid=09004800121705021658467979B&pos=3_7&z=5) shows part of the corresponding grille to the left. The [southern angle](https://mapsv0.bdimg.com/?qt=pdata&sid=09004800121705021658488199B&pos=1_2&z=4) and [1座 view](https://mapsv0.bdimg.com/?qt=pdata&sid=09004800121705021658323239B&pos=1_2&z=4) resolve pairs of dark lines on the pale porch columns. The model estimates the ring diameter at 1.08 m, with 0.295 m between the paired joints. The 2座 treatment remains unchanged where the same pattern is unconfirmed.

The [portico test](../tests/horizon-west.test.mjs) checks both rings, the column bands and the wall joints. Drawing the small wall joints as flush strips saves 600 triangles over the three western entrances. The rings and paired bands add 128 triangles in the existing materials, for a net saving of 472 in each profile.

The [81.87 m walk](../tests/horizon-west-walk.cjs) from 2座 along road 241 onto the 3座 apron and back to the road passed in Chromium and touch WebKit with a 6.63 cm maximum step and no WebGL errors.
