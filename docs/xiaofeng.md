# 晓峰园 · Five towers on the hillside

[Ride downhill](https://teozeng.dev/clifford-ride/#xiaofeng) for 148 m. The bike stops at the gap between the western tower and its neighbour. Turn right and follow the drive uphill to a circular court. The path on its right leads around a turquoise basin. The [Kornville map comparison](https://teozeng.dev/clifford-ride/layout.html#kornville) extends south across the road to show all five towers.

## Position and height

The [Fang directory](https://www.fang.com/xiaoqu/gz-2811513394/) lists five buildings. [Two](https://m.xflapp.com/ershoufang/gz-7695066912375439410.html) [listings](https://m.xflapp.com/ershoufang/gz-7624791748887593003.html) place them on 福怡路 and give 31 floors. [A rental listing](https://gz.zu.anjuke.com/fangyuan/4882755329518593) suggests 33 to 35. The [exterior group photo](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/28/43a15014-d0e7-4975-b7c8-5b2fe01ebd30/1400x1050.jpg?t=1) shows about five sand-coloured floors and roughly 26 pale ones. The model uses 31 levels at a provisional 3.04 m each. Individual block numbers remain unknown.

[Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427173) at zoom 19, tiles 427171–427175 by 227776–227780, shows a group of five stepped crosses west of the 福怡路 roundabout. A diagonal centre and two open roof frames recur on all five. The visible walls lean away from their roofs. Comparing roof edges with the apparent foot of the walls suggests a shift of about 4 m east and 19 m south. The westernmost building moves another 5 m east to stay inside the estate boundary. The [site model](../xiaofeng-site.js) applies the clearer north row outline to all five.

| Position | Apparent roof centre | Model centre | Ground terrace |
| --- | --- | --- | --- |
| West | −674.3, 874.8 | −665.3, 893.8 | 45 m |
| North middle | −595.5, 874.1 | −591.5, 893.1 | 34 m |
| Northeast | −547.0, 872.6 | −543.0, 891.6 | 26 m |
| Southeast | −574.5, 941.3 | −570.5, 960.3 | 33 m |
| South | −619.4, 986.2 | −615.4, 1005.2 | 41 m |

Coordinates are metres east and south in the game. The stepped ground replaces the steepest part of the coarse hill under the buildings while preserving the road elevations. The court, paths, pool outline, planting and north-facing entrance positions are interpretations. The large Clifford Estates gateway in the [Fang gallery](https://gz.esf.fang.com/loupan/2811513394/photo/) could not be located at this driveway, so it is omitted.

## Façades

The [angled view](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/28/bcb74e0b-d0af-4db6-95ce-20d1a4ba4b22/1400x1050.jpg?t=1) shows paired open balconies between vertical ribs, rounded window bays, a second stack of small outward-curving balconies and wall-mounted air conditioners. The [courtyard view](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/28/c5932735-956e-4ae2-9814-e23376c47d58/1400x1050.jpg?t=1) and [side view](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/28/5d333920-e100-48be-9b2b-34bbf88751c1/1400x1050.jpg?t=1) show the deep notches, contrasting solid side walls and slats at the roof. The [tower model](../xiaofeng-towers.js) estimates the arrangement around the back, balcony depth, colours, lobbies and roof fittings. The photographs are reference material only.

Run `node --test tests/xiaofeng-*.test.mjs` to check footprint registration, street clearance, terraces, threshold height, mesh cost and the approach. Run `node tests/garden-ride.cjs '#xiaofeng'` against the local game for the riding check.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Elevation from Mapzen Terrain Tiles and SRTM.
