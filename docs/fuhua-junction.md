# 福华路 × 迎福路

[Start on 福华路](../index.html#fuhuaride) facing south. The left turn goes past the club and under the enclosed office bridge. Going straight takes you towards the open Wonderland bridge. Turn right for the [Clifford Suites shopfronts](suites-shops.md).

## Street references

- The [westward view](https://map.baidu.com/@12617209.14,2612336.65,19z#panoid=09004800122212280907227586P&panotype=street&heading=270&pitch=0&l=19&tn=B_NORMAL_MAP) and [east crossing](https://map.baidu.com/@12617220.34,2612336.78,19z#panoid=09004800122212280907211026P&panotype=street&heading=270&pitch=0&l=19&tn=B_NORMAL_MAP) in December 2022 show zebra paint across a broad, continuous expanse of concrete. Notice the two horizontal signal booms, white lane arrows and the approach to the club. The [reverse view](https://map.baidu.com/@12617182.66,2612336.42,19z#panoid=09004800122212280907262276P&panotype=street&heading=90&pitch=0&l=19&tn=B_NORMAL_MAP) also shows paired covers and shallow service panels.
- The [southward view](https://map.baidu.com/@12617190.16,2612356.12,19z#panoid=09004800122212280915190476P&panotype=street&heading=180&pitch=0&l=19&tn=B_NORMAL_MAP) shows a short black and yellow refuge with reflector posts. The [slip road](https://map.baidu.com/@12617200.82,2612346.07,19z#panoid=09004800122101261342256135A&panotype=street&heading=180&pitch=0&l=19&tn=B_NORMAL_MAP) and [parking approach](https://map.baidu.com/@12617205.91,2612390.22,19z#panoid=09004800122101261342316465A&panotype=street&heading=180&pitch=0&l=19&tn=B_NORMAL_MAP) from January 2021 show the blue parking sign, white barrier and palms.
- The [office approach](https://map.baidu.com/@12617264.25,2612336.46,19z#panoid=09004800122101261333400795A&panotype=street&heading=270&pitch=0&l=19&tn=B_NORMAL_MAP) has a yellow centre line and green dividers towards the bridge. [Overhead imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227752/427191) places the side lanes, traffic islands and zebra crossings relative to the [western approach](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227752/427190).

## The four arrow heads

[Look northeast after dark](../index.html?time=night#survey/590/-897/41/30/71/1.7) to match the contributed Photo 3 of the [office tower](office.md). For the taller 959 × 1280 framing, [stand slightly further west](../index.html?time=night#survey/588/-895/40/28/65/1.56). The camera position is estimated from the green side elevation and the signal mast. The pale outlines around the four black heads are also visible in the [left pair](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800122212280907262276P&from=PC) and [right pair](https://mapsv0.bdimg.com/?qt=pdata&pos=3_2&z=5&sid=09004800122212280907262276P&from=PC) in the 28 December 2022 panorama. The boom is on the raised island between the main road and the parking approach. The four frames stay pale through all phases.

From the [slip road on 26 January 2021](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800122101261342256135A&from=PC), look past the parking arrow for the red X on blue and a supplementary plate. The top line reads 全路段. The lower line is partly hidden and represented by short marks. [The game view](../index.html#survey/606.55/-911.25/25/14/62/1.76) places the sign beside the signal mast at approximately (609, −916.1) m. Disc diameter, frame width, setback and brightness are estimated. The existing island encloses the post, with no change to collisions, traffic timing or the parking sign.

The [signal model](../fuhua-signals.js) adds 98 triangles and one generated sign face. The [junction checks](../tests/fuhua-junction.test.mjs) cover all 60 seconds of the cycle. Full desktop Chromium and compact phone WebKit displayed the red, amber and green arrows and traversed the junction in both directions without obstruction or WebGL errors.

## Fit and behaviour

The two existing one-way routes and road 245 retain their original routing points. The [junction](../fuhua-junction.js) checks each route and the club access road before replacing the inner kerbs. The service lane on the north side ends in a turn across the parking entrance. At the convention centre the two mapped stretches of zebra paint work as a single pedestrian crossing. Walkers approaching disconnected pavements turn back.

The widths, setbacks, road seams, signs, number of poles and planting positions are estimates. Crossing spacing is compressed to meet the existing club forecourt and road geometry. The signals use a simulated minute with 21 seconds green, three seconds amber and six seconds for traffic to clear before the opposite axis goes green. Cars, buses and scooters brake at their respective lines. The player controls the bicycle through the lights.

Run `node --test tests/fuhua*.test.mjs tests/pedestrian-fuhua.test.mjs`. The [street review](street-review.md) includes a ride start and six views for checking the junction and the hotel.

## Walking beneath the bridge

[Face the east pier](../index.html#survey/608.65/-841/174/-9/75/1.67). The palm bed now leaves a strip of paving between the planting and kerb. The pavement widens around the support, then returns to the original edge beside the club parking. The through traffic lines, bridge supports, crossing, palm count and parked car positions are unchanged.

The [bridge notes](wonderland-bridges.md#looking-south-down-福华路) compare the aerial, the lane photo and Baidu views from 2019 and 2021. Those views locate the crossing and bridge but do not resolve the continuous width of either footway. The 90 cm beds, 70 cm local extension and setbacks in [fuhua-walk.js](../fuhua-walk.js) are inferred in game metres. The path on the east side turns back short of the signal island. We have no evidence for an accessible through passage there.

[The moving test](../tests/fuhua-walk.cjs) follows a pedestrian through the bridge opening on both sides in both directions at 50 ms intervals. Desktop Chromium and compact WebKit each completed the four runs in 5,459 updates including a turn back at the island. The test checks the position after smoothing, the 32 cm clearance circle and the distance moved. [The planter test](../tests/fuhua-verge.test.mjs) checks the space for two people talking, including where the support interrupts the path.

## The fence beside the palm bays

[Look along the bays](../index.html#survey/611.4/-948.7/24/-21/75/1.65) or [look back from the service lane](../index.html#survey/614.9/-954.5/219/-22/75/1.42). In the January 2021 Baidu panorama, the [parking side](https://mapsv0.bdimg.com/?qt=pdata&pos=4_4&z=5&sid=09004800122101261342316465A&from=PC) and [opposite end](https://mapsv0.bdimg.com/?qt=pdata&pos=4_11&z=5&sid=09004800122101261342316465A&from=PC) show white hoops rising from a low rail on dark feet. The [closer view](https://mapsv0.bdimg.com/?qt=pdata&pos=5_5&z=5&sid=09004800122101261342316465A&from=PC) helps distinguish the amber tabs and the striped end post. The dimensions, nine hoops per panel and reflector spacing are estimates.

Each of the 17 rails now joins the pavement heights at its two posts. The three collision segments and both openings retain their positions. The hoops repeat one locally drawn tile, 64 × 128 pixels on desktop and 32 × 64 on compact. No image download is needed. With moving traffic cleared at the parking viewpoint, the desktop frame went from 656,271 triangles and 225 calls to 655,313 and 226. Compact went from 257,075 and 129 to 256,117 and 131.

[The walking check](../tests/fuhua-fence-walk.cjs) follows the service lane, crosses the opening and returns beside the cars. In desktop Chromium and mobile WebKit the 55.9 m trip took 223 updates with a maximum height change of 1.8 cm per update. [The driving check](../tests/landmark-items.cjs) verifies each starting position after a successful departure and exit. Both browsers covered all 36 restored spaces across the estate and 16 others. The three angled bays by the fence use the longer reversing turns in [the northern route](../tests/deep-north.cjs).

### Between the cars and the rail

[Face south in the aisle](../index.html#survey/611.7/-954.4/178/-19/75/1.65). The adjoining January 2021 frames [at the parked car](https://mapsv0.bdimg.com/?qt=pdata&pos=4_10&z=5&sid=09004800122101261342316465A&from=PC) and [along the fence](https://mapsv0.bdimg.com/?qt=pdata&pos=4_11&z=5&sid=09004800122101261342316465A&from=PC) show two staggered round covers followed by a recessed rectangular frame with transverse joints. The eight leaves, widths and spacing are estimates fitted to the shorter game aisle. The black and yellow strip farther on appears to cross an opening that the model's planted island closes. Its position needs a second view before placing it here.

The two covers reuse the storm lid texture. The frame and leaves share the junction concrete. Combining neighbouring saw cuts in pairs keeps their original endpoints and removes 132 triangles, leaving a net saving of 90 after adding the covers and panels. [The junction tests](../tests/fuhua-junction.test.mjs) sample the longer cuts against the grade and check clearance to the parking paint. The surface used by wheels and pedestrians is unchanged.
