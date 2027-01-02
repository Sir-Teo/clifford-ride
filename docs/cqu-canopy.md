# C区 · Trees along 福华街

The [十一街 corner](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/31/ef3c5efb-da45-432e-ba3b-f941bf8f0283/1400x1050.jpg?t=1) shows the trunk beside a low hedge. [Across the street](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/31/74e5cc0a-191c-47f4-bbcc-c221ab844b84/1400x1050.jpg?t=1), small pots hang in groups among the vertical railings. On [二十二街](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/31/6359c264-92ec-4231-9bed-5361df74a054/1400x1050.jpg?t=1), most crowns reach the upper balconies and some stand well above the roof. The [corner photograph](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/31/488d0829-869b-4324-8b28-b52d3855febb/1400x1050.jpg?t=1) also shows flowers and dense clipped hedges. See [the street and roof survey](cqu-evidence.md) for the bearings.

## Comparing streets from above

The [planting table](../cqu-parking.js) uses two Esri World Imagery Wayback releases, [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227758/427189) and [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227758/427189). At zoom 19 the comparison spans columns 427188–427191 and rows 227756–227770. Only aggregate estimates are included here.

For each of the 22 roads in [survey order](../cqu-site.js), I sampled 17 adjoining 10 × 10 m squares centred on the road's midpoint latitude. The west edge follows the slight drift of 福荫路, starting at x = 420 m and shifting east 0.33 m per 100 m south. The west ends of the first terrace roofs suggested registration offsets of about 12 pixels west on 45134 and 4 pixels west on 13192.

I counted pixels with green above red by more than four levels and above blue by more than three, excluding bright surfaces with green ≥ 150 or red ≥ 143. Each digit represents the two-release mean in ten percentage point bands. The first two streets give roughly 80% green across the sample, with gaps on 三街 and 五街 near the middle. On 二十街 and 二十二街 the mean exceeds 84%. 十一街 measures 16% and 38% in the two releases. Brown leaves and shadows make the comparison uncertain.

## Reading the ride

The model uses these bands to vary the height and spread of broadleaf trees. A narrow verge makes the crowns [lean over the lane](street-canopy.md) and limits their width across it. The branches along 二十二街 generally reach above the eaves, while those on 十一街 vary around third-floor level. Existing parking and entrance clearances take priority. Trunk locations, individual heights, shrub groups and the households with flowering pots are estimates.

## Both verges of 第十九街

The street recorded as 第十九街 by Baidu is the wider 绿怡南路 in the ride. Two neighbouring May 2, 2017 surveys show a difference between frontages on this portion of the street. [Near x461](https://map.baidu.com/@12617034.66,2611256.59,19z#panoid=09004800121705021652293079B&panotype=street), look at the double arches over the narrow south gardens, red gate hoods and taller trees. [At x559](https://map.baidu.com/@12617142.02,2611256.58,19z#panoid=09004800121705021652527099B&panotype=street), face east, towards the first palms at 福华路. On the left the northern houses have third-floor arches. On the right the arches sit below the top row of windows. Parked cars and a bus obscure some doors.

Esri imagery of the [middle](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227766/427189) and [eastern](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227766/427190) sections shows two lines of greenery and perpendicular spaces north of the street. The earlier canopy percentages estimate green cover in the centre of this 10 m road. They miss the row rooted behind the south kerb, where the game used to have an empty pavement.

Both modes now show the two different arch levels on 26 paired fronts, deeper clipped hedges, 33 additional trees with wells and nine cars parallel to the south kerb. The crowns lean away from the upper balconies. The parking arrangement varies in the photos. Tree counts and vehicle occupancy are estimates. The curbside wells follow the game pavement. Perpendicular parking continues in the deeper northern forecourts. Compare both modes looking east at (442, 89) or south at (559, 89), and run `node --test tests/cqu-avenue.test.mjs tests/cqu-compact.test.mjs` to check clearance and the levels of the compact openings.

## Driving out onto 绿怡南路

[Look northwest at 福华路](../index.html#survey/598.1/87/341/-3/53/1.69). The 2 May 2017 Baidu views looking north from [the speed table](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800121705021653017179B&from=PC) and [the next camera](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021653047689B&from=PC) show a small green hanging plate. [One tile down](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021653047689B&from=PC), a blue and a dark bin stand behind two black and yellow posts joined by a loose line. The plate uses the road name from the game. Its original lettering is too blurred to verify. The reconstructed group stands on the north forecourt, leaving both sidewalks clear.

West of the corner, compare the [open parking apron](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021652482109B&from=PC) with [the next house](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021652512989B&from=PC). East of 福华路 the [corner](https://map.baidu.com/@12617199.97,2611256.36,19z#panoid=09004800121705021653092209B&panotype=street&heading=0) also has parking beside the garden walls. The photos and aerials establish the layout. Individual occupancies and positions remain estimates.

Six kerb trees, two apron trees and two lamps shifted to give drivers room. One bay formerly at x547.33 shifts 1.47 m west to clear a metre-wide roadside fixture. The other cars retain their positions. Counts are unchanged. The [departure check](../tests/cqu-departures.cjs) tests 24 forecourt spaces between x433 and x647 plus 14 close parallel spaces on the southern kerb. It starts a pedestrian at a clear door, enters each actual car, steers out and stops inside road 4. Other parked cars and solid fixtures stay in place. Moving traffic is isolated and the car is reset between attempts.

At the [福华路 corner](../index.html#survey/598.1/87/341/-3/53/1.69), the legacy shrub at (597.7, 80.2) now sits on the grass at (595.94, 80.2). The estimated size fits between the two paved strips and leaves the sidewalk clear. The original planting count and order are unchanged.

## The two bins at 福华路

[Stand beside the cord](../index.html#survey/596.1/83.4/343/-6/54/1.65). In the [closer frame](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021653047689B&from=PC), the blue lid rises above a flat lip and the dark bin appears open. The lower yellow band on the nearer post runs down onto its dark base. The other base is paler. The [preceding view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021653017179B&from=PC) confirms the four alternating bands and the blue lid. The tapered sides, foot pedals, depth of the recess and post dimensions are estimates.

The bands share their edges. The group uses 332 triangles before the sign, down from 372. The comparison frame saved 40 triangles in each profile and kept 1,248 calls on desktop Chromium and 1,213 on compact WebKit. The [corner walk](../tests/cqu-corner-walk.cjs) covered 52.04 m on both, with no GL errors and a largest step of 9.01 cm.
