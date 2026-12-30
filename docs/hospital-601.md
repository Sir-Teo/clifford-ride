# 祈福医院 · Northern parking loop

The source geometry for road 601 stops at (−381.2, −811.8) in the middle of the north parking aisle. Road 603 bends at (−440.6, −784.0) on the hospital side of the same lot. Three sources support joining them around the west end of the planted strip.

## Through the parking aisle

In the [hospital’s July 2024 visitor plan](https://www.clifford-hospital.org/vancheerfile/Images/2024/7/20240729114128103.jpg), find the long narrow island below 钟韵路 and above the western 停车场 label. Two white lanes meet around its left end. The lower lane returns towards the buildings. The west approach runs south towards 西1门. The drawing is schematic.

The following views are from Baidu's 4 November 2019 sequence. Coordinates are approximate camera positions in game metres, with X east and Z south. I used the [estate alignment](estate-north-gaps.md) to convert Baidu projected coordinates and checked the turn against the road nodes.

| Camera positions (X, Z) | Visible detail |
| --- | --- |
| [−376.5, −813.8](https://map.baidu.com/@12616124.77,2612234.66,19z#panoid=09004800121911041626350118V&panotype=street&heading=255) and [−387.2, −810.9](https://map.baidu.com/@12616113.11,2612231.59,19z#panoid=09004800121911041626365738V&panotype=street&heading=255) | The existing endpoint lies between the cameras. Cars face into the aisle on both sides. A lamp and a painted arrow mark the drive. |
| [−396.7, −808.5](https://map.baidu.com/@12616102.84,2612228.97,19z#panoid=09004800121911041626379958V&panotype=street&heading=255) and [−407.6, −806.3](https://map.baidu.com/@12616090.89,2612226.59,19z#panoid=09004800121911041626394338V&panotype=street&heading=255) | The parking rows continue west. The hospital towers stay south of the aisle. |
| [−419.7, −803.5](https://map.baidu.com/@12616077.84,2612223.54,19z#panoid=09004800121911041626410628V&panotype=street&heading=255) and [−427.3, −801.6](https://map.baidu.com/@12616069.58,2612221.54,19z#panoid=09004800121911041626421248V&panotype=street&heading=255) | A planted island takes the place of parked cars on the hospital side. A low chain and striped posts follow its edge. |
| [−438.3, −798.6](https://map.baidu.com/@12616057.61,2612218.31,19z#panoid=09004800121911041626442898V&panotype=street&heading=225) and [−446.1, −794.6](https://map.baidu.com/@12616049.11,2612214.00,19z#panoid=09004800121911041626464458V&panotype=street&heading=190) | Small coloured boards flank the planting. The drive opens onto a paved turn near parked scooters. |
| [−449.2, −789.7](https://map.baidu.com/@12616045.69,2612208.68,19z#panoid=09004800121911041626497238V&panotype=street&heading=115) and [−439.8, −784.2](https://map.baidu.com/@12616055.93,2612202.69,19z#panoid=09004800121911041626545148V&panotype=street&heading=75) | The reverse angle shows the return along the south side of the planting. The last camera falls within a metre of the bend on 603 under this alignment. |

## Aerial checks and limits

Compare the [west end](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227753/427176), [adjoining aisle](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227753/427177) and [southern return](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227754/427176). [Local metadata for release 13192](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2025_r12/MapServer/4/query?geometry=113.31888%2C22.97245&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json) dates this imagery to 6 April 2022. Parallel parking rows and the broad western turn are visible through gaps in the trees.

In the [later northern view](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227753/427176) and [eastern continuation](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227753/427177), tree crowns obscure most of the upper aisle. [Local metadata for release 12718](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2026_r12/MapServer/4/query?geometry=113.31888%2C22.97245&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json) gives 2 April 2025. The lower parking row and [western apron](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227754/427176) remain visible.

The evidence supports a historical through route. Exact kerbs, turn radius, parking counts and traffic directions are uncertain. The sources leave present access unconfirmed and show no new driveway onto 钟韵路 at this turn.

## In the game

[Face west from 601](../index.html#survey/-380/-812/256/-6/66/1.72) and pass [the second group of bays](../index.html#survey/-414/-803.68/256/-6/66/1.72). Follow the chain around the end of the hedge, then [look across the return](../index.html#survey/-445/-786/36/-6/72/2.1) towards 603. The public road graph is unchanged. The game models this 81.5 m connection as local paving.

The two sides have 23 marked spaces and 16 parked cars. Three cars moved clear of the return lane. The north side uses smaller cars to keep their wheels within the game boundary. The marking, two streetlights and striped posts follow the 2019 views. The [geometry test](../tests/hospital-aisle.test.mjs) checks pavement limits, car clearance, tree spacing and support at 64 tyre positions. The [walk test](../tests/estate-links.cjs) goes both ways along the centre and 1.2 m to either side. Before the change, the southern line caught a tree by (−396, −809). All 54 legs now pass on desktop and mobile WebKit.

## Clearance on the return along 603

The [view north across the parking row](https://map.baidu.com/@12616110.5,2612200.46,19z#panoid=09004800121911041631385468V&panotype=street&heading=340) and [adjacent angle](https://map.baidu.com/@12616101.01,2612200.56,19z#panoid=09004800121911041631373908V&panotype=street&heading=27) are from the same 4 November 2019 survey. Compare the two views above at X −387.2 and −396.7. They show the rows and the planted separation between the aisles. The exact tree positions are estimates.

At (−391.58, −797.16), a parked bumper and a tree on the opposite side prevented a sedan from passing on any tested line. The tree had ended up 1.91 m from the road centre. Three existing trunks now sit 20 cm behind the ends of the southern stalls, 1.21 m farther from the return road. The nearest is 3.13 m from its centre. All parking positions stay in place.

Full Chromium and touch WebKit drove the 32 m section from station 152 to 184 on 603, aiming 85 cm right of centre when heading west. Walking both ways covered 67.12 m with a maximum step of 8.6 mm. The [aisle test](../tests/hospital-aisle.test.mjs) checks a 2.1 m swept width past the parked corners and trunks.

## Eastbound departure from the deep row

The [4 November 2019 approach](https://map.baidu.com/@12616124.77,2612234.66,19z#panoid=09004800121911041626350118V&panotype=street&heading=86) shows perpendicular bays ending just before a low planted bed. [Looking across the bed](https://map.baidu.com/@12616136.14,2612237.08,19z#panoid=09004800121911041626334328V&panotype=street&heading=125), a dark twin lantern stands in the near hedge. [The next camera](https://map.baidu.com/@12616147.22,2612239.48,19z#panoid=09004800121911041626313078V&panotype=street&heading=175) shows the black and yellow kerb treatment on the islands flanking the opening. The game approximates the western bed with a chamfered end. The three 2.86 m stalls, planting, lamp height and exact kerb divisions are estimates. The small sign text is unresolved.

Three cars previously extended into the drive in front of the bed. Following the centre line stopped the player at (−360.83, −817.26). Those same cars now occupy marked spaces on the west side with a dropped kerb and clear lane. [See the approach](../index.html#survey/-375/-813.5/88/-6/70/2.4). The bed, lamp and apron use at most 344 additional triangles before removing the old shrubs and kerb.

[The departure test](../tests/hospital-departure.cjs) enters the parked car at (−385.94, −804.77) on foot. From rest it pulls forward for 20 frames, turns right for 46, then straightens for 14 at 16% throttle and 50 ms per frame. It then follows 601, 600, 603, 613 and 612 onto road 67. The continuous 492.68 m drive passed in full Chromium and touch WebKit. Moving traffic is disabled for repeatability. This checks in-game clearance along the chosen line. It does not establish current parking permissions or signed travel directions.

### Past the angled bays on 600

At (−258.07, −817.35) a centre-line drive struck the first angled car at (−259.7, −814.2) once the collision grid covered the full bumper. Two more cars at X −265.3 and −270.8 face the same way. Their modelled bumper corners reach within about 0.5–0.6 m of the 5.5 m road’s centre line. The [departure test](../tests/hospital-departure.cjs) now steers 0.95 m to the driver's right on this westbound section. It checks the line alongside the row and captures the approach at frame 970. This leaves the parking, road and collision geometry unchanged.

### Deep bays behind 603

The nearest road to the cars at (−394.27, −802.72), (−405.48, −799.96) and (−408.25, −799.26) is 603. Their noses face the other way, onto the paved extension of 601. The driving surface now follows the same footprint as the walkable aisle west of the old road cap at (−381.2, −811.8). All cars retain their places.

On 4 November 2019 the [eastward view](https://map.baidu.com/@12616102.84,2612228.97,19z#panoid=09004800121911041626379958V&panotype=street&heading=85) showed a long service panel beside two shorter covers and two more panels farther east. [The next camera](https://map.baidu.com/@12616090.89,2612226.59,19z#panoid=09004800121911041626394338V&panotype=street&heading=110) places a round cover near the parked noses. [Looking west](https://map.baidu.com/@12616077.84,2612223.54,19z#panoid=09004800121911041626410628V&panotype=street&heading=255) reveals three more round covers, a white divider, an opposing arrow beside the hedge and chain, and a split arrow. The [modelled turn](../index.html#survey/-425.3/-800.5/255/-25/68/3.5) uses estimated dimensions and spacing relative to the lamps and row ends. The painted arrows record the historic view. Present-day through access is uncertain. The markings and covers reuse existing materials for a net 42 triangles.

Run `RIDE_URL=http://127.0.0.1:8794/ node tests/hospital-aisle-drive.cjs` against a local source server. With moving traffic paused, [the test](../tests/hospital-aisle-drive.cjs) enters each car from a clear spot, drives forward, turns right onto the aisle and steers east to 601. All twelve stopped near (−376.8, −812.9) with room to exit on foot in both full Chromium and touch WebKit. The westernmost four need a three-point turn to clear the opposite row. Brake after the first part of the turn, reverse with left lock, then steer right and continue east. The separate 492.68 m drive to road 67 also passed on both profiles.
