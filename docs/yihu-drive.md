# 倚湖湾 2座 and 3座 on 倚湖路

Start [at 2座](../index.html#survey/199/920.5/0/36/80/1.82), turn [between the towers](../index.html#survey/228.7/919.7/15/10/66/1.76), then look [past the side path](../index.html#survey/243.6/919.8/342/9/69/1.76) toward [3座](../index.html#survey/257/919.8/0/12/74/1.8). Both buildings, this section of 倚湖路 (road 19) and the connecting drive to 环湖南路 (330) are inside 祈福新邨.

## Evidence

The Baidu images date from 2 May 2017. They establish the street layout and show which fittings repeat. Individual parked vehicles, chains, lamps and plants may have changed.

* [2座 from the west](https://map.baidu.com/@12616743.06,2610353.67,19z#panoid=09004800121705021555106969B&panotype=street), [front](https://map.baidu.com/@12616752.8,2610353.97,19z#panoid=09004800121705021555071979B&panotype=street) and [east](https://map.baidu.com/@12616763.05,2610354.33,19z#panoid=09004800121705021555041549B&panotype=street). Low lime hedge, red and white chain and a stepped white marker with an inset panel. A delivery lorry obscures part of the left pier. The SUV at the east end, two scooters, globe light, blue bin and a path into the garden are visible from the next camera.
* [3座 from the west](https://map.baidu.com/@12616801.41,2610354.6,19z#panoid=09004800121705021554556599B&panotype=street), [front](https://map.baidu.com/@12616812.48,2610354.67,19z#panoid=09004800121705021554536729B&panotype=street) and [east](https://map.baidu.com/@12616820.16,2610354.41,19z#panoid=09004800121705021554522399B&panotype=street). The burgundy bed ends in clipped green shrubs. Two low lights, black and yellow posts and a pale chain line the edge. A large bronze 3 stands out on the central panel. The second 3 on the left pier is black on pale glass. That clearer view informs the partly obscured numerals on 2座 and [1座](yihu-one.md).
* Both entrances show a dark glazed lobby, three steps, two pale tiled piers and a projecting ribbed canopy. Above the double-height base, two curved balconies flank a tall divider. Each has four broad glass panels beneath a slender cap. Horizontal white bands run to the rounded windows at the outer corners of the first two residential levels.
* [Looking north through the junction](https://map.baidu.com/@12616779.24,2610360.87,19z#panoid=09004800121705021556297069B&panotype=street) and [from the east](https://map.baidu.com/@12616792.88,2610354.35,19z#panoid=09004800121705021554571649B&panotype=street). A green post carries a red-ringed 20 beside a tall black lamp with several globes. Low shrubs and chained bollards mark the two corners.
* [From inside the drive](https://map.baidu.com/@12616778.39,2610369.37,19z#panoid=09004800121705021556221699B&panotype=street) and [from beside the arrows](https://map.baidu.com/@12616778.39,2610376.04,19z#panoid=09004800121705021556206989B&panotype=street). Four cars face the drive from each bank of open concrete pavers. The north end of the west row has a white people carrier and a magenta small car. The [next view north](https://map.baidu.com/@12616777.54,2610387.97,19z#panoid=09004800121705021556181759B&panotype=street) shows blank light stone returns and narrow runs of service balconies, windows and pipes.
* [Esri north](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427185) and [south](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227778/427185) support the repeated roof plan and the entrance islands. Tall buildings appear shifted relative to the road in these oblique views. [The shoreline review](shore-evidence.md) uses [Andy’s Bilibili preview](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=30) for the tower sequence. The Baidu views provide the ground details.

## Fit and limits

[The site plan](../yihu-drive-plan.js) keeps the original footprint, height and numbering of records 1125 and 1127. The south walls remain centred on (199.05, 912.95) and (256.95, 913.60). The two shorter forecourts have only about 4.2 and 3.5 m from the wall to the road edge. The glazed entrance and three treads sit 1.78 m back under the upper floors. The bottom riser reaches the original building line. Both ends of each island stay open. The service balconies facing the drive use opposite sides of the two floor plans. The two crowns and lake elevations stay in place.

[The eight spaces](../yihu-drive-garden.js) span an estimated 10.9 m on each side of road 330, with the first ends fitted against the slanting tower footprints. Eleven existing parked cars move onto these beds and the two forecourts. The temporary truck is omitted. A tree moves from inside a parking space to the garden behind it. The [northern brick junction](yihu-junction.md) is unchanged. The ground plan uses the mapped kerbs because the two Baidu tracks sit several metres south of them. The dimensions of the service paths, railings, signs and beds, the precise parking positions, plants, colours and materials are estimates. Both renderers share the geometry of the entrance, parking and planting. The glass numbers use a spare cell of the existing number sheet.

[Regression checks](../tests/yihu-drive.test.mjs) cover estate containment, the mirrored elevations, glass counts, tyre support, vehicle clearances, both island approaches and the side paths. Repeat the two-way ride with moving traffic disabled using the [ride tool](../tools/estate-rides.cjs).

```sh
node --test tests/yihu*.test.mjs tests/shore*.test.mjs tests/tower-entry.test.mjs tests/parking-pose.test.mjs
SELECT='^(19|330)$' QUALITY=compact node tools/estate-rides.cjs
SELECT='^(19|330)$' QUALITY=full node tools/estate-rides.cjs
```

Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Reference imagery linked for comparison only.

## Low lights beside the entrance markers

The two views on either side of the bronze 3 show a dark rounded hood and a narrow pale band above the main diffuser. The [west light](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021554536729B&from=PC) rises above the clipped bed. The [east light](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121705021554536729B&from=PC) shows the separating dark ring against a white car. The [next camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800121705021554522399B&from=PC) places the low bed behind the chained posts. The [view at 2座](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021555071979B&from=PC) is partly obstructed. Using the same fixture there, a 75 cm overall height, the lens proportions and illumination at night are estimates.

Each light now uses 86 triangles in the existing metal and night lens materials. Omitting the concealed stem and internal caps saves 40 triangles across the four lights. Sharing adjacent planting sections saves 340 ground samples across the two beds. The source module adds 368 bytes gzipped. A walk from (251.75, 920) across the lobby side of the 3座 island to (262.15, 920) and back covered 42.64 m in desktop Chromium and mobile WebKit with a maximum step of 10.16 cm. The walk boundaries are unchanged.
