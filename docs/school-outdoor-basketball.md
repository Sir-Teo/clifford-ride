# Basketball beside the south court walk

From [the court walk](../index.html#campus/sideline), look west toward the four tall teal bays in the [03:55 graduation shot](https://www.bilibili.com/video/BV1w4411K7jb/?t=235). Turn toward the paired baselines. The backs of two different baskets face each other across the narrow red strip.

## Reading the two directions

The [opening aerial](https://www.bilibili.com/video/BV1w4411K7jb/?t=0) places the court at the foot of the window banks, consistent with the [2020 campus gallery identification](academy-exteriors.md#the-court-between-the-hall-and-the-poolside-block). The best side view is [08:39.35 in the same film](https://www.bilibili.com/video/BV1w4411K7jb/?t=519). The practice baskets have a thick green tube, two bends, a triangular lower brace and thin stays running up to the backboard. Across the strip, pairs of much thinner green legs support open rectangular frames. The wall and trees show through the boards. The model repeats the frame seen on the near end of the full courts at the opposite end.

In the [reverse pan at 08:42–08:44](https://www.bilibili.com/video/BV1w4411K7jb/?t=522), follow the red half-disc to the white end line, the worn red surround and the pink tile path. The [north half](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227759/427187) and [adjoining south half](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227760/427187) show the three long courts, the central strip and three shorter practice areas. [Another aerial](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227760/427187) resolves the half-discs. The film gives the colour where the aerial appears faded. The dark line between the pairs is drawn as a surface seam. Its function is unclear.

The [school photograph across the track](https://cliffordschool.org/wp-content/uploads/2023/05/campus-soccer-field-clifford-international-school-guangzhou-panyu-china-scaled.jpg) shows lighter bent supports, red keys and continuous green margins to the east. Compare the white lines and green margins behind the blue tents in [运动会 at 05:02](https://www.bilibili.com/video/BV1CJ41127ms/?t=302). The [CA sequence at 01:53](https://www.bilibili.com/video/BV1ft411Q7r5/?t=113) shows the separate indoor court.

## Looking back from the athletics deck

The [sports-day view at 02:00.55](https://www.bilibili.com/video/BV1CJ41127ms/?t=120) frames the four teal window banks beyond the track and the line of blue tents. At [03:12.70](https://www.bilibili.com/video/BV1CJ41127ms/?t=192) the handrails descend in front of the south court baskets. This angle supports the change in level between the two sets of courts. The route inside the International Building remains an estimate.

Look through the tents on the left at [05:29.55](https://www.bilibili.com/video/BV1CJ41127ms/?t=329). A single mint-green upright carries two opposed backboards. Thin stays form a W over the shared beam. The [earlier pan at 05:16](https://www.bilibili.com/video/BV1CJ41127ms/?t=316) shows their position relative to the nearer key. The model uses the pair just south of the shelter row at x 370.225, z −462.6. The exact bay, ground anchors and bracket sizes are estimates. Other east supports keep their previous shape.

## Practice net and brace

At [08:39.48](https://www.bilibili.com/video/BV1w4411K7jb/?t=519), look inside the bend for a short vertical stay joining the diagonal to the arm. Beneath the ring, pale loops narrow into darker red cord. The next frames show the same basket as the camera turns. The [south practice courts](../index.html#campus/southcourts) repeat these details on three baskets. The knot count, the transition 16 cm below the rim and the placement of the stay are estimates. The distant east baskets in the [祈福新邨 field view](https://q9.itc.cn/images01/20260319/1c71309a00e34157ba7ecd25b03ef050.jpeg) give no clear evidence of cord colours there.

Desktop Chromium and touch WebKit walked from the long courts past the practice baskets and back. Both showed the brace and two net colours. The slimmer east tubes use six sides, saving 168 triangles. The new details add 84. Single sheets on the [court tape](school-court-nets.md) and [floodlight hoods](school-field-lights.md) save another 144. The module grew by 132 bytes with gzip -9.

## Fit and cost

The [basket builder](../school-sports.js) keeps the original backboard planes, 3.05 m rim height and walking clearances. The shared post stands midway between the two original feet. The dimensions of braces, feet, frame sections and markings are estimates. The practice keys and outer arcs are shorter along the length of the court to fit between the fixed hoop and the half-disc beside the tiled route. The restricted arc stays centred on the rim.

The 25 baskets use 4,680 triangles in total, down from 8,400. Each practice basket uses 208, each south full-court basket 200 and each single east basket 180. The shared east pair uses 336 triangles together. The clear panels share the existing mesh texture and material with the nets. The [court tests](../tests/school-sports.test.mjs) check the frame legs, backboard positions and tapered nets. The [sideline checks](../tests/academy-forecourt.test.mjs) cover the walking route.

## Open feet on the long courts

Watch the left edge of [08:39.1–08:39.6](https://www.bilibili.com/video/BV1w4411K7jb/?t=519). The red surface continues between the upright and sloping legs. A thin crossbar runs low across the frame. The dark patch at a leg is interpreted as a fixing plate. Its purpose is uncertain. The model repeats the plate on both rear legs and estimates the crossbar height at 58 cm. The two flat plates and crossbar replace one solid slab per basket, saving 24 triangles across the six frames. The collision line stays in place.

Walk west along the red strip to the last pair of baskets, then south onto the pink tiles. The court and tiled path labels follow those [two surfaces](../campus-guide.js) to the west end, beyond the 18 m radius around the starting views. [The label tests](../tests/campus-map-sports.test.mjs) compare the transition with the map selections.

## Practice basket bends and cord seams

[View the bend from the side](../index.html#survey/385.15/-350.39/270/4/48/2.67). Follow the arm of the nearest practice hoop through the [graduation pan at 08:39.35–08:39.6](https://www.bilibili.com/video/BV1w4411K7jb/?t=519). The diagonal looks about as thick as the upright. The [祈福新邨 photograph](https://q9.itc.cn/images01/20260319/1c71309a00e34157ba7ecd25b03ef050.jpeg) helps distinguish the east deck from these southern practice courts. The [11B sports-day pan](https://www.bilibili.com/video/BV1CJ41127ms/?t=329) shows the separate paired support there. The model retains that exception. The round section, bend angles and net opening counts remain estimates.

Each 45° bend now uses a 22.5° mitre. Previously the tube narrowed by about 29% in the plane of the diagonal. Each sector of the hoop now shares its edge points with the next, and two complete mesh openings fit between seams. Instrumenting the 25 baskets counted 408 sine/cosine pairs during assembly, down from 4,440. The basket geometry remains at 4,680 triangles with the same materials. The change adds 100 gzip bytes against 2719d686. Desktop Chromium and compact WebKit walked 61.7 m from the [south courts](../index.html#campus/southcourts) past the east practice key onto the tiles and back with no height steps or WebGL errors.
