# 倚湖湾 5座 and 6座

Ride east along 倚湖路 past [the palms at 5座](../index.html#survey/305.55/923/0/12/79/1.8) and [the ramp at 6座](../index.html#survey/349.1/919/0/7/70/1.86). Turn north [through the parked cars](../index.html#survey/384/921/0/4/74/1.86) and look back [from 环湖南路](../index.html#survey/384/872/180/6/74/1.86). The unnamed connection is road 331 in the ride. Both ends and all four sides of both towers are inside 祈福新邨.

## What the photographs show

* Baidu on 2 May 2017 shows [the two date palms and white 5 marker](https://map.baidu.com/@12616863.62,2610353.52,19z#panoid=09004800121705021554431559B&panotype=street) and [the right side of the lobby](https://map.baidu.com/@12616871.31,2610353.84,19z#panoid=09004800121705021554416899B&panotype=street). A light glass A plaque is fixed to the stone wall. A black and yellow rail rests on striped blocks in front of the hedge. Blue and white cones and a red flower tub mark the eastern end.
* [The west approach to 6座](https://map.baidu.com/@12616912.22,2610353.38,19z#panoid=09004800121705021554337159B&panotype=street) shows black rails turning towards the steps behind a flowering planter. [The front](https://map.baidu.com/@12616923.29,2610353.29,19z#panoid=09004800121705021554316829B&panotype=street) shows the white marker, the letter B, carved piers, warm entrance lights and rounded corner bays. [Looking into the east garden](https://map.baidu.com/@12616936.27,2610354.41,19z#panoid=09004800121705021554291619B&panotype=street) reveals two pairs of small windows, a globe lamp and the narrower stair balconies.
* [The southern turn](https://map.baidu.com/@12616951.42,2610357.51,19z#panoid=09004800121705021558532639B&panotype=street) and [the alley looking north](https://map.baidu.com/@12616951.42,2610367.12,19z#panoid=09004800121705021559067019B&panotype=street) show the red paving and four perpendicular spaces on each grass-paver bed. One silver saloon shows its rear. Scooters occupy both verges farther north. [The park end](https://map.baidu.com/@12616951.83,2610407.48,19z#panoid=09004800121705021557401509B&panotype=street) shows another brick surface, striped bollards, a red and white chain and a portable blue 消防通道 禁止停车 notice.
* The [Esri roof view](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427187) and [adjacent tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227778/427188) help locate the tower pair. The [shoreline evidence](shore-evidence.md) identifies the western sequence in a Bilibili preview. Neither source resolves the south doors as well as the street photographs.

## Fit and uncertainty

The [site overlay](../yihu-pair-plan.js) keeps the original 1126 and 1128 footprints, 30-storey estimates and crowns. The upper balconies are difficult to count in perspective. The model repeats four glass panels per side for 28 residential tiers above a double-height base. The two south entrances face 倚湖路 at x 305.55 and 355.65. Moving the second door from the side wall leaves a solid return facing the scooter lane. The narrower 6座 forecourt calls for a 1.78 m recess. Both letter plaques fit on the existing shared number sheet.

The camera tracks run several metres south of the game kerbs. [The gardens and street furniture](../yihu-pair-garden.js) follow the game ground and kerbs. Bed lengths, ramp slopes, scroll patterns, colours, tree sizes, exact parking positions and scooter count are estimates. The arrangement reuses 13 existing cars, moves two trees clear of the grass pavers and omits the temporary delivery tricycle. The movable fire-lane barriers leave a central gap for bicycles. The photographs establish a historical arrangement, and parked vehicles and portable barriers can change.

[Regression checks](../tests/yihu-pair.test.mjs) cover the entrance faces, estate boundary, balcony glass, surviving palms, tyre support, car clearances, garden approach and both brick surfaces. Repeat the rides with traffic disabled using [the estate ride tool](../tools/estate-rides.cjs).

```sh
node --test tests/yihu*.test.mjs tests/shore*.test.mjs tests/tower-entry.test.mjs tests/parking-pose.test.mjs
SELECT='^(5|19|331)$' QUALITY=compact node tools/estate-rides.cjs
SELECT='^(5|19|331)$' QUALITY=full node tools/estate-rides.cjs
```

Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Imagery linked for comparison only.

## Flower tubs beside the two entrances

[Stand by the ramp](../index.html#bike/347.38/917.63/0). The [west approach to 6座](https://map.baidu.com/@12616912.22,2610353.38,19z#panoid=09004800121705021554337159B&panotype=street&heading=0&pitch=-17) shows pointed pink and red clusters over dark foliage beside the black rail. Looking back towards [5座 from the next stretch of 倚湖路](https://map.baidu.com/@12616884.95,2610354.44,19z#panoid=09004800121705021554391619B&panotype=street&heading=325&pitch=-15) separates the projecting rim and two narrow bands below it. The May 2017 photographs leave the plant species unclear. The game estimates 18 clusters of seven folded leaves per tub and retains the original stops beside the walk.

The [planter helper](../yihu-pair-garden.js) also supplies the three tubs farther east. Across all five, 126 double-sided leaf faces per tub replace 13 spheres per tub. Including the extra trim at 5座 and 6座, the change saves 24,432 source triangles on desktop and 252 in compact mode. The module grew by 360 bytes under gzip -9. In the 6座 close-up from (348.36, 19.906, 917.71), submitted triangles fell from 3,887,007 to 3,866,241 in desktop Chromium and rose from 368,111 to 368,171 in compact WebKit. Draw calls changed from 761 to 760 and stayed at 189 respectively. These whole-view counters include other street work in progress.

Both profiles completed the 69.65 m return walk from the ramp mouth to the 5座 planter and back with no WebGL errors. The [planter test](../tests/yihu-pair.test.mjs) checks the cluster positions, overhang and original collision lines.

## Walking the 6座 return

The May 2017 [approach behind the tricycle](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021554337159B&from=PC) and [adjacent view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021554337159B&from=PC) show the dark, closely spaced uprights and horizontal lines turning behind the flowers. The [entrance view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021554316829B&from=PC) shows three dark stair edges. The exact connection is obscured. The game estimates the post spacing and uses three 33 cm treads on the eastern return to meet the forecourt. The walk follows both slopes, the flat turn, the steps and the 12 cm paving beside them.

[The walk check](../tests/yihu-pair-ramp.cjs) covers 21.18 m out and back from the street. Desktop Chromium and mobile WebKit both recorded a maximum 12.3 cm change per tick and no WebGL errors. At [the planter](../index.html#survey/348.36/917.85/14/-9/67/1.68), crossed post faces and shared corner uprights saved 98 submitted triangles including the added railing and treads. Calls stayed at 907 and 431 respectively. The garden module grew by 365 bytes after minification and gzip -9. No extra textures are needed.
