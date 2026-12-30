# 半山区 · Clifford Hilltop, west checkpoint

The west approach on road 20 has a small green-glass office between two unequal spans. Three May 2017 views establish the layout.

* [Approach from the north](https://map.baidu.com/@12615316.43,2611342.72,19z#panoid=09004800011705031107538189B&panotype=street&heading=191&pitch=4&l=19&tn=B_NORMAL_MAP) shows the stone 半山区 / CLIFFORD HILLTOP nameplate, the low yellow-green hedge inside a striped kerb, lane cameras and control boxes. The two small white huts behind the observer are separate from the main office.
* [Under the canopy](https://map.baidu.com/@12615316.43,2611333.56,19z#panoid=09004800011705031106493759B&panotype=street&heading=260&pitch=6&l=19&tn=B_NORMAL_MAP) shows the pale ribbed panels, dark transverse fins, projecting silver bands and the parking notice on the office's east wall.
* [Reverse view](https://map.baidu.com/@12615316.44,2611326.89,19z#panoid=09004800011705031106469489B&panotype=street&heading=340&pitch=5&l=19&tn=B_NORMAL_MAP) shows the external air conditioner, rear door and steps, pavement chevrons and the two sets of four outer shafts.

[December 2022](https://map.baidu.com/@12615314,2611350.66,19z#panoid=09004800122212280852278956P&panotype=street&heading=186&pitch=8&l=19&tn=B_NORMAL_MAP) adds the number 7, a red flag and green replacement panels near the flagpole. These later details are combined with the clearer 2017 view of the structure. Temporary banners, rate amounts and LED text are omitted.

The office centre is estimated at x −1124.61, z 19.65 relative to the camera positions. Its exact setbacks, canopy width, gooseneck cameras, lamp strengths and hedge shapes are estimates. The road widening, parking and side islands are fitted to the current hillside and building line. All booms stay raised. The narrow centre reader island visible between the two real east lanes is omitted so the entire existing 7.6 m carriageway stays available to riders and through traffic. The west bay is occupied by a parked car as in the approach photograph.

Both render profiles use the same model, collision edges and riding surface. Run `node --test tests/west-checkpoint.test.mjs` to check the signed opening, canopy clearance, grade, approach kerb cuts, parked-car clearance and geometry budget.

## The club directory and coloured beds

[Read the sign beside the west hut](../index.html#survey/-1126/4/239/1/48/1.88). The sign directs people south towards [半山会所](crescent-club.md) near the hillside swimming pools. The English on this board reads **SKYLINE CLUB**. The club itself is about half a kilometre from the gate.

* [26 January 2021, approaching the huts](https://map.baidu.com/@12615311.39,2611361.65,19z#panoid=09004800122101261314475085A&panotype=street&heading=210&pitch=-5). The [upper tile](https://mapsv0.bdimg.com/?qt=pdata&pos=3_13&z=5&sid=09004800122101261314475085A&from=PC) shows three left-facing chevrons and the bilingual heading. The [lower tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800122101261314475085A&from=PC) shows two columns of panels, dark red planting and the black and yellow kerb.
* [28 December 2022, looking past the hut](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800122212280852248956P&from=PC). In the [next angle](https://mapsv0.bdimg.com/?qt=pdata&pos=3_4&z=5&sid=09004800122212280852278956P&from=PC), the same heading remains. The [lower panels](https://mapsv0.bdimg.com/?qt=pdata&pos=4_4&z=5&sid=09004800122212280852278956P&from=PC) have changed colours. The game uses the later palette and simple shapes for the unreadable names.
* [Look across the drive](../index.html#survey/-1116/5/118/3/56/1.75). The [opposite mast](https://mapsv0.bdimg.com/?qt=pdata&pos=3_11&z=5&sid=09004800122212280852278956P&from=PC) carries a rectangular camera and a hanging dome. [Below the mast](https://mapsv0.bdimg.com/?qt=pdata&pos=4_11&z=5&sid=09004800122212280852278956P&from=PC), clipped green balls rise above the red bed.

The [western survey conversion](estate-west.md) puts those cameras near (−1125, −6), (−1126, −1) and (−1122, 4) m. The huts and gate constrain the placement. Board height and angle, shrub count, kerb spacing and the paired planting strips are estimates. The strips end before the canopy pillars. A gap behind each hut preserves the side approach. The directory is a landmark in the existing street scene.

## Leaving the west reader

[Face south from the striped approach](../index.html#survey/-1124.45/8.5/196/-4/72/1.76) or [look down at the lane cover](../index.html#survey/-1117/6/189/-21/62/2.27). The [3 May 2017 photograph](https://map.baidu.com/@12615316.43,2611342.72,19z#panoid=09004800011705031107538189B&panotype=street&heading=205&pitch=-6) shows the rear of a silver saloon at the western reader and a blue notice at the outer island. The earlier model faced the car north. Its nose now points south, so the driver can pull ahead of the booth before steering left into the through lane. The car is a stand-in. The small print on the board is unreadable.

The [view underneath the roof](https://map.baidu.com/@12615316.43,2611333.56,19z#panoid=09004800011705031106493759B&panotype=street&heading=2&pitch=-13) and [the reverse view on 28 December 2022](https://map.baidu.com/@12615314,2611350.66,19z#panoid=09004800122212280852278956P&panotype=street&heading=174&pitch=-18) show a circular cover interrupting a white lane dash. The fittings share the apron grade. Dash length, cover centre, dimensions and sign post positions are estimated. The existing yellow chevrons and raised booms remain. The paved approach stays available from road 20 in either direction, including when the player starts in another car.

### Driving checks

Run `RIDE_URL=http://127.0.0.1:8794/ node tests/west-apron-drive.cjs` against a local source server. The [test](../tests/west-apron-drive.cjs) starts at reachable doors, enters the actual vehicles, steers onto road 20 with the normal driving controller, stops and gets out. Moving traffic is paused and each bay restored before testing the next one.

The booth car at (−1128.25, 21.5) stops at (−1117.63, 38.25). Farther east, the [祈福名都 arcade](mingdu-evidence.md#turning-out-of-the-western-bays) has 13 angled bays facing a planted edge and one car at (−630, −137) beside the gate deck. The angled cars use the inner aisle behind the hedge before turning south. The last car reverses around the end of the planter. All 15 reached the street in Chromium and mobile WebKit. A direct turn toward the nearest centreline misses both the western reader island and the longer route through the arcade.
