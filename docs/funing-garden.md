# 福宁路 between 福华十七街 and 福华十八街

Follow [福宁路](funing-road.md) south towards 绿怡南路. The small garden lies on the right before the junction with 福华十八街. The pink planting ring and low white stone bench face the two housing blocks across the street.

## Evidence

These are Baidu street panoramas dated 2 May 2017. Headings are approximate. The coordinates in the notes are metres in the game, with positive Z south.

| Camera | Visible details |
| --- | --- |
| [West from 福宁路 at Z 9.7](https://map.baidu.com/@12617807.03,2611344.52,19z#panoid=09004800121705021721359879B&panotype=street&heading=270&pitch=-6&l=19&tn=B_NORMAL_MAP) and [Z 20.1](https://map.baidu.com/@12617807.04,2611333.24,19z#panoid=09004800121705021721340669B&panotype=street&heading=270&pitch=-6&l=19&tn=B_NORMAL_MAP) | Red-leaf bed, palms, short cycads, globe lamps, light-coloured stone seat next to a tall street lamp and a yellow table across the street. Looking east shows the flush parking strip beside a plain white wall. |
| [North side of the sand bed](https://map.baidu.com/@12617783.17,2611356.31,19z#panoid=09004800121705021645552299B&panotype=street&heading=180&pitch=-6&l=19&tn=B_NORMAL_MAP) and [the second angle](https://map.baidu.com/@12617775.5,2611355.81,19z#panoid=09004800121705021645522889B&panotype=street&heading=140&pitch=-6&l=19&tn=B_NORMAL_MAP) | Red curved slide with a yellow outer stripe, climbing coil, small ladder, dark blue posts, stairs, yellow rails and a decorated panel. Light benches on the north edge. The slide faces the garden and exits inland. |
| [17th Street near the corner](https://map.baidu.com/@12617795.1,2611356.75,19z#panoid=09004800121705021646013069B&panotype=street&heading=270&pitch=-20&l=19&tn=B_NORMAL_MAP) and [18th Street opposite the garden](https://map.baidu.com/@12617797.69,2611314.79,19z#panoid=09004800121705021705292419B&panotype=street&heading=270&pitch=-24&l=19&tn=B_NORMAL_MAP) | A transverse black and yellow strip on each side street west of the junction. Also the bench on the southern side and globe lamps around the path. |
| [The junction from the south](https://map.baidu.com/@12617806.19,2611308.78,19z#panoid=09004800121705021721303019B&panotype=street&heading=15&pitch=-7&l=19&tn=B_NORMAL_MAP) and [the second frontage](https://map.baidu.com/@12617806.18,2611321.12,19z#panoid=09004800121705021721321839B&panotype=street&heading=169&pitch=-5&l=19&tn=B_NORMAL_MAP) | Cars use the paved inset east of the travel lane. There are breaks in the planting at the entrances. |

[Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227765/427198) provides a plan check for the tree cover, roofs and street alignment. The canopy obscures much of the play area. No imagery is included in the game.

## Estimates and checks

Two northern views and the west-facing view place the play unit around (1149.4, 6.9). Its dimensions, the simplified relief on its panel, the shapes of the sand and planting beds, tree species, colours and precise counts are inferred. The four unmarked parallel car positions reuse the existing fleet. The southernmost space moved north to clear the warning tiles and zebra. The number and order of the parked vehicles do not represent a current parking survey. The two short rubber strips use complete road cells at X 1158.0 and X 1161.1. Their exact offsets, module counts and heights are estimates. The existing wider tables on 福宁路 remain in place.

The previous parking terrace ended at Z 8 with a drop of about 2.75 m in the next 12 m. The photographs show a continuous approach with cars pulled up against the street edge. They provide no surveyed elevations. Twelve vertices in the two rows at Z 8 and Z 20 redistribute the drop between the original levels at Z −4 and Z 32. The columns run from X 1154 to X 1214. Every affected triangle lies inside the estate. This leaves the upper parking datum and the main 18th Street running surface intact.

At stations 602–664 m on road 48, a 2 m sample every 25 cm along the centre and both road edges gives a maximum longitudinal grade of 10.6%, previously 22.9%. Maximum crossfall here is 2.5%. A separate 13% crossfall near (945, −496) is at the far north of the road and outside this adjustment.

Run `node --test tests/funing-garden.test.mjs tests/funing-grade.test.mjs tests/parking-pose.test.mjs tests/speed-humps.test.mjs`. The tests include source guards, the surrounding terrain cells and roof corners, both tyre tracks and each wheel's response to the side-street strips. The local estate ride check uses `SELECT='^(48|258|708|709)$'` in both rendering modes.

## Day visitors and the link from 祈福天湖路

[Look across the sand](../index.html#survey/1160/12/298/-8/73/2.3). At the 9.7 m camera above, the [playground panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021721359879B&from=PC) shows a group at the steps beyond the globe lamp. The [adjacent cycad](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021721359879B&from=PC) and [bench](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800121705021721359879B&from=PC) place this in the garden south of 十七街. Three daytime visitors reuse the existing standing models. Their heights, clothes, poses and positions are estimates.

Across the road, [parked cars](https://mapsv0.bdimg.com/?qt=pdata&pos=4_4&z=5&sid=09004800121705021721359879B&from=PC) sit beside [the white wall](https://mapsv0.bdimg.com/?qt=pdata&pos=4_3&z=5&sid=09004800121705021721359879B&from=PC). The model gives walkers a continuous line behind the cars. The short extensions to the raised paving are gameplay estimates. They remove the drop between the narrow strip and the existing footway without changing tyre heights.

The [pedestrian sweep](../tests/luyi-east-people.cjs) exercises both sides of road 48 from station 567.02 to 694 m. In 21,780 samples per browser it found 2,220 obstructed positions in full Chromium and 2,132 in compact WebKit before the change, and zero afterwards. This measures the ordinary walking and conversation paths. It does not cover the northern section of 福宁路 or random turns into side streets.

The pale approach to the sand is inferred. It spans the 21 cm drop at the grass edge with a short slope at the street end. Its width, slab spacing and location at Z 4.35 are estimated for play. The [continuous walk](../tests/tianhu-footway.cjs) starts northwest of the circle, turns onto the inner side of 祈福天湖路 and follows 福宁路 behind the parked cars. It crosses near 绿怡南路, returns to the garden and reaches the sand from the west pavement of 福宁路. It ends near the bend at 福华十六街. The test samples the whole route against the estate outline every 20 cm or less.

At (1170, 15) facing 255°, full Chromium changed from 1,966 calls and 5,875,659 triangles to 1,967 and 5,881,857. Compact WebKit changed from 855 calls and 1,547,799 triangles to 856 and 1,547,551. These figures include the simultaneous residential changes and visible people.

## The spiral from 十七街

[Look south across the sand](../index.html#survey/1150.1/1.72/188/-3/62/1.57). In the May 2017 views, the [north face](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021645552299B&from=PC) has a yellow return rail over the coil, a decorated panel under a [yellow curved hood](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800121705021645552299B&from=PC) and a blue ladder. Compare the [slide beside it](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121705021645552299B&from=PC) with [the next angle west](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021645522889B&from=PC). The low mouth turns east towards the ladder on the near side of the post. The previous model had the descent reversed. The new curve joins short landings at both ends and the collision outline follows the curve's bounds. Dimensions, the simplified face motifs and rail bends are estimates.

At this view the new hood and slide saved 250 triangles in full Chromium and 226 in compact WebKit. Draw calls held at 540 and 238. The garden module grew by 379 bytes when compressed separately with gzip. Both browsers completed the 705.28 m approach test with a largest step of 12.42 cm. The [geometry test](../tests/funing-garden.test.mjs) checks both openings for posts, the join heights and the clearance above the sand.

## Climbing coil and panel on the sand

[Face the ladder from 十七街](../index.html#survey/1149.35/0/180/-2/68/1.66) or [look across the slide exit](../index.html#survey/1146/3/152/-9/68/1.55). The [upper](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800121705021645552299B&from=PC) and [lower](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021645552299B&from=PC) parts of the May 2017 panorama show a spotted red arch, a palm, a small panda-like figure and a round blue face above the ladder. The yellow coil appears to make five turns. The [side view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021645522889B&from=PC) shows red below the exit. The artwork is simplified. The rail diameter, brackets and shape of the foot under the exit are estimates.

The coil shares vertices between sections and the sand uses a centre fan. Across six camera positions in each profile, draw calls stayed unchanged and rendered triangles fell by 226–314 in full Chromium and 164–314 in compact WebKit. The [garden walk](../tests/funing-garden-walk.cjs) covered 137.46 m between the two side streets and 福宁路 on both profiles. The largest step measured 12.99 cm.
