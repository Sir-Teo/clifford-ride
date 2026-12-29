# 活力花园二期 · Eastern strip

The [map export](../data/world.json) has 12 eighteen-storey towers in 活力花园. The separate second-phase boundary at zone 37 runs down the east side of that group toward 鸿福路. It had no building records. The two blue surfaces between the original towers belong to that earlier group.

## Reading the towers

[房天下, 12 November 2015](https://gz.news.fang.com/2015-11-12/18083739.htm) describes the launch of **two 33-storey buildings** at 祈福活力花园2期. SkyscraperPage lists 33 floors for both [tower 1](https://skyscraperpage.com/b192202/guangzhou/dynamic-garden-phase-2-1) and [tower 2](https://skyscraperpage.com/b192203/guangzhou/dynamic-garden-phase-2-2). Their pins are approximately 95 m apart on a north–south axis. We use the separation as a cross-check and leave the two addresses unassigned. The game uses a 3.1 m floor pitch. The real roof heights remain unverified.

Look up from the south. The [entrance photograph](https://p9.itc.cn/q_70/images03/20230816/adb6c24e8c25419da5ad9d1c8a34ee2d.jpeg) in a [南方+ report, 16 August 2023](https://www.sohu.com/a/712252971_100116740) shows the 祈福活力花园 lettering and both towers. A dark brown two-level base gives way to pale square window bays, deep balconies with charcoal fronts, white service pipes and narrow end-wall AC shelves. [The façade model](../huoli2-fronts.js) follows these details. Rear openings, enclosed balconies and individual fittings are inferred.

## Plan and uncertainty

In [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) at zoom 19 the two roofs have deep side slots and a distinctive diagonal square at the centre. Comparing visible roof and wall bases suggests shifting the roof traces approximately 4 m east and 22 m south to estimate ground positions. The [model](../huoli-layout.js) places those cores at (185.3, −735.5) and (185.6, −637.5) metres, 98 m apart. Allow several metres of uncertainty from the oblique view, tree cover and ground slope. No imagery ships with the game.

An L-shaped roof north of the boundary extends from (186, −825) to (214, −781) in the model. The smaller volume has an estimated five floors. Its use and association with the residential complex are uncertain. The three additions preserve existing building indices. A revised boundary or an overlapping building in a future export disables the overlay.

## Street entrance

On the [ride](https://teozeng.dev/clifford-ride/#huoli), look right about 250 metres in, just after the bend onto 鸿福路. The [east entrance](../huoli2-gate.js) has a thin metal canopy, a display on the west side and a stone surround on the right. The gold lettering and yellow crosshatching follow the entrance photograph. The display has no assumed message. The positions of the posts and the precise extent of the paving are estimates.

The right-hand lane leads to two unnumbered doors on the west sides of the towers. The tower floor datum is on the high side of the terrain. These entrances sit below that level. Their locations and steps are inferred from the available space in the two recesses.

## Repeating the check

Run `node --test tests/huoli-layout.test.mjs tests/huoli2-fronts.test.mjs tests/huoli2-gate.test.mjs` for zone, terrain, clearance and geometry checks. For an overhead plan use `python3 tools/layout_overview.py detail.png --tiles 17 106795 56938 3 4`. Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

## 学院路 opposite Food Street Gate 3

[Look west from 学院路](https://teozeng.dev/clifford-ride/#survey/226/-740/270/3/76/2.48) at the green 中国邮政 and 中国邮政储蓄银行 sign. Enter at the north end of the planted strip near X 223, Z −761, then [turn south past the scooter bays](https://teozeng.dev/clifford-ride/#survey/213.1/-747/180/0/76/1.8). The steps near Z −728.35 lead back north along the raised landing.

* Baidu’s 4 November 2019 camera went from the [steps](https://mapsv0.bdimg.com/?qt=pdata&pos=2_2&z=4&sid=09004800121911041024039518V&from=PC) past the [crossed rail and low planting](https://mapsv0.bdimg.com/?qt=pdata&pos=2_3&z=4&sid=09004800121911041024061938V&from=PC) and [bays](https://mapsv0.bdimg.com/?qt=pdata&pos=2_2&z=4&sid=09004800121911041024090688V&from=PC) to the [bend](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800121911041024528718V&from=PC) and [avenue opening](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800121911041024574458V&from=PC). The camera track explains the opening in the west kerb of road 332.
* Baidu’s [28 December 2022 view](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800122212280819160006P&from=PC) and the [next angle north](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800122212280819148436P&from=PC) supply the bilingual lettering and pale trim. The [Bilibili avenue sequence at 03:56–04:01](https://www.bilibili.com/video/BV18R4y1A7tP/?t=236) helps orient the opposite frontage only. The bank’s current occupancy is unverified.
* The [6 April 2022](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227754/427185) and [2 April 2025](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227754/427185) Esri imagery place the red drive against the northern tower. The avenue edge and turn beside the white annex provide ground controls for the panorama positions. Roof edges shift between editions. Paving limits, bay count, step heights, shop depths, scooter placement and shrub spacing remain estimates. No through road to the residential courtyard is implied.

The [frontage](../huoli2-bank.js) uses at most 1,172 triangles for the boxes and panels, one sign, eight instances of the existing scooter and relocated planting. Run `node --test tests/huoli*.test.mjs` to check the kerb, terrace, planting and clearance. A 146.48 m round trip from X 225, Z −759.45 to the landing and back took 592 walking ticks in full Chromium and compact WebKit. The largest height change was 13.5 cm in both.

To repeat the longer walk, serve the game locally with the [estate Playwright setup](wonderland-west.md#repeating-the-walk), set `RIDE_URL` to its local URL, then run `node tests/estate-bank.cjs` and `WEBKIT=1 node tests/estate-bank.cjs`. The test clicks Walk at [Gate 3](../index.html#westdrive), crosses both carriageways to the drive, climbs the steps, follows the railing to the north end of the terrace and retraces the full 236.58 m circuit. This checks game movement across the avenue. The available imagery does not establish a marked pedestrian crossing at this location.
