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
