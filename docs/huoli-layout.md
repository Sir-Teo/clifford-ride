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
