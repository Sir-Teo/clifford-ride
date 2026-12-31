# Clifford School dormitories

[See the paired bays](https://teozeng.dev/clifford-ride/#dorms) · [Look down on the courtyard](https://teozeng.dev/clifford-ride/#dormcourt)

Two photographs in the [school facilities gallery](https://www.cliffordelementarybilingual.com/facilities/) show different elevations of a student dormitory. The captions identify the use of the buildings but do not identify each wing. The dimensions below are estimates in game metres.

The [entrance photo](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/ia9bb6d8292bca6b8/version/1789630139/image.jpg) shows a glazed point, paired condensers between white-framed room windows, a second point with open landings and screens, and a recessed entrance below. The points are about 206 pixels apart. Four clear floor pitches measure 44–50 pixels each. At about 3.3 metres per storey this implies roughly 14–15 metres between points. The long sides of the southwest dormitory (766) fit that interval. Five room bands above an entrance and a screened crown suggest six occupied levels. The site overlay uses six and leaves the source record unchanged.

The [other dormitory photo](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/i5efda91744ac5d9e/version/1789630139/image.jpg) shows high punched openings with individual hoods, narrow stair glazing and a sheltered walk on square columns. These details inform the short utility walls of the southeast dormitory (765), which retains the five storeys in the source.

## The garden entrances and rear bays

From the [east dormitory](https://teozeng.dev/clifford-ride/#campus/eastdorm), step to the right of the entrance and look up. In the school photo the narrow stair window runs between two shallow projecting walls. On one side a pair of small windows tilts out. On the other, a louvre fills the end of a short strip of glazing. In the [model](../dorm-returns.js) both strips sit above the branches of the canopy. The stepped fascia, short hoods over green panes and lights under the shelter follow the photo. Positions and sizes are estimated. The opposite end repeats the stair window and fanlights by analogy. The four existing columns and open approach to the cafeteria stay in place.

[Look across the canopy at the fanlights](https://teozeng.dev/clifford-ride/#survey/341.4/45.18/90/12/39/4.55). The short-side gallery photo shows pale blades in the dark frame at the right of the window strip. The model estimates their pitch and tilt. The pale rails on the open pair follow the panes outwards. Flat strips replace the box trim on the fixed panes and the recessed sills.

Turn towards the [west entrance](https://teozeng.dev/clifford-ride/#campus/dorms) for the two pairs of narrow sashes either side of the condensers. In Photo 2, the windows in the folded bays have three horizontal divisions, square guards and projecting white hoods. The [facades](../academy-dorms.js) repeat that detail around the south side of both blocks. The arrangement on those rear walls is inferred. The [WeChat-marked boarding photo](boarding.md) establishes interior fittings only.

The [checks](../tests/academy-dorms.test.mjs) cover the opening panes, the path under the canopies and every level of the projecting shades. The [walking tests](../tests/school-south.test.mjs) cross both thresholds in both graphics modes.

### Condenser hoods above the west entrance

From the [garden steps](../index.html#campus/dorms), look above the open doors. In the [school entrance photo](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/ia9bb6d8292bca6b8/version/1789630139/image.jpg), a short projecting hood interrupts the long horizontal trim above each pair of outdoor units. The model estimates a 72 cm projection and repeats the hood on the opposite elevation. The [graduation walk at 03:28–03:30](https://www.bilibili.com/video/BV1w4411K7jb/?t=208) shows the separate columned arcade. The [公众号 boarding references](wechat-sources.md) show the indoor units. Neither establishes the exterior mounting details.

The casings now rest on the shelves. Only the sides, top and fan face need drawing. Across the two facade fixtures this reduces the count from 12,736 to 12,576 triangles, including the 20 new hoods. The module adds 280 gzip bytes and reuses the existing textures.

## Overhead checks

The [Esri World Imagery tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227765/427187) and [Wayback](https://livingatlas.arcgis.com/wayback/) imagery from 2017, 2019, 2021, 2022 and 2025 help separate projecting walls from shadows. The model uses the following approximate positions.

* On 766, the large folds sit near z −4, 10.5, 35.5 and 49.5. The shorter folds come in four pairs with centres around x 268, 278, 288 and 298 on the north and south walls and one inner elevation. The model retains the three open courts and existing roof banks.
* On 765, the stepped wings have points near x 358, 364, 373, 379 and 387, and a smaller one near x 350 on the north side. The pointed roofs over the short ends of the court are particularly visible in 2017 and 2021. An open interval remains between the tips near x 365 and 373.

The door locations facing the shared garden, the repetition of window and air conditioner arrangements on unseen wings, the precise depths of bays and the canopy supports are inferred. The model uses original geometry and procedural textures. The photographs and map tiles are reference material only.

Walk through the [west portico](https://teozeng.dev/clifford-ride/#campus/dorms) to the [boarding room](boarding.md) or the [east portico](https://teozeng.dev/clifford-ride/#campus/eastdorm) to the [cafeteria](school-dining.md). The narrow sidelights and transom frame the two open leaves. Both destinations are inferred. To fit the 9.9 m deep east bay in the model, the cafeteria uses 80% of its original east–west extent. The nearby light well stays open.

## The garden between the dormitories

The [2 April 2025 overhead](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227765/427187) and its [southern continuation](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227766/427187) show a long oval with a pale rim and two dark crowns. The same area was mostly hidden by trees in [April 2022](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227765/427187). These dates come from the local imagery metadata.

[The model](../dorm-court.js) fits a 26.8 × 37.9 m oval between the blocks. The two broadleaf trees stand in low beds with curved stone coping, with room to walk between the facing entrance steps. The curved return to the north, the D-shaped beds, and the darker band down the centre are interpretations of partly obscured features. The surface and colours are estimates. The imagery does not establish a sport, designated use or public access.

## Through the west wing

Start on the [pink path](https://teozeng.dev/clifford-ride/#campus/dormpath) and walk west to the short branch between the first two trees. Turn left under the shallow hood and follow the passage to the court. Turn left again at the far end and follow the drain toward the folded stair. You can return to the same path and continue to the [covered walk](academy-west.md).

The game places a 2.4 m wide [passage](../dorm-passage.js) between the projecting window bays at x 272.7. Its north end borrows the colour of the pink path. The white mosaic walls and green doors follow the ground floor in Photo 3. The side doors are closed. The [school gallery](https://www.cliffordelementarybilingual.com/facilities/) and [boarding photos](wechat-sources.md) leave the connection between the two photos unresolved. Its location, length, six light fittings and door spacing are game design choices.

[Look at the first door on the west wall](../index.html#survey/273.25/-9.52/217/-12/74/1.47). At [00:19–00:21 in the CA film](https://www.bilibili.com/video/BV1ft411Q7r5/?t=19), a silver kick plate runs across each green door between dark red jambs. At 00:20.4 the plate meets the lower corner of the leaf. These frames show a teaching corridor. The dormitory borrows the finish and estimates the plate height at 18 cm.

The west wall and its doors now face the aisle so both sides receive light on their inner surfaces. Omitting the concealed ends and tops of the six ceiling beams reduces the [passage](../tests/dorm-passage.test.mjs) from 454 to 434 triangles including all eight plates. The light positions and clear path stay the same.

The compact model draws the outer wall and three inner perimeters separately. This covers three narrow cuts used to trace the roof outline and keeps the wall panels out of the passage. The full model opens the passage in the two internal panels it crosses. [Tests](../tests/school-south.test.mjs) check the jambs, headroom and both directions of the outline. The [in-game walk](../tests/campus-walk.cjs) crosses each junction twice on the same visit.

## The tiled light well

[Stand in the narrow courtyard](https://teozeng.dev/clifford-ride/#campus/lightwell) and open the camera with **P** or the camera button. A 3:4 portrait view comes closest to the framing of Photo 3. The camera faces east in the game. Close it and follow the drain towards the green double doors. Walk back past the net post to reach the passage on the other side of the stair.

Photo 3 supplied for this reconstruction shows five pairs of window banks above a nearly solid tiled base, four tiers of dark grilles below an open top gallery, a clipped corner on the projecting stair and a pair of green doors under the left landing. The [courtyard model](../school-tiled-court.js) includes the three-by-three aluminium windows, tilted panes, stained tile at the foot of the stair, the dark drains beside the paving, faded blue lines and a single wheeled badminton post. The two ochre shelves at the edge of the view are interpreted as a portable rack. Their purpose is unclear.

The drain on the left spans roughly three paving tiles. Eight narrow slots run along each plate, with heavier joints every third row and a short dark return toward the gallery. The model uses 15 cm paving tiles to estimate the width at 45 cm. Thin metal strips sit over the existing ground texture so the slots remain visible when looking down the court. The broad foreground pier projects beyond the black guardrail. At the stair, the small tiles now keep their scale around the narrow corner. The vertical line and pale rectangle on that corner are interpreted as a clipped conduit and box. Their function and the near end of the drain are uncertain.

In the photograph, the upper panes reflect a warm strip of sky while the lower panes reveal dark stair rails. The model uses slimmer flush frames, three tilted centre panes on the right and one on the left. The grille crossbars alternate in height. The first opening above the double doors has a solid panel across part of its width. Two wide grey stripes and a faded blue-green line lead past the ochre rack. Only one end of the rack is visible, so its orientation and the shelf heights of 51 cm and 147 cm are estimates.

The [portrait checks](../tests/school-tiled-court.test.mjs) compare the clipped corner, door, net post and both shelves with points in a 1170 × 1560 version of the reference. The camera was moved 1.15 m west and 18 cm south to fit these features. The grille at the far end and the drain in the foreground still differ in perspective. Reusing the [paving joints](../academy-paving.js) keeps the small tiles visible with a smaller texture. Flat upper lights and window bars bring the courtyard detail from 8,672 to 6,314 triangles in both graphics modes.

The photo does not identify the building. The six levels, narrow opening and folded glazing fit the west dormitory, so the game places this scene at the east end of its 37 × 10.3 m central opening. The compass direction, gallery widths, extent of the court markings and continuation beyond the photograph are estimates. The central north wall retains the two western pairs of folded bays. The covered walk replaces the two eastern pairs in the earlier interpretation. The stair is visible through the windows and has no playable interior. All surfaces are generated in the game. The source photo is private and is not distributed with it.
