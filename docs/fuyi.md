# 福怡路 · Shops opposite Clifford Hospital

[Ride south on 福怡路](https://teozeng.dev/clifford-ride/#fuyi) or look across the road at [包道](https://teozeng.dev/clifford-ride/#baodao), [the northern drive](../index.html#fuyidrive), [the fruit stalls](../index.html#fuyimarket) and the [covered walk](https://teozeng.dev/clifford-ride/#fuyishops).

## What the map fixes

OpenStreetMap marks the [southern building](https://www.openstreetmap.org/way/1558746489) and the [northern building](https://www.openstreetmap.org/way/1558746492) as retail. The two ways share a short boundary. The southern street elevation runs for about 114 m. At the join the northern building steps closer to road 649, runs straight for about 185 m, then tapers towards the junction. Records 1710 and 1713 retain their original footprints and collisions. The larger market buildings behind them have separate footprints. See [钟福广场 and its northern entrance](zhongfu-market.md) for the covered walk and parking court.

I compared Esri World Imagery Wayback editions 239, 29260, 45134, 13192 and 12718 at zoom 19, columns 427174–427176, rows 227753–227759. Useful details include the [northern tree line](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227754/427175), [change in setback](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227756/427175) and [pale southern cover with patches of colour](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227758/427175). Trees, shadows and the apparent tilt of the taller roofs behind this row obscure parts of the street edge. I kept the frontage continuous where the map joins it.

## Speed table between the hospital drives

Ride about 59 m south from [the starting point](https://teozeng.dev/clifford-ride/#fuyi). Two rows of yellow and charcoal triangles cross the carriageway beside the shops. On 28 December 2022, Baidu captured the [southbound approach](https://map.baidu.com/@12615991.12,2612123.60,19z#panoid=09004800122212280901068496P&panotype=street&heading=188&pitch=-16&l=19&tn=B_NORMAL_MAP), [the strip beneath the camera](https://map.baidu.com/@12615991.62,2612116.59,19z#panoid=09004800122212280901079746P&panotype=street&heading=270&pitch=-25&l=19&tn=B_NORMAL_MAP) and [the view back north](https://map.baidu.com/@12615992.09,2612107.40,19z#panoid=09004800122212280901093496P&panotype=street&heading=350&pitch=-12&l=19&tn=B_NORMAL_MAP). The ends of the clipped median place the strip between the openings for roads 613 and 609.

Converting the middle panorama’s position to the game grid puts it near z = −694.5 m. A lane dash occupies that spot in the game. The [model](../speed-humps.js) puts the crest 3 m farther south at x = −495.04 m, z = −691.54 m. It leaves 60 cm at each kerb and keeps the opposite carriageway flat. The 13 teeth on each slope are an estimate from the approach view. The 1.88 m length and 5 cm rise follow the game’s [other painted tables](speed-humps.md). The photographs do not establish the height.

Run `node --test tests/speed-humps.test.mjs` to check both graphics modes against the road triangles, lane dashes and tyre movement.

## Which names have evidence

These listings span several years. They give clues to the mix of businesses along the road. The 2022 street views leave some signs obscured and cannot confirm the current tenant of each unit.

| Shop | Location evidence |
| --- | --- |
| 包道广式点心专门店 | [Trip](https://hk.trip.com/restaurant/china/guangzhou/detail/restaurant-129516253/) places it at 28, across from the hospital emergency department. A [2022 food inspection](https://www.cqn.com.cn/ms/content/2022-05/30/content_8825784.htm) records a bun shop under the name 钟村义中包子店 at that address. |
| 运通锁业 and 粒上皇 | Listings give [34](https://www.kaisuogongsi.com/6766.html) and [34号之一](https://m.mxj.com.cn/map/guangdong/guangzhou-132852.html) respectively. |
| 兰州拉面 | A [restaurant directory](https://www.qingzhen.com/guangzhou/panyu/1.html) gives 38号之一. |
| 越和成 | [A 2016 food guide](https://mt.sohu.com/20160925/n469148554.shtml) gives 44 near 祈福医院. [Anjuke](https://m.anjuke.com/gz/loupan/240881/zhoubian/) gives 43 on the shopping street. The game leaves the number off. |
| 渔鼎鼎 and 信和超市 | [Local](https://m.kfang.com/gzwd/7948.html) [guides](https://m.kfang.com/gzbk/6241.html) associate them with the wider 钟福广场 area. |

Other names draw on the [existing neighbourhood shop lists](../world.js#L329-L331) for 福怡路, 钟福广场 and 祈福名都. Several signs simply describe a product or service.

## Shop signs in December 2022

The names in the listings and the businesses photographed on this street do not always agree. I used the signs visible on 28 December 2022 to place three groups of shops. The [first shop on the corner](https://map.baidu.com/@12615985.69,2612196.99,19z#panoid=09004800122212280900522496P&panotype=street&heading=270&pitch=0&l=19&tn=B_NORMAL_MAP) has the red 祈福中介 fascia. [Further south](https://map.baidu.com/@12615987.56,2612176.25,19z#panoid=09004800122212280900558016P&panotype=street&heading=264&pitch=0&l=19&tn=B_NORMAL_MAP) the blue awning reads 利安干果. These views also separate the shallow shop roofs from the taller buildings behind them.

| View in the game | What the street photographs show |
| --- | --- |
| [包道](../index.html#baodao) | [Just north of the hospital drives](https://map.baidu.com/@12615988.51,2612159.93,19z#panoid=09004800122212280901000986P&panotype=street&heading=293&pitch=-2&l=19&tn=B_NORMAL_MAP), the brown scalloped awning reads 传奇 包道 广式点心专门店. Below are white tiles and a red belt between two posts. The [view back from the north](https://map.baidu.com/@12615988.08,2612170.06,19z#panoid=09004800122212280900570826P&panotype=street&heading=238&pitch=0&l=19&tn=B_NORMAL_MAP) shows a green shutter under the orange shade next door. This puts the sign roughly 57 m north of its former position in the game. |
| [Northern drive](../index.html#fuyidrive) | A [bright blue shade marked 惠尔家职业介绍](https://map.baidu.com/@12615989.02,2612143.74,19z#panoid=09004800122212280901035056P&panotype=street&heading=264&pitch=-3&l=19&tn=B_NORMAL_MAP) stands above blue window panels. [Looking across the junction](https://map.baidu.com/@12615990.41,2612131.67,19z#panoid=09004800122212280901054436P&panotype=street&heading=273&pitch=-6&l=19&tn=B_NORMAL_MAP), stacked crates and a red freezer stand under blue and pale awnings. |
| [Speed table](../index.html#fuyimarket) | The [dark 自然之花 sign](https://map.baidu.com/@12615991.62,2612116.59,19z#panoid=09004800122212280901079746P&panotype=street&heading=267&pitch=-4&l=19&tn=B_NORMAL_MAP) sits just north of the fruit stand. The [next panorama](https://map.baidu.com/@12615992.09,2612107.40,19z#panoid=09004800122212280901093496P&panotype=street&heading=267&pitch=-4&l=19&tn=B_NORMAL_MAP) shows a green awning over the produce, a red scooter and the red 鲜味餐厅 sign with its menu on the right. [Farther south](https://map.baidu.com/@12615990.33,2612088.81,19z#panoid=09004800122212280901116006P&panotype=street&heading=283&pitch=0&l=19&tn=B_NORMAL_MAP) the striped shutters are beneath a faded awning marked 古早坊. |

All three game cameras use the recorded 2.32 m device height above the game road. I estimated the positions along the road from the order of the panoramas, the junctions and the speed table. The game simplifies the number and widths of adjacent stalls, their merchandise and the exact line of the roofs. It reuses the shop sign texture for four lettered canvas hems. The menu art, type and colours are drawn in code. No photographs, telephone numbers or people from the street views are reproduced.

## Reconstruction choices

The map gives no floor counts. The model divides the frontage into 39 illustrative bays under 14 stepped roofs. Twenty bays at the northern end have a single storey. The remainder retain the previous two-storey estimate. The roofs step to follow a change of more than four metres in the ground level. Cover depths, shutters, upper windows, cooling units, paving, plants and the individual bay assignments are estimates. The sign designs and window displays are original illustrations. The bamboo steamers, wrapped bouquets, fruit crates and hanging menus help distinguish the shops from a moving bicycle. Their placement is illustrative.

Run `node --test tests/fuyi.test.mjs` to check the source match, sign and product displays, roof and paving geometry, and clearances along the street.

## The median and hospital directory

From the [ride start](https://teozeng.dev/clifford-ride/#fuyi), ride about 32 m and look left. The [Baidu view from the approach](https://map.baidu.com/@12615991.12,2612123.60,19z#panoid=09004800122212280901068496P&panotype=street&heading=76&pitch=-5&l=19&tn=B_NORMAL_MAP) shows a pale metal cabinet, a white circular arrow on red and a mint-green lower panel. [From the speed table](https://map.baidu.com/@12615991.62,2612116.59,19z#panoid=09004800122212280901079746P&panotype=street&heading=61&pitch=-6&l=19&tn=B_NORMAL_MAP) the clipped top catches the sun above a dark, rounded edge. Both views date from 28 December 2022.

[The model](../fuyi-median.js) replaces the generic planting between the one-way streets with three low beds north of 鸿福路. Openings follow the mapped connections at roads 613, 609 and 67. The bed lengths, 5.38 m width, height, leaf colours and sign dimensions are estimates. The directory is an illustration of the photographed layout. Some of the lettering is indistinct, and the English labels are illustrative. See also the [street surfaces](road-wear.md) and [geometry checks](../tests/fuyi-median.test.mjs).

## From the booth to the speed table

Take [the southbound ride](../index.html#fuyi). After about 20 m the clipped median rises in steps on the left. At the end of this bed, turn towards the little windowed booth. Looking up reveals the braced steel frame and the west wall of [hospital No. 1](hospital-west.md#the-west-face-from-福怡路). Continue past the yellow triangles to see the other support between the carriageways.

The [20 October 2019 panorama](https://map.baidu.com/@12615996.24,2612141.50,19z#panoid=09004800121910201045181699R&panotype=street&heading=93&pitch=0&l=19&tn=B_NORMAL_MAP) gives a close view of the pale kiosk and its overhanging lid. The [28 December 2022 panorama facing north](https://map.baidu.com/@12615989.02,2612143.74,19z#panoid=09004800122212280901035056P&panotype=street&heading=15&pitch=12&l=19&tn=B_NORMAL_MAP) resolves the wide base of the lattice support, six pairs of arms, the dark clipped shrubs and the same booth. Turning towards the shops shows a succession of black and yellow blocks linked by striped rails. The [view looking south from the other drive](https://map.baidu.com/@12615991.58,2612098.34,19z#panoid=09004800122212280901105216P&panotype=street&heading=190&pitch=4&l=19&tn=B_NORMAL_MAP) shows scalloped shop shades and another frame in the distance.

The [street fittings](../fuyi-fittings.js) reproduce the two visible spans in both graphics modes. The 34 m frame height, 213–216 m spacing, conductor sag, colours, booth dimensions and planting are estimates. A generated 32-pixel strip softens the wires as they recede. The blocks sit just behind the kerb in the game to keep moving traffic clear. Their spacing and the openings to individual shops are illustrative. No imagery from the panoramas ships in the game.

Run `node --test tests/fuyi*.test.mjs` to check the visible span, collision boundaries, signs and shop geometry.

## The street edge outside the shops

Around 42 m south of [the ride start](../index.html#fuyi), look right past the striped rails. In the 28 December 2022 imagery, [the approach from the north](https://map.baidu.com/@12615990.41,2612131.67,19z#panoid=09004800122212280901054436P&panotype=street&heading=281&pitch=-6&l=19&tn=B_NORMAL_MAP) shows blue, pale and green canvas shades under the trees. [At the speed table](https://map.baidu.com/@12615991.12,2612123.60,19z#panoid=09004800122212280901068496P&panotype=street&heading=246&pitch=-7&l=19&tn=B_NORMAL_MAP) a white scooter stands near the shop windows and a green shade projects over the produce. [Farther south](https://map.baidu.com/@12615991.58,2612098.34,19z#panoid=09004800122212280901105216P&panotype=street&heading=235&pitch=-4&l=19&tn=B_NORMAL_MAP) pale green and grey roller shutters sit below red awnings with light scalloped edges. A small turquoise two-wheeler stands beside the row.

The game places nine scooters on the shop side of the rails, in the gaps between the tree boxes. The paving darkens under their wheels. Three more trees break up the exposed upper windows between the drives and the southern shutters. Both profiles use the same positions. The scooter count, individual colours, tree spacing and the assignment of the shutters to specific shop windows are estimates. This preserves a clear approach to the two hospital drives and keeps the modelled doors accessible.

Run `node --test tests/fuyi.test.mjs` to check the shutter edges against the door handles and the parked scooters against the paving, trees, shop fittings and drive openings.

## South of 鸿福路

The [northbound view](https://map.baidu.com/@12616008,2611769,19z#panoid=09004800122212280857015046P&panotype=street&heading=15&pitch=-6&l=19&tn=B_NORMAL_MAP) on 28 December 2022 shows yellow triangular speed markings before the white pedestrian crossing. Low clipped beds, taller bushes and rounded shrubs repeat under the power lines. The [next view](https://map.baidu.com/@12616008,2611779,19z#panoid=09004800122212280857029426P&panotype=street&heading=65&pitch=-2&l=19&tn=B_NORMAL_MAP) resolves the arched green roof, white uprights, blue and green panels and bench. [Looking back](https://map.baidu.com/@12616008,2611791,19z#panoid=09004800122212280857047396P&panotype=street&heading=105&pitch=-5&l=19&tn=B_NORMAL_MAP), the crossing runs towards a gated entrance under the trees. The board graphics are illustrative. No route numbers or destinations could be read reliably.

The model sets the two pairs of crossings at z = −406 m and −274 m. The [west side of the first](https://map.baidu.com/@12615994,2611791,19z#panoid=09004800122212280846337166P&panotype=street&heading=100&pitch=-13&l=19&tn=B_NORMAL_MAP), [east side of the second](https://map.baidu.com/@12616009,2611654,19z#panoid=09004800122212280856454516P&panotype=street&heading=245&pitch=-15&l=19&tn=B_NORMAL_MAP) and [southern approach](https://map.baidu.com/@12615993,2611643,19z#panoid=09004800122212280846471556P&panotype=street&heading=25&pitch=-12&l=19&tn=B_NORMAL_MAP) give approximate chainages. Both carriageways use the same openings through the seven new beds and the same painted positions for pedestrian and parked-car clearance. The [tower south of the shelter](https://map.baidu.com/@12615994,2611687,19z#panoid=09004800122212280846431236P&panotype=street&heading=52&pitch=6&l=19&tn=B_NORMAL_MAP) gives the dark sloping base, pale diagonal stripes and red and white footings. Its modelled centre at z = −318.6 m, bed lengths, shrub spacing, gate treatment and shelter dimensions are estimates. The shelter sits back on additional paving so pedestrians can pass on the kerb side.

Both profiles were checked at riding height along the two carriageways and across the northern opening. Run `node --test tests/fuyi*.test.mjs tests/crossing-sites.test.mjs tests/parking-pose.test.mjs tests/road-markings.test.mjs tests/tactile.test.mjs tests/zebra-paint.test.mjs` to verify the street geometry, paint and pedestrian clearance.

## Red trays beside 自然之花

[Look across 福怡路 at the bakery](../index.html#survey/-498.9/-696/269/-2/70/1.65). In the 28 December 2022 Baidu panorama the [dark fascia](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800122212280901079746P&from=PC) carries a pale round emblem before the lettering. A tall red stack sits between the [banana stand](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800122212280901079746P&from=PC) and [bakery doors](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800122212280901079746P&from=PC). The [next camera to the south](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800122212280901093496P&from=PC) confirms the order of the two shops. The emblem is partly shaded. Its inner design, the interpretation as nested trays, the sixteen rims and the dimensions are estimates.

The trays fit on the existing sill. The fixed view gained 88 triangles in both Chromium and touch WebKit, with no extra draw calls. Both completed the [16.22 m walk](../tests/fuyi-bakery-walk.cjs) from the shop to the fruit stand with a largest step of 2.87 cm. The sign reuses the shop atlas.
