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

## Beneath the 福宁路 checkpoint

[Face the checkpoint from 耀福街](../index.html#survey/943.2/-497/159/-4/72/1.77). Watch the striped kerb ends below the white posts, then look up at the lights as you pass the zebra crossing.

* On 3 May 2017 the [inside camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_11&z=5&sid=09004800011705030907457209B&from=PC) shows red block paving, grey edges, a black reader face with short green rows and the camera above it. The [ceiling view](https://mapsv0.bdimg.com/?qt=pdata&pos=2_12&z=5&sid=09004800011705030907457209B&from=PC) shows three separate louvred rows in each light fitting. The model previously drew three overlapping lamps that looked like a single narrow bar.
* The 26 January 2021 [left](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800122101261351045435A&from=PC) and [right](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800122101261351045435A&from=PC) ends show rounded black and yellow kerbs and striped posts. Compare the [December 2022 view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800122212280924220136P&from=PC). The temporary plate changed, so this pass keeps the fixed kerb markings.

The [gate model](../yaofu-gate.js) fits the four strips to the existing piers on road 48. The 90 cm width, 78 cm marker heights, light spacing and number of stripes are estimates. The green segments suggest the lit rows without assigning any text. The two low posts extend the existing front pier collision bounds by 19 cm towards the approach. The paving edges stay at least 28 cm outside the mapped carriageway. The centre of the crossing remains open.

The [checks](../tests/yaofu.test.mjs) cover the four strips, separated lamps, crossing and both lanes. Chromium desktop and touch WebKit each completed 162.21 m on foot along both sides of the road, with a maximum step of 3.65 cm. In a separate drive with moving traffic disabled, the starter car entered at 3.6 m along road 48, travelled 33.17 m past the readers, stopped and let the player out. Both profiles reported no WebGL errors.

The gate alone grew from 2,210 to 2,574 triangles before batching. Its source grew by 881 bytes compressed. The linked view kept 634 draw calls on desktop and 311 on mobile. All additions reuse existing materials.

## Southwest verge

In the [26 January 2021 approach](https://map.baidu.com/@12617567.78,2611891.11,19z#panoid=09004800122101261351045435A&panotype=street&heading=68&pitch=0), adjacent views across the left verge show the cream lettering with a red outline, yellow left arrow and 向前80米 line, round service lid and small red hydrant by the pier. The board records a historical direction. It does not establish a current business location. The 74 cm hydrant height, 72 cm cover diameter and their offsets from the pavement are estimates. The fittings sit outside the raised walk and reuse the existing plain material. The lettering reuses the sign canvas.

The [approach walk](../tests/yaofu-portal-walk.cjs) passed on desktop Chromium and touch WebKit over 24.03 m with a maximum step of 2.36 cm and no WebGL errors. The fittings add 172 triangles before batching, and the script grew by 389 bytes gzipped. The view at `#survey/953.8/-505.8/76/-9/68/1.62` retained 318 desktop and 170 mobile draw calls.
