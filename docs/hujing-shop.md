# The shop at 湖景二十六街

[Face the corner from the roundabout](../index.html#survey/-87.64/107.47/132/2/33/2.2). Walk east between the parked cars and [look through the shelter](../index.html#survey/-80.42/126.94/90/3/72/1.75). The terrace steps lead to [the glazed frontage](../index.html#survey/-78/129/90/0/73/1.8). Follow the walk south, pass behind the shop and return via 二十六街. The doors are closed.

## Why the dark rectangle is a roof

The old apartment grid left six unmatched footprints between 二十五街 and 二十六街. A dark square west of the first terrace has a much lower profile than the neighbouring homes. The narrow windows on its north wall, the shopfront facing the roundabout and a street plate with a clear 26 identify the corner in the 3 May 2017 Baidu sequence.

| View | Detail used |
| --- | --- |
| [Northern approach](https://map.baidu.com/@12616446.1,2611247.93,19z#panoid=09004800011705030952417679B&panotype=street) | Four groups of high windows, a planted strip and a no-entry disc beside a separate street plate. |
| [Around the bend](https://map.baidu.com/@12616438.73,2611238.83,19z#panoid=09004800011705030952398119B&panotype=street) and [closer panel](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030952398119B&from=PC) | Low white parapet, green awnings, recessed teal terminal, red freestanding poster and dark red foliage. |
| [Western camera](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030948132659B&from=PC) and [next position](https://mapsv0.bdimg.com/?qt=pdata&pos=3_14&z=5&sid=09004800011705030948117539B&from=PC) | The shallow arched shelter sits between the vehicles and the blue sign. A gap in parking leads to the entrance. |

Compare the [2017 aerial](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/4756/19/227767/427181), [2022 aerial](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227767/427181) and the current tiles [north](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227766/427181) and [south](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227767/427181). The rectangle crosses the tile seam. I placed the approximately 18 × 18 m shell against the gap between the adjacent residential rows and the two prepared street axes. The local survey converts the aerials through WGS84 and aligns the Baidu cameras separately. The two northern camera centres are about (−80.86, 99.05) and (−87.64, 107.47) in game metres.

The Bilibili flight over [湖景居 at 00:15–00:24](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=15), [the return at 03:06](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=186) and [the neighbouring streets at 02:05–02:32](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=125) establish the rows around the junction. The shop name and present tenancy remain unknown. The fit uses the photographed colours with no business name. The lettering beyond 26 follows the mapped street and nearby Lake View plates. The poster artwork, terminal function, step heights, rear wall, roof fittings, shelter information panels, six parking positions and individual plants are estimates. The passage between cars is open in the game.

## What changed

The [roof](../hujing-shop-plan.js) is number 5397 in the local survey. It overlaps source outlines 2074, 2075, 2117 and 2118. Records 2031 and 2032 are in the forecourt. Reinstating them as apartment blocks would close the approach. The shop reuses the existing storefront texture and the shelter replaces the previous generic street blade.

The [157 m return walk](../tests/estate-shop.cjs) passed on desktop Chromium and touch WebKit with a maximum height change of 10.4 cm. The earlier route had a 19.3 cm drop onto a strip of grass. Extending the forecourt to the angled pavement removed it. Separate tests check [parking and planting](../tests/hujing-forecourt.test.mjs), [the steps and doors](../tests/hujing-shop.test.mjs) and [the sign, shelter and speed hump](../tests/hujing-shelter.test.mjs).
