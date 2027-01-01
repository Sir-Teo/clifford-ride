# School clinic · 校医室

Enter from the Lower Elementary reading passage or [start inside the clinic](https://teozeng.dev/clifford-ride/#school/clinic). Turn left past the two chairs to walk between the beds, or continue down the wider aisle beside the yellow couch. The arrow leads around the chairs and back through the same opening.

## What the sources show

The [bilingual elementary facilities guide](https://www.cliffordelementarybilingual.com/facilities/) lists a staffed school clinic. Its [photograph of the empty room](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/i202a6cdb41d51e42/version/1789630139/image.jpg) is the reference for the [first view](https://teozeng.dev/clifford-ride/#school/clinic/1).

* Look through the right footboard for a single upright and a low rail near the floor. The headboard has more bars. Dark clamps project from the shiny posts.
* At the [window bed](https://teozeng.dev/clifford-ride/#school/clinic/5), the upper and lower panes have small angled stays. Orange and green packets sit on the sheet above two brown cartons. The [bedside cabinet](https://teozeng.dev/clifford-ride/#school/clinic/3) has a shallow top drawer above two deeper fronts and a small tan object on top. The game treats the pale rectangle on the lower left as a blank label. Its text is unreadable. The bed rail hides the lower part of the cabinet, so the bottom drawer height and pull are estimates.
* The photo crops the yellow seat on the right. The game interprets the pale, blue and yellow layers as folded fabric. The height of each stack and the number of packets are estimates.

The [CA film at 00:19–00:21](https://www.bilibili.com/video/BV1ft411Q7r5/?t=19) shows a burgundy frame, teal door and outlet above the skirting. [At 00:22–00:24](https://www.bilibili.com/video/BV1ft411Q7r5/?t=22) the camera passes silver curtains and warm-white lights suspended on pairs of thin rods. These shots show a classroom elsewhere on campus. They inform the unseen fittings in the [reverse view](https://teozeng.dev/clifford-ride/#school/clinic/4). The 5.4 m square room, 1.70 m wide opening and connection to this passage are game estimates.

## Walking and rendering

All five camera views remain in place. Two look from above or very close to the beds. The walking path begins on the floor and stays clear of the bedposts. The [room tests](../tests/school-clinic.test.mjs) check both sides of the doorway, the trailing camera, the bed aisles and the return bearings in both profiles.

The fabric meshes share vertices around each fold. The drawer pulls use flat highlights and the bedpost collars omit the faces buried in the rubber feet. The full room has 10,066 triangles and 12,833 vertices, down from 12,706 and 21,444. Compact has 8,178 triangles and 10,569 vertices, down from 10,066 and 16,164. Both retain seven material batches and 622,592 canvas pixels. The game uses original geometry and generated surfaces.

## Clamps and rubber feet

In the gallery photograph above, look just below the right footboard rail. A short stem ends in a dark grip that widens towards the mattress. The headboard repeats that profile. The black sleeves at the bottom reach the tiles. The model repeats the fitting on all eight posts. The 50 mm grip height and 60 mm sleeve height are estimates. The adjacent CA frames at 00:19–00:23 and the [elementary event notes](wechat-sources.md#division-and-event-searches) give campus context only.

The sleeves previously ended 14 mm above the floor. Bringing them down to the tile hides their lower caps. The stems and upper rails also end inside other fittings. Omitting those faces saves 112 triangles and 168 vertices per profile. The source module grew by 253 gzip bytes. The route between the beds and the return to the reading passage are unchanged.

## Beside the door

The gallery photograph does not show the wall beside the door. The eye chart above the end of the couch, the white first-aid cabinet and the switch are inferred. They add 224 triangles and no texture.
