# 环湖西路 · the grass verge opposite the lookout

[Look west from the road](../index.html#survey/236/779/270/-4/69/2.3), [walk between the gates](../index.html#survey/231/779.7/263/-3/67/1.8) or [face north along the verge](../index.html#survey/234/803/3/-3/65/2.06). The path reaches 豪景西路 between the last two groups of [湖畔豪庭 villas](hupan.md). The [lookout, parking and ring walk](lake-recreation.md#环湖西路-parking-and-walk) lie across the road.

## What anchors the reconstruction

* The [2 May 2017 approach](https://map.baidu.com/@12616790.29,2610531.42,19z#panoid=09004800121705021605477849B&panotype=street&heading=270&pitch=-9) shows palms on grass in front of a continuous clipped hedge, white posts with alternating heights and darker panels above a light horizontal band. The [blue board](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800121705021605477849B&from=PC) and [second board farther south](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021605372109B&from=PC) both show the crossed circle, 交通要道 and 禁止停车. They reuse the existing [parking notice](../fuyi-span.js). The smaller English line above NO PARKING is unresolved.
* The [next view](https://map.baidu.com/@12616790.29,2610517.00,19z#panoid=09004800121705021605457119B&panotype=street&heading=252&pitch=-9) shows the dark metal gate, circular covers, a low spray of leaves in a curved planting bed and a drain at the kerb. Looking [back through the gap between palms](https://map.baidu.com/@12616790.30,2610506.49,19z#panoid=09004800121705021605442409B&panotype=street&heading=286&pitch=-11) confirms the order of the two covers and the position of the gate between garden walls.
* The [May 2022 Bilibili flight from 1:15 through 1:40](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=75) shows the southern villas, roofs, individual pools and tree belt in successive frames. Canopies obscure the verge. The street photos determine the details down at road level.

## Fitting and limitations

The two Baidu camera centres bracketing the gate project to local z 775.21 and 784.93. Register them against the last garden opening at x 222, between z 776.3 and 780.7. The game uses the midpoint, z 778.5. Palm heights, fence infill, hedge depth, sign stations, inlet spacing and the extent of the grass are estimates. The gate appears closed in 2017. In the game its two leaves fold open to preserve the cross-estate walk. This is a gameplay choice and says nothing about present access.

[The verge](../lakeview-verge.js) moves the palm row and loose bushes back from the kerb, leaves the street lamp and its bracket in place and keeps the two existing grates on the road surface. A generated bench at z 803 obstructed the new route in the full build. Both graphics profiles now leave the grass shoulder clear. Road 621 and the original villa lot outlines stay unchanged.

[The continuous walk](../tests/lakeview-verge.cjs) crosses to the villa lane and back, threads between the parked cars, reaches the circular path and returns along the promenade. It also walks the full shoulder in both directions. In Chromium and touch WebKit the same walker covered 759.32 m with a maximum step of 14.46 cm. [Doorway and sign checks](../tests/lakeview-passage.test.mjs) and [drainage checks](../tests/drains.test.mjs) cover both sides of the street.
