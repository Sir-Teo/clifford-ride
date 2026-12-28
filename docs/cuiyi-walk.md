# Garden walk between 绿怡十二街 and 绿怡十三街

## A path between the lawns

Baidu’s [west approach](https://map.baidu.com/@12616390.71,2611719.59,19z#panoid=09004800011705030945423109B&panotype=street&heading=90&pitch=-6&l=19&tn=B_NORMAL_MAP) on 3 May 2017 shows a [narrow tiled entrance and red hydrant](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800011705030945423109B&from=PC) with [a curved burgundy border](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800011705030945423109B&from=PC). The walk bends around a small pavilion south of the path. The [roof](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030945423109B&from=PC) recurs in views from the [north](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030945443239B&from=PC) and [south](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030945410619B&from=PC). Its position near (−99, −336) is an estimate from those sightlines. The hipped tiles, four timber posts and low rear seat interpret the partly obscured structure.

The same day’s [east approach](https://map.baidu.com/@12616639.72,2611724.00,19z#panoid=09004800011705030938467079B&panotype=street&heading=270&pitch=-7&l=19&tn=B_NORMAL_MAP) shows a [scooter under a blue canopy](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030938467079B&from=PC) and [low service covers and a garden lamp](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030938467079B&from=PC). A [second view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800011705030938453669B&from=PC) helps locate the scooter south of the opening. It is a period detail. Its present position is unknown.

The [Esri Wayback west](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227760/427181), [central](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227760/427182) and [east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227760/427183) tiles show the corridor between matching rows of homes. Trees hide much of the middle. The [model](../cuiyi-walk.js) estimates a 1.8 m wide walk with shallow bends, open at both ends. The path keeps the original road 578 junctions on 祈福大道 and 绿怡东路. Three north-side home entrances remain accessible. The revised line lies entirely within the main estate boundary.

The original straight 4.6 m service road becomes a garden walk of about 230 m. Manual riding remains possible. Lowered slabs at each end share one height profile with the bicycle wheels. Cruise and passing traffic stay on the surrounding streets. With the revised 十二街 and 十三街 held fixed, diverting Cruise from 578 to 579 adds 0.299 m to the trips from Tiled-roof homes and Kangyi homes to Main gate. The other 378 ordered pairs of destinations retain their distances.

## Traffic signs

Baidu’s 3 May 2017 views show opposite approaches on adjacent streets.

| Street | West at 祈福大道 | East at 绿怡东路 |
| --- | --- | --- |
| 绿怡十二街 | [No entry](https://map.baidu.com/@12616391.58,2611680.14,19z#panoid=09004800011705030945372189B&panotype=street&heading=66&pitch=-5&l=19&tn=B_NORMAL_MAP) | [Straight ahead over 20](https://map.baidu.com/@12616639.74,2611691.68,19z#panoid=09004800011705030938417419B&panotype=street&heading=270&pitch=-6&l=19&tn=B_NORMAL_MAP) |
| 绿怡十三街 | [Straight ahead over 20](https://map.baidu.com/@12616390.68,2611756.26,19z#panoid=09004800011705030945474179B&panotype=street&heading=90&pitch=-6&l=19&tn=B_NORMAL_MAP) | [No entry](https://map.baidu.com/@12616639.72,2611762.12,19z#panoid=09004800011705030938533649B&panotype=street&heading=250&pitch=-6&l=19&tn=B_NORMAL_MAP) |

Each post sits on the verge clear of the running lane. The paired uprights, estimated heights, diameters and offsets follow the visible proportions. The reverse of each triangular plate behind the red disc is hidden in the photographs and is modelled in plain metal. These historical views establish the sign faces only. Mapped routing directions stay unchanged.

## Two raised surfaces

The [west photograph](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800011705030945423109B&from=PC) shows yellow triangular paint on the northbound carriageway. The table on road 8 is centred 2.6 m south of the path at (−129.69, −335.57), clear of the junction. Two lane dashes stop short of the paint. The [east view of 十二街](https://mapsv0.bdimg.com/?qt=pdata&pos=2_4&z=4&sid=09004800011705030938417419B&from=PC) shows a narrow diagonal band. The model places it at (81.70, −311.40) on the final straight before the bend. Both widths, module counts and the 5 cm raised profiles are estimates using the game's [existing surfaces](../luyi-tables.js).

Run `node --test tests/cuiyi-walk.test.mjs tests/street-signs.test.mjs tests/speed-humps.test.mjs` to check routing, estate limits, posts, plants, scooter clearance, both dropped kerbs and wheel heights in the game.
