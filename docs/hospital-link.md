# Hospital link above the service drive

Between 一号楼 and 二号楼, internal drive 612 passes beneath an enclosed gallery. Ride in either direction, starting near (−302, −742) for the southbound view or (−302, −685) for the northbound view.

## What the street views establish

* The [4 November 2019 north approach](https://map.baidu.com/@12616199,2612138,19z#panoid=09004800121911041628299898V&panotype=street&heading=180&pitch=12&l=19&tn=B_NORMAL_MAP) shows arched dark windows over the lane and flanking colonnades, a transverse drain, a no-horn sign and a 20 km/h sign.
* [Under the link](https://map.baidu.com/@12616199,2612126,19z#panoid=09004800121911041628322138V&panotype=street&heading=113&pitch=6&l=19&tn=B_NORMAL_MAP), the road continues beneath a pale soffit. White square piers have dark feet. The short stair on the east side interrupts a low hedge. The [south approach](https://map.baidu.com/@12616199,2612116,19z#panoid=09004800121911041628347398V&panotype=street&heading=0&pitch=12&l=19&tn=B_NORMAL_MAP) shows blue parking direction signs, red pipe fittings, slotted drains, black and yellow kerbs and the curve of the glazing.
* [Esri World Imagery, north half](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227754/427178) and the [adjoining tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227755/427178) support a transverse roof between the two main buildings. The [opening report](https://meeting.dxy.cn/specials/qfyszrlf/tag/express) mentions four corridors. These views establish one exterior crossing. They leave the number of corridors inside it and any additional structures uncertain.

## Fit and checks

The Baidu camera trail runs near x = −308, while the mapped lane runs near −302. The [link model](../hospital-link.js) keeps the mapped route and centres the passage on it at z ≈ −713. The 9.3 m span between supports and 18.14 m absolute soffit level are estimates fitted to the [hospital building profiles](hospital.md#what-the-plans-establish). The bay count, glazing reflections, interior rails, curb pattern, stair dimensions, planting and lighting are interpretations. The west face of the second tower borrows the paired ward layout visible [across the avenue](hospital-avenue.md), mirrored around the courtyard.

Four generated parking spaces have been removed at the east foot. The [tests](../tests/hospital-link.test.mjs) check the lane, pavement, cars, geometry, glass and drainage in both profiles. A browser ride in each direction covered 56.7 m without contact. For a street comparison use an eye 1.84 m above terrain at (−301.9, −692), facing north, tilted up 22° with a vertical field of view of 62°. From (−301.9, −733) look south at 16° and use 67°.

Run `node --test tests/hospital*.test.mjs tests/compact-grounds.test.mjs`.

## Turning south of the link

Start at the [bend below the gallery](../index.html#bike/-301.9/-680/-0.59). The [4 November 2019 approach](https://map.baidu.com/@12616189.98,2612110.5,19z#panoid=09004800121911041628374548V&panotype=street&heading=40&pitch=0) shows the directory opposite the lawn. On the [closer panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121911041628374548V&from=PC) the arrows to 1号楼 and 3号楼 point left and the arrow to 2号楼 points right. Smaller print is omitted.

The [corner](https://mapsv0.bdimg.com/?qt=pdata&pos=4_2&z=5&sid=09004800121911041629251388V&from=PC), [side view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121911041629230138V&from=PC) and [lawn beyond the speed table](https://mapsv0.bdimg.com/?qt=pdata&pos=4_3&z=5&sid=09004800121911041629293968V&from=PC) show an open turning area, curved red paving, a yellow guide strip and alternating dark and yellow kerbs. Given the roughly six metre offset between sources, the [path](../hospital-walk.js) fits the two mapped road edges. Its 3.23 m bend radius, 1.96 m width, concrete apron, tree positions and directory dimensions are estimates. Four cars previously across the turn and entrance now occupy vacant spaces in the [north aisle](../hospital-aisle.js). Current parking use remains uncertain.

The [browser test](../tests/hospital-turn.cjs) drives both forks in both directions using the sedan controls, checking tyre contact every 50 ms. The rear wheel on the sharp turn from 609 to 612 runs over the new apron. On foot the same test walks 64.9 m in each direction with a maximum height change of 1.66 cm per step. Both profiles passed. Set `SHOTS` to an existing folder for bend, exit and walk views.
