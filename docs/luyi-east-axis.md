# 绿怡东路 beside 千色园

[North towards the houses](../index.html#survey/100.5/-136/343/1/72/2.2) · [West end of the arcade](../index.html#survey/100/-249/67/-1/74/2.2) · [Crossings and parking](luyi-east-parking.md)

## Choosing the line

The original road ran through 11 of the 15 house ends west of the straight from Second to Eleventh. The deepest incursion was 1.06 m. Three Esri Wayback mosaics show consistent east roof ends and a straight row of cars between those roofs and the running lane. The west roofs and their party walls line up with the rest of each street. All original footprints, addresses and floor counts stay in place.

The following tiles cover the same section of the interior. At zoom 19, columns 427183–427184 and rows 227761–227766 span the return past the arcade to the bend at First. Tiles are about 0.275 m per pixel here.

* [45134 by Tenth](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227762/427183) shows the paired roofs, their end walls and the west row of vehicles.
* [12718 near Seventh, west](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227763/427183) and [east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227763/427184) show cars on both sides. In the joined image their centres near columns 241 and 273 correspond roughly to x 96 and 105 m. The roof ends are near x 94.
* [13192 opposite Sixth](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227764/427183) and [the park side](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227764/427184) give an independent view of the short block and verges.

On 3 May 2017, Baidu’s [Tenth Street camera](https://mapsv0.bdimg.com/?qt=pdata&pos=1_5&z=4&sid=09004800011705030938237219B&from=PC) and [view near Seventh](https://mapsv0.bdimg.com/?qt=pdata&pos=1_5&z=4&sid=09004800011705030938081429B&from=PC) show a slim hedge behind the parking and the low tiled wall across the street. [Eleventh](https://mapsv0.bdimg.com/?qt=pdata&pos=1_6&z=4&sid=09004800011705030938301969B&from=PC) and [the arcade](https://mapsv0.bdimg.com/?qt=sdata&sid=09004800011705030938313789B&from=PC) place a small change of heading north of the intersection. The centre of the road is an estimate. Roof parallax, tree cover and differences between the image sets preclude measuring an exact kerb from the aerials.

## What moved

The [runtime adjustment](../luyi-east-axis.js) fits x 100.5 m from Second through Tenth and x 100 m at Eleventh, joining the previous approach at First and easing west by the colonnade. Length changes from 689.003 m to 688.395 m. The nine adjoining drives meet the new axis at their previous northings. The turn north of Eleventh leaves all seven pillars and the mosaic in place. Every road edge from First to the junction with path 579 is inside 祈福新邨. The closest west wall is now 1.60 m from the carriageway.

The model keeps the two travel lanes open and puts the occupied spaces on the east along the straight. Some photographs show more cars along the western edge than the game represents. A 10.6 m bus coming south moves up to 21 cm towards its own kerb beside the arcade, leaving room for the northbound bus to clear the last parked car. Road paint, lighting, garden wall, cycle, railings and the three park approaches follow the new edges. Forty-two trees, 115 shrubs and eight lamp bases move within 绿怡居 and adjoining 千色园. Their positions and both changes in direction are clearance estimates.

All 380 trips in the directed ride atlas retain their sequence of roads. Distances change on 59 trips along 绿怡东路. Twenty shorten by about 0.61 m and 39 grow by about 0.70 or 1.49 m as the approaches meet the shifted road. The [routing checks](../tests/routing.test.mjs) use the unrounded graph distances. The side street at z 26 m also has room for an inlet at station 214.5 m.

The [axis checks](../tests/luyi-east-axis.test.mjs) preserve the original house rings and road inputs, test the two estate areas, and check the arcade apron and both tactile strips at two crossings. Local Chromium runs covered 580, 579, 585–594 and the entrances at the waterfall, lattice and colonnade in both directions. All 30 runs per graphics mode finished without a steering retry. Those runs preserve parked vehicles and fixed obstacles. The [separate traffic test](../tests/luyi-east-parking.test.mjs) compares the swept footprints of opposing buses and parked cars through the bend.
