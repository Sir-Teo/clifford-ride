# 学院路 to 祈福食街 Gate 3

[Look east from 学院路](../index.html#westdrive). On foot, follow either side of the black and yellow divider under the food street sign. The parking entrance is on the right under the fans. Continue between the stone spheres to the shop windows, then return along the other side. The blue 86 plate is opposite 65.

## Locating the west end of 名家五街

[食遍番禺, 20 February 2018](https://www.sohu.com/a/223311737_675083) places 大龙燚 at 学院路45号 beside Gate 3. The [2017 registration for 钟村阳向王饮食店](https://dianzhangzhipin.com/company/1HZ42dy6.html) groups 学院路45, 47 and 49 with 祈福名家五街65 and 祈福名家六街74 and 76. This fits the 65 plate beside the red advertisement. The model shows the arrow pointing back toward the avenue. The actual restaurant door and the current tenant are uncertain.

The street series below was photographed on 4 November 2019. Coordinates are metres in the game, with X increasing east and Z south. The links use Baidu's own projected camera positions. The local estimates use the registered 学院路 centreline and the avenue crossing as controls. The gate is between towers 10 and 19.

| View | X, Z | What survives in the model |
| --- | --- | --- |
| [Approach](https://map.baidu.com/@12616807.37,2612161.0,19z#panoid=09004800121911041003395588V&panotype=street&heading=90) and [offset](https://map.baidu.com/@12616805.67,2612169.15,19z#panoid=09004800121911041004377368V&panotype=street&heading=107) | 251.49, −745.61 and 249.93, −753.15 | Flared approach and repeated low lane dividers. |
| [Entrance](https://map.baidu.com/@12616817.59,2612162.88,19z#panoid=09004800121911041003427748V&panotype=street&heading=90) and [sign detail](https://mapsv0.bdimg.com/?qt=pdata&pos=1_6&z=4&sid=09004800121911041003427748V&from=PC) | 260.89, −747.35 | Bowl, green skirt, 3 medallion, CAVE CLUB arches on the left and red trim on the right. |
| [Bridge](https://map.baidu.com/@12616829.85,2612163.23,19z#panoid=09004800121911041003456498V&panotype=street&heading=91) | 272.17, −747.67 | The approach continues under a short span. |
| [Inner court](https://map.baidu.com/@12616837.23,2612162.75,19z#panoid=09004800121911041003487218V&panotype=street&heading=100) and [reverse](https://map.baidu.com/@12616837.23,2612162.75,19z#panoid=09004800121911041003487218V&panotype=street&heading=270) | 278.96, −747.22 | Stone spheres, shop awnings, square piers and vehicle turn. The [garage header](https://mapsv0.bdimg.com/?qt=pdata&pos=1_6&z=4&sid=09004800121911041003487218V&from=PC) has a 5 speed restriction and 2.2 m clearance. |
| [Street plate](https://mapsv0.bdimg.com/?qt=pdata&pos=1_4&z=4&sid=09004800121911041003487218V&from=PC) and [adjacent angle](https://mapsv0.bdimg.com/?qt=pdata&pos=1_3&z=4&sid=09004800121911041003487218V&from=PC) | Same court | The red 名家五街 marker and 86 at the corner provide the western address anchor. |

The [28 December 2022 crossing](https://map.baidu.com/@12616789.44,2612162.2,19z#panoid=09004800122212280822169676P&panotype=street&heading=90) and [Bilibili footage at 03:56–04:01](https://www.bilibili.com/video/BV18R4y1A7tP/?t=236) help identify the avenue between the two developments. The film cuts between the canopy and the avenue. The visible 布多斯 and 酒拾烤肉 signs cannot yet be pinned to a particular bay. The [earlier filmed junction](wonderland-crossing.md) remains unconnected beyond the eastern glazing.

## Reconstruction limits

The [west opening](../wonderland-west-plan.js) changes the ground boundary, collision segments and both roofs together. The ramp apron is covered. The rest of the slot is open to daylight except for the low bridge. The camera series supports a forecourt ending near X 291 and shops around X 300. The bridge height, exact bay divisions, fan positions, tree species and planting are estimates. The dark return beside the shops suggests another passage. Its direction and level are unresolved. The garage ends at the shadow line. No underground drive is modelled.

## Repeating the walk

With the game served locally, run `node tests/estate-west.cjs` and `WEBKIT=1 node tests/estate-west.cjs` using the same Playwright setup as the other estate checks. Both routes cover the road, the shaded walk, both sides of the divider, the parking turn and the return to the avenue. The total is about 222 m. The largest measured height change in one tick was 12.8 cm.

The Walk button in the Gate 3 view starts beside the divider at X 259.2, Z −748.6, facing east. In the offline test, the same forward input reached X 282.71 in Chromium and WebKit. The first frame on that view measured 450 calls and 596,958 triangles in compact WebKit at 390 × 844, and 851 calls and 1,755,368 triangles in full Chromium at 1280 × 750. These are renderer counts, not measured frame rates on physical phones. The north façade from X 417.78, Z −907.48 remains expensive in full mode, with 10.1 million triangles including shadows in the wide survey view.

The combined gate, deck, northern and southern frontage and 月明轩 changes raised compressed application code from 3,043,040 to 3,049,939 bytes. Compressed world data stayed at 841,318 bytes. Both entry points still start in 3D without downloading the separate map code.

## Gate 3 north kerb

[Look towards 86](../index.html#survey/275.4/-748.64/49/-19/68/1.69). The 4 November 2019 Baidu views show a pale step and dark edge strip [under the bridge](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121911041003456498V&from=PC) and [beside the pier](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121911041003487218V&from=PC). The [next tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121911041003487218V&from=PC) shows a long dark trough with the striped paving still visible in front. The walk now rises 8.2 cm above the drive. The height, transitions at the façade and east square, 14 cm strip and 98 cm planter depth are estimates. Narrowing the planter keeps the line at Z −752 clear behind the pier. The edge adds 60 triangles using existing materials. The [film cut](wonderland-crossing.md) still leaves the connection to the inner passage uncertain.

Desktop Chromium and touch WebKit completed the 221.88 m loop in 875 steps. Peak sideways deflection fell from 10.5 cm to 1.5 cm on each profile. Maximum vertical change was 12.76 cm per tick.
