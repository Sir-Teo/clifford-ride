# 耀福街 covered road and estate checkpoint

The local road graph carries 耀福街 across a wooded rise near the northeast school. There is a second covered through road here, separate from the Hongfu underpass. Its southwest end meets 福宁路 in the game. Baidu labels some nearby panoramas 福祥路, so the road number and map position are more useful for reproducing the comparison than a search for a tunnel name.

## Observations

| Baidu street view | Visible evidence |
| --- | --- |
| [26 January 2021, facing northeast](https://map.baidu.com/@12617567.78,2611891.11,19z#panoid=09004800122101261351045435A&panotype=street&heading=68&pitch=0) | A green golf course advertisement, pale strip-faced lintel, no entry on the opposing side, warning triangle, 30 sign and straight arrow. A blue 洗车 board stands in the scrub to the left. The white checkpoint is on the right. |
| [Inside going northeast](https://map.baidu.com/@12617614.78,2611932.14,19z#panoid=09004800122101261351135385A&panotype=street&heading=39&pitch=0) and [reverse](https://map.baidu.com/@12617613.06,2611937.49,19z#panoid=09004800122101261221024245A&panotype=street&heading=219&pitch=0) | Paired lights on the edges of a dark ceiling, mural of tiered blue-green trees above green hills and stone courses, narrow raised footways, yellow kerb markings and low striped separators. |
| [Northeast portal, facing southwest](https://map.baidu.com/@12617650.02,2611984.61,19z#panoid=09004800122101261220541105A&panotype=street&heading=218&pitch=0) | Blue 祈福·名望天下 panel, arrow allowing right turns and straight travel, 30 disc, roadside camera and a low wall flanking the school. |
| [3 May 2017 below checkpoint](https://map.baidu.com/@12617564.96,2611883.43,19z#panoid=09004800011705030907457209B&panotype=street&heading=160&pitch=0) and [28 December 2022 outside](https://map.baidu.com/@12617562.56,2611893.7,19z#panoid=09004800122212280924220136P&panotype=street&heading=161&pitch=0) | Offset white shallow-arched roof bays with pale ceilings, square light banks, black/yellow feet, raised barrier hardware and a low brown and cream booth. Different promotions above the tunnel. |

The [Esri World Imagery overhead](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227757/427196) supports a tree-covered alignment and [light roof close to the western junction](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227758/427196). Panoramas and tiles are external comparison material only. All graphics were drawn in code, omitting personal details, advertising numbers and QR codes.

## Fit and compromises

Road 567 retains the two-way 9 m carriageway. The model follows the game's existing centreline between distances 321 and 410 m from its northeast start. The southwest mouth is near (965, −501) and the northeast near (1028, −563). The northern panorama track lies about 14 m farther northwest. The original terrain follows the ridge with some slopes above 18%. The fitted grade ties the roads together below the cover, with a measured peak slope below 10.5% and crossfall below 1.8% in the covered section. Elevations, 4.86 m clearance, mural spacing and light response are visual estimates. The green and blue artwork reflects January 2021.

The separate checkpoint follows road 48. Its two guard bays span the existing lanes and shoulders. Hardware is placed at the kerbs with the arms raised to keep the zebra crossing and cycle paths open. The model omits the real centre island and the temporary tape joining the cones. Cones are visual guides. Tree trunks stay on the outer slopes because the game checks their collisions in plan.

## Checks

Run `node --test tests/yaofu.test.mjs tests/funing-grade.test.mjs tests/mingjia.test.mjs`. The tests check the valid footprint, coverage, grade, portal normals, mural atlas dimensions, clearances and nearby school. In Chrome in both modes, a W-key ride with steering feedback followed road 567 from station 425 to 298.9 and back from 299 to 423.3, with at most 0.44 m deviation from an offset of 2.2 m. Separate rides on road 48 followed the first 37 m through the checkpoint in both directions. These are local traversals, not end-to-end tests of the surrounding routes.

For visual comparisons, use (951, −495) at 67° bearing, (993, −525) at 45°, (1039, −579) at 215° and (941, −497) at 153° for the gate. Day and night samples were checked in both modes. Night brightness is an estimate from the daytime fixtures.
