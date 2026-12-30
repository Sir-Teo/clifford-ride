# Three western homes on 康怡一街

Immediately east of [the louvred building](kangyi-first.md), three stepped roofs have a long elevation facing the boundary rail. Paired balconies occupy the middle of this elevation. The stairs face 康怡一街, through recesses in the opposite wall. The compact renderer restores all three sets of stairs, stepped roofs, angled bays, guard rails and the two balcony stacks. Both profiles use the same six-storey outlines, north entrances, southern iron fence and garden details.

## What the images establish

From west to east the original residential rings are [951](https://www.openstreetmap.org/way/1427835418), [952](https://www.openstreetmap.org/way/1427835419) and [950](https://www.openstreetmap.org/way/1427835417). These are internal source IDs. No visible address plate establishes a unit number. Compare the [aerial in the west](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427176) and its [eastern continuation](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427177) with this [older pass](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227776/427176). Each north recess measures roughly 2.2–2.3 m across and 3.9 m deep. The short gap east of 950 separates the trio from [the longer infill](kangyi-infill.md).

* The [west corner](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705031017287209B&from=PC) shows angled dark window frames and bowed balcony edges immediately beyond the low grille building. The [reverse angle](https://mapsv0.bdimg.com/?qt=pdata&pos=3_6&z=5&sid=09004800011705031017307019B&from=PC) shows the twin hanging fabrics and low foliage. The placement and colours represent this 2017 view.
* The [gap between 951 and 952](https://mapsv0.bdimg.com/?qt=pdata&pos=2_8&z=5&sid=09004800011705031017307019B&from=PC) and its [lower half](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705031017307019B&from=PC) show the narrow return windows and pale condenser trays. The three [upper red ornaments](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=5&sid=09004800011705031017332339B&from=PC) and [moulding below the rails](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705031017332339B&from=PC) are visible from the next camera.
* Farther east a [second hanging cloth](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705031020243379B&from=PC) is visible above a continuous pale plinth, hedge and iron fence. The [view beside the next building](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705031017383349B&from=PC) shows the transition to a lower rail.

The [source records](footprint-sources.json) give four floors for these three outlines. In the clearest two elevations the ground level and five additional window tiers are visible up to the cornice. This supports retaining the six occupied floors already used by the game. Upper branches obscure much of the third elevation. Its height follows the neighboring pair. Appliance positions, hedge heights, the 12 fence bays and the north entrance treatment are estimates. No parking or planting outside the district changed. The avenue retains the existing palms where the cameras show a mixed canopy.

## Access and checks

The fitted entrances use the centres of the three 3.9 m recesses instead of the adjacent balcony bays. The east recess has a slightly skewed back wall. The [test](../tests/kangyi-southern.test.mjs) samples both edges of each 1.88 m walk, both riding lines, the southern wall, planting, three footprint rings and every vertex of the compact batches. On 494 the first southern inlet shifted one 3 m interval west from 28.5 to 25.5 m to clear the first entrance. The spacing is estimated. Street and route lengths remain unchanged.

Compare the [middle approach](../index.html#survey/-401.9/811.5/180/12/70/1.71), [east stair](../index.html#survey/-380.52/815.1/179/6/68/1.71) and [west garden](../index.html#survey/-420/840.2/0/9/65/1.91) in both modes.

## Piers along the two garden fences

[Look toward the screens](../index.html#survey/-223/839/351/8/74/2.2). The two runs have 28 piers. The shoulder remains visible above the wider base. Its buried underside and both enclosed ends of the narrower shaft are omitted, saving 168 triangles across the two runs. The [test](../tests/kangyi-southern.test.mjs) checks the four upright faces of both tiers, their height and width, and the upward shoulder on every pier.

At this view full Chromium went from 6,394,828 to 6,394,796 triangles with 1,933 calls. Compact WebKit went from 452,716 to 452,696 triangles with 502 calls. The JPEG captures matched byte for byte within each profile. The direct line near z = 838 passes through the tree at (−208.2, 838.1). The 61 m walk follows the gap between that tree and the hedge, from (−232, 840.6) to (−171, 839.9).
