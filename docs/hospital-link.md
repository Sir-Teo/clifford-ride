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
