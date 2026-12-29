# 绿怡八街 · both sides of road 590

From [绿怡东路](../index.html#survey/98.4/-148.4/275/-3/58/2.36), follow the blue arrow west between the houses. The dark car beyond the speed strip sits under trees on the left. Walk through the [north gate approach](../index.html#survey/-27.4/-150/341/-34/68/2.34) and continue to [祈福大道](../index.html#survey/-130.17/-145.95/90/-4/58/2.4).

## Where the trees stand

Both ends of the street appear in Baidu's 3 May 2017 survey. At the east bend, the [trunks by the arched entrance](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705030938138829B&from=PC) continue down [behind the black car](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030938138829B&from=PC). The next position shows the [opposite screen and trees](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800011705030938119969B&from=PC). At the west end [both lines of trunks](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030956398689B&from=PC) continue over [the angled cars](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030956398689B&from=PC).

The [2022](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227763/427182) and [2025](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227763/427182) aerials show a broken band of crowns across the middle of the street. The [intermediate comparison](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227763/427182) shows how much foliage obscures the kerbs. Dates follow [local imagery metadata](kangyi-unmatched.md). The [Jiwu picture](https://img13.jiwu.com/xqablum/20/201805/015/158391_m.jpg) supports the form of the entrances in the district. It does not establish an address on Eighth.

The [street fit](luyi-seven.md) keeps Baidu station coordinates separate from the game grid. For a first approximation, subtract 12616534 from the Baidu X and divide by 1.087. Subtract the Baidu Y from 2611355 and divide by 1.081 for the southward coordinate. Register the corners and house rows against the street before positioning individual trees. The aerial comparison uses local metres east and south of 113.323° E, 22.9652° N.

## The walking surface

Sixteen existing trees now occupy the strip between the parked cars and the walls. Exact spacing, crown size and the slopes of the short walks are estimates. The model retains 22 cars and leaves the gate openings clear. The narrowest walk at the east end bends around the corner room. Both outer corners of its tiled ramp meet the curve of the lane.

The [street test](../tests/estate-eighth.cjs) starts at 绿怡东路 and visits each of the 40 gates on foot before reaching 祈福大道. The route measures 677.58 m. At a 50 ms controller step the largest height change was 3.8 cm in both desktop Chromium and touch WebKit. Run with a local unbundled server at `RIDE_URL`.

```sh
node --test tests/luyi*.test.mjs tests/qinglu.test.mjs
node tests/estate-eighth.cjs
WEBKIT=1 node tests/estate-eighth.cjs
```
