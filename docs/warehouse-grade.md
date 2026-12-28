# 中创汇 · The road into the loading yard

[From the two red offices](../index.html#survey/1229/-648/118/8/75/2.1) the road runs southwest to [the gate](../index.html#survey/1201/-592/207/0/66/1.8) and [the row of loading doors](../index.html#survey/1204/-564/174/0/68/2). The game measures distance along road 1064 in the opposite direction, starting in the yard and increasing towards 市广路.

## Evidence and uncertainty

The [2019 view along the narrow drive](https://map.baidu.com/@12617869.81,2612056.13,19z#panoid=09004800121911041706440598V&panotype=street&heading=119&pitch=8) and [the 2022 entrance](https://map.baidu.com/@12617870.97,2612055.05,19z#panoid=09004800122212271106374546P&panotype=street&heading=122&pitch=10) show adjoining shopfronts, a vehicle passage and similar storey lines. In November 2019 the [approach to the gate](https://map.baidu.com/@12617836.41,2611996.5,19z#panoid=09004800121911041706537558V&panotype=street&heading=200&pitch=0) led to [an open vehicle court](https://map.baidu.com/@12617826.74,2611978.54,19z#panoid=09004800121911041707020448V&panotype=street&heading=174&pitch=0). [Looking back towards the sheds](https://map.baidu.com/@12617837.27,2611968.29,19z#panoid=09004800121911041707508038V&panotype=street&heading=161&pitch=0) shows a long, nearly level door line in front of a wooded hill. See the [footprint and aerial evidence](warehouse-fronts.md) for the placement of the numbered buildings.

**All elevations and slopes here are modelling estimates.** The photographs give no surveyed heights or ground profile under the roofs. The largest change to the game's 12 m terrain grid is a lowering of 16.1 m by the back of the southern hall. Of 508 changed vertices, 100 drop by more than 10 m and the largest increase is 45 cm. These differences describe a correction to the simulated terrain. No earthworks of that size have been verified on site.

## How the surfaces meet

[The terrain adjustment](../warehouse-grade.js) follows the road between the showrooms and the yard. It keeps the loading apron near 17.05 m in game coordinates. The hill starts to rise again under the southern hall, roughly parallel to its long front. The short, steeper section behind that building reaches a 53% gradient. In the original terrain, triangles in the area with changes above 1 m reached 35%. The hill is outside the street network. A separate steep bank by 耀福街 retains its previous maximum gradient within rounding.

| Measurement in the game | Before | After |
| --- | ---: | ---: |
| Peak incline on road 1064 | 13.2% | 7.2% |
| Height difference across the 6.83 m entrance between 1栋 and 2栋 | 0.89 m | 0.16 m |
| Difference between the two office roof heights | 3.41 m | 0.64 m |
| Terrain range under the south hall, source building 5363 | 14.18 m | 6.73 m |
| Terrain range under the adjoining hall, 5364 | 8.54 m | 1.42 m |

The western transition reduces the range along building 5357 from 6.03 m to 3.30 m and along 5358 from 9.86 m to 9.33 m. The steepest part of the short end of 5358 now reaches 29%. The two showroom foundations and the adjacent public roads retain their grades.

## Repeating the checks

Run `DENSE_ROADS=1 node --test tests/{warehouse-grade,warehouse-fronts,showrooms,road-relief,map-snapshot}.test.mjs`. [The local tests](../tests/warehouse-grade.test.mjs) bypass the adjustment by varying a single reference sample, then restore it for comparison. They check the road centre and both edges every 10 cm, the gate and drive, both aprons, nearby roads, the hill triangles and the restored map. They also test each loading roof at the corners, terrain grid points and every intersection with a terrain triangle edge. With a 1 m margin beyond the walls and 25 cm allowed for the roof assembly below each eave, the heights clear the terrain by at least 2.06 m on the south hall and 6.26 m on the adjoining hall.
