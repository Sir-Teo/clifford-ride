# 福宁路 · the A区 fork

The residential fork leads west to the older A区 homes and south to 福华五街 and 福华六街. From the [inner fork](../index.html#survey/949/-474/154/-6/61/2.3), look past the signposts towards the [hillside parking](../index.html#survey/958/-459/125/-10/54/2.2). The existing [耀福街 checkpoint](yaofu.md) and its outer approach are unchanged. Street names here follow the game map. Older plates and Baidu labels in A区 also use 福祥.

## Source register

Baidu photographed these views on 2 May 2017. The panoramas are comparison material only. Positions below are rounded game coordinates in metres, with positive Z south.

| Reference | Observations |
| --- | --- |
| [Inside the fork at (948.5, −468.5)](https://map.baidu.com/@12617564.97,2611861.42,19z#panoid=09004800121705021731063719B&panotype=street&heading=145&pitch=-4) and [a second angle from the western arm](https://map.baidu.com/@12617556.45,2611867.29,19z#panoid=09004800121705021731088629B&panotype=street&heading=113&pitch=-4) | Paired green poles. The first carries a split arrow and a 20 disc. The second carries a crossed-out horn with a small blue [请勿开远光灯 plate](https://mapsv0.bdimg.com/?qt=pdata&pos=2_5&z=4&sid=09004800121705021731063719B&from=PC). |
| [At (960.2, −461.2)](https://map.baidu.com/@12617577.72,2611853.6,19z#panoid=09004800121705021734298319B&panotype=street&heading=100&pitch=-10) | A round traffic mirror and two bins at the first parking space. [The lower frame](https://mapsv0.bdimg.com/?qt=pdata&pos=2_1&z=4&sid=09004800121705021734298319B&from=PC) also shows a light-coloured scooter, two dark and white cones and twin drains. |
| [At the north end of the row](https://map.baidu.com/@12617584.15,2611832.64,19z#panoid=09004800121705021734242499B&panotype=street&heading=123&pitch=-10), [midway](https://map.baidu.com/@12617587.14,2611824.42,19z#panoid=09004800121705021734227589B&panotype=street&heading=95&pitch=-6) and [opposite the lower end](https://map.baidu.com/@12617591.39,2611802.6,19z#panoid=09004800121705021735023489B&panotype=street&heading=67&pitch=-6) | Perpendicular parking against the hillside beyond the edge of the running lane. Unpainted concrete, a kerb behind the vehicles and spaces between groups. Some vehicles face the road and others face the slope. |
| [Fifth Street mouth](https://map.baidu.com/@12617569.24,2611850.85,19z#panoid=09004800121705021731023279B&panotype=street&heading=256&pitch=-8) and [looking back towards the strip](https://map.baidu.com/@12617553.16,2611847.88,19z#panoid=09004800121705021730553269B&panotype=street&heading=95&pitch=-11) | The no-entry sign and blue and dark bins stand on the shaded north verge. A short yellow and black band crosses the side road. |
| [Sixth Street junction at (968.1, −416.3)](https://map.baidu.com/@12617586.31,2611804.97,19z#panoid=09004800121705021734177749B&panotype=street&heading=271&pitch=-9) | A red hydrant against the vegetation and a [second striped rubber band](https://mapsv0.bdimg.com/?qt=pdata&pos=2_2&z=4&sid=09004800121705021734177749B&from=PC). |

## Fit and measurements

The forecourt spans approximately 44.1 to 90.65 m along road 48. The old pavement slopes into it at both ends. Two of the original parked vehicles move out of the running lane. Ten additional vehicles follow the photographed groups, with a gap by the retained lamp. The number, makes, colours and precise placement are illustrative. The mirror uses the scene lighting. The exact sign dimensions, kerb offsets, hydrant position, scooter pose and strip locations at X 941.86 and 966.2 are estimates.

The height adjustment affects eleven grid heights in three rows at Z −448, −436 and −400. Its full triangle support stays inside the estate, south of the security point. The largest rise is 0.50 m and the largest cut is 0.17 m. The scene recomputes 40 A区 home bases by up to 0.26 m to keep them on the slope. Heights are inferred for riding and step continuity. The photos establish the street layout but give no surveyed levels.

| Sampled portion | Previous | Revised |
| --- | ---: | ---: |
| Final 29.5 m of Fifth Street, maximum crossfall | 5.7% | 3.9% |
| Final 55.4 m of Sixth Street, maximum crossfall | 4.1% | 3.3% |
| Same section of Sixth Street, maximum longitudinal grade | 14.0% | 10.7% |

The measurements use the road edges and centreline every 25 cm, with longitudinal heights compared 2 m apart. The 13% crossfall at the far end of road 48 around (945, −496) lies outside the barriers and is deliberately excluded.

Run `node --test tests/funing-inner.test.mjs tests/funing-grade.test.mjs tests/speed-humps.test.mjs tests/aqu*.test.mjs`. These check the grid envelope, homes, both strip contacts, all vehicle corners, tyre heights and the pavement at both ends in compact and full modes. For the estate ride diagnostic, select `^(48|689|690|691)$` in each quality mode.

## From the playground bend to the inner fork

[Face the bins at 福华五街](../index.html#survey/954/-453/333/-7/72/1.55). In the 2 May 2017 [western panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021734298319B&from=PC) a bicycle leans beside the blue bin. Across the road the [mirror, scooter and striped cone](https://mapsv0.bdimg.com/?qt=pdata&pos=4_3&z=5&sid=09004800121705021734298319B&from=PC) identify the head of [the hillside parking strip](https://mapsv0.bdimg.com/?qt=pdata&pos=4_4&z=5&sid=09004800121705021734298319B&from=PC). The bike reuses the existing frame. Its colour, position and lean are estimates. The panorama records one day of parking.

The old walking line passed through the parked row. The revised route uses the kerb behind the cars. Two short paved connections join the ends to the regular pavement. One widens behind the bins and mirror. Their shape and the small shifts to planting are inferred for clearance. The photos do not establish the full path behind the cars. The [route calculation](../funing-walk.js) uses distance along each segment to keep a steady walking speed through the turns.

The [northern walk](../tests/funing-north.cjs) starts at the final point of the [playground walk](../tests/tianhu-footway.cjs). It heads north on the west side, crosses at station 22 inside the fork and returns past the parking on the east side. The entire route is sampled against the estate polygon. It does not pass the checkpoint. The road 48 crowd sweep covers both directions on both sides from station 22 to 694. The outer approach and random turns at side streets are outside that test.

## 福祥五街 and 福祥六街

The [A区 street names](aqu-evidence.md) are used in the ride. Imported roads 691 and 690 still carry the 福华 prefix. Both are only 5.5 m wide. A fixed conversation offset placed pairs against the angled cars. They now stand closer to the road centre along occupied stretches and return to the edge over three metres. The gaps and offsets are gameplay estimates for the modelled cars.

[Look north from the Sixth Street bend](../index.html#survey/971/-406/336/-23/80/3.1). The 2 May 2017 Baidu view has a [cover close to the planting](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021734177749B&from=PC) and [another nearer the centre line](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021734177749B&from=PC) in the opposite direction. The [strip across Sixth Street](https://mapsv0.bdimg.com/?qt=pdata&pos=4_5&z=5&sid=09004800121705021734177749B&from=PC) and [hydrant beside the bamboo](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021734177749B&from=PC) locate the corner. The model now keeps the planting behind the hydrant and off the pedestrian route. The covers replace one generic casting, with estimated offsets and the game's existing iron texture.

## Concrete along the parking row

[Look south across the first few spaces](../index.html#survey/965.95/-441.87/125/-16/59/2.2). The [north view](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800121705021734242499B&from=PC) and [next angle](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800121705021734227589B&from=PC) show pale concrete continuing beneath the cars to a raised edge at the planting. The pavement width, slope and concrete texture scale are estimates.

The texture now runs across the full parking depth. Adjacent strips share the same terrain samples. Each sharp edge of the kerb keeps separate normals. Across the 46.55 m row this reduces the parking and kerb surfaces from 2,120 to 756 vertices, saving 43,648 bytes of vertex attributes. The 1,060 triangles keep the same diagonals for tyre contacts. The minified module grew 36 bytes gzipped. Both profiles retained their draw counts and completed the 1,145 m [return walk](../tests/funing-north.cjs) with a maximum height change below 13 cm.
