# From the pink path to the kindergarten and dormitories

[Start at Photo 2](https://teozeng.dev/clifford-ride/#campus/dormpath). Turn away from the iron gate and keep going between the dormitory and Lower Elementary. At the end of the pink path turn right. Take the first left to walk under the white beams. Look to the left for the two easels on the grass.

At the pale and red paving turn left, then right, then left into the passage under the classrooms. Go around the slides in the [blue courtyard](https://teozeng.dev/clifford-ride/#campus/kindergarten). Come back out the same way and pass the easels again. Turn left at the pink path to reach the oval. The [boarding room](boarding.md) is on the west side. The [cafeteria](school-tour.md) is across the garden on the east.

## What fixes the layout

The roofs of the [two dormitories](academy-dorms.md) and the oval between them are useful landmarks in the Esri [Wayback release 12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227765/427187), [release 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227765/427187) and [current tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227765/427187). Look north of the short dormitory for the buff rectangle and two small dark shapes. The light path approaches from the west and meets a crosspiece beside a reddish patch. The [adjoining tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227764/427187) places the blue [play court](kindergarten.md) farther north, inside the building.

The trees hide the walk between the oval and the [path in Photo 2](dorm-walk.md). The pink turn, two planted seats on the buff surface and route under the upper floors are reconstructions. The aerial does not resolve whether the dark shapes are trees or equipment. The in-game route gives a continuous walk between the reference views. It is unsuitable for real-world wayfinding.

## At eye level

- [Outdoor painting](https://teozeng.dev/clifford-ride/#survey/341/-1.59/45/-16/42/1.47) follows the [photograph](https://www.eol.cn/guangdong/gdjc/202504/W020250410802084706739.png) in the [April 2025 kindergarten announcement](https://guangdong.eol.cn/gdjc/202504/t20250410_2663151.shtml). Look for the clipped paper, low timber frames, purple chair, colour pots and shrubs. The flower drawings are original. The photo establishes the activity, but the backdrop does not fix a particular lawn.
- [Looking along the walk](https://teozeng.dev/clifford-ride/#survey/351.9/-1.6/270/0/55/1.6) shows the projecting white beams and planting strips. In the [CA film at 01:41–01:45](https://www.bilibili.com/video/BV1ft411Q7r5/?t=101), watch the crossbeams and trimmed greenery behind the footballer. That shot is on the main lawn. It informed the construction of the garden shelter here.
- [Looking into the passage](https://teozeng.dev/clifford-ride/#survey/362.45/-6.5/0/4/63/1.65), compare the small paired windows with the left edge of the [2019 graduation film at 03:30](https://www.bilibili.com/video/BV1w4411K7jb/?t=210). The preceding frames and Photo 1 show the repeated ceiling lamps, round columns and tile grid on the western walk. Photo 3 shows the green doors and pipework in the west dormitory court. These details recur here by analogy.
- The [sports footage at 03:05–03:09](https://www.bilibili.com/video/BV1CJ41127ms/?t=185) shows teal window panels, the covered edge and the track. Those belong to the sports side. Neither that sequence nor the [2022 flight over the villas](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=135) establishes the locations of the dormitory doors.

## In the game

The [rear walk](../school-rear-walk.js) uses the pink path’s existing tile material. The new [court](../school-kindergarten.js) opens through the same footprint in both quality settings. At walking height the game limits distant drawing behind the three-storey walls. Where the view can extend through both ends of the passage, the rendering range includes the dormitories. Walking out or taking an aerial view restores the ordinary estate view.

The [browser test](../tests/campus-walk.cjs) visits the western lightwell and the covered walk, circles the kindergarten courtyard, walks to a bed and crosses the oval to the cafeteria. It checks the same walker, scene and bookmark throughout. The [ground tests](../tests/school-rear-walk.test.mjs) check path coverage, obstacles, the upper bridge and lamp positions.

## Two small details on the same walk

[Face the court from the dormitory end](../index.html#survey/273.87/-65/341/-14/62/1.65). In the [2019 graduation film](https://www.bilibili.com/video/BV1w4411K7jb/?t=208), step from 03:28.56 to 03:28.90. A tall reddish bin with a dark cap appears against the hedge. Keep following it past the stairs. At [03:29.52–03:29.90](https://www.bilibili.com/video/BV1w4411K7jb/?t=209) it stays in the distance as another comes into the foreground next to a round column. The closer one has narrow red upright strips, dark posts, a gap under the projecting top and a small pale plate. The tiny markings are unreadable. The model uses a simple basket symbol.

The film looks south towards a temporary screen. Photo 1 looks north along a similar covered walk. The white rail differs between them. The game borrows the bins for the [western arcade](academy-west.md), six bays apart beside the court hedge. Those locations and the one-metre height are estimates. The facing edges stay more than 1.33 m from the centreline.

[Look down beside the chair](../index.html#survey/342.61/-2.96/39/-29/42/1.2) on the way from Photo 2 to the kindergarten. The [April 2025 photograph](https://www.eol.cn/guangdong/gdjc/202504/W020250410802084706739.png) shows the curved violet seat back and opening above the seat. Under the second board, the child holds a brush near open colours in the grass. The model leaves two brushes in the pots to suggest the activity. Their resting angles, paint levels and position on the lawn are inferred. The [other school sources](wechat-sources.md) do not resolve the activity’s exact location.

The [arcade test](../tests/academy-arcade.test.mjs) checks both profiles for clearances and the [garden test](../tests/school-rear-walk.test.mjs) keeps the pots off the tiled walk. Both changes reuse existing materials. Together they add 438 triangles to the two local fixtures in compact and full quality. The browser check started on the pink path, followed the arcade out and back, then continued past the easels and through the kindergarten court to the boarding room and cafeteria.

## The papers on the easels

[Look across both boards](../index.html#survey/342.25/-2.25/23/-11/49/1.2) or [face the right one in portrait](../index.html#survey/342.25/-2.25/38/-10/62/1.2). Follow the edge of the paper in the [April 2025 activity photo](https://www.eol.cn/guangdong/gdjc/202504/W020250410802084706739.png) from the open metal eye down past the red figure beside the yellow sun. There is a horizontal edge just below its feet, then another sheet continuing behind the children. The board to the left shows dark fixing points beside the timber, with the top of its clip obscured. The [model](../school-rear-walk.js) uses the same clip on both boards. Sheet overlap, fixing spacing, the drawings and the location on the lawn are estimates.

The [division notes](wechat-sources.md#division-and-event-searches) distinguish this invitation from events at other kindergartens. In the [2019 graduation footage](https://www.bilibili.com/video/BV1w4411K7jb/?t=209), step from 03:29.20 to 03:29.52 and 03:29.68. Pink and yellow rectangles appear in the glazing across from the palms and red bin, with a raised railing and steps. That sequence establishes a different backdrop and gives no reliable position for these easels.

The [fixture test](../tests/school-rear-walk.test.mjs) checks both paper edges and the open eyes of the clips. Replacing solid blocks with flat faces lowered the rear walk count from 3,598 to 3,588 triangles. Desktop Chromium and compact WebKit each completed the [216.94 m walk](../tests/dorm-path-walk.cjs) from the dorm path to the kindergarten with a maximum step of 1.92 cm.

## Following the route on the map

On the [street map](../index.html#explore/315/-3/3), follow the pink border from the Lower Elementary arcade. The short dark bars mark the closed [west gate](dorm-walk.md) and [south gate](dorm-gate.md). The dashed lines show where the walker passes under buildings to the west dormitory court and the [blue play court](kindergarten.md). Both passages and the assignment of the play court to kindergarten are reconstructions. In particular, [03:29.52–03:29.77 of the graduation film](https://www.bilibili.com/video/BV1w4411K7jb/?t=209) shows the columns and palms opening onto the west pitches. It does not establish the route behind the building.

The [shared plan](../dorm-plan.js) supplies the garden curves, landings, two tree beds and rear paving to the game and [both maps](../dorm-map.js). The minimap omits fine borders and crowns. The garden paint now occupies 816 × 1080 pixels at the original 24 pixels per metre. Trimming the transparent edges saves 191,232 pixels before mipmaps and 82 terrain triangles. The [garden tests](../tests/dorm-court.test.mjs) check the clearance around all four edges. The [map tests](../tests/dorm-map.test.mjs) compare the path turns with the walking surfaces.

## Under the white beams

[Look up beside the easels](../index.html#survey/337/-1.61/42/28/69/1.52). In the [CA film at 01:45](https://www.bilibili.com/video/BV1ft411Q7r5/?t=105), follow the white beam from the nearest round post towards the Secondary entrance. At 01:45.26 and 01:45.88, leaves spill over the edge in uneven lengths. This is the main lawn. The beam planting on the easel side of the rear walk is an interpretation of that detail. The aerial views do not show the underside of this shelter.

The leaves use two existing silhouettes from the 学院路 planting sheet. The ten shafts retain nine sides and share vertices along their length. Their ends fit inside the feet and beams. Removing the hidden caps saves 180 triangles, of which the trailing leaves use 124. The [geometry checks](../tests/school-rear-walk.test.mjs) cover the post positions, attachment to the beam and clearance under the leaves.

## Open pane at the passage entrance

[Look right on the approach to the kindergarten](../index.html#survey/361.31/-10.57/52/13/52/1.64). In the [2019 graduation film at 03:30](https://www.bilibili.com/video/BV1w4411K7jb/?t=210), watch the white return wall at the left edge. At 03:30.03 the lower left pane projects beneath the horizontal bar, exposing a dark triangle at the side. At 03:30.10 and 03:30.15 the second window comes into view. Both have four panes with the horizontal bar near mid-height.

The [school activity photographs](kindergarten-events.md) help distinguish the campuses. The [2021 sports photographs](kindergarten.md#the-two-roofs-in-the-glass) show the court from inside. Neither establishes this particular approach. The model borrows the opening pattern from the filmed covered walk. Its location, the 15 cm projection and the repetition on the upper floors are estimates.

The pale frame now shows through gaps between four flat panes. Those panes replace three solid boxes at each opening. Including the tilted frame and its glass, the rear walk drops from 3,532 to 3,368 triangles and saves 328 vertices in both profiles. The source module grew by 233 gzip bytes. The new surfaces share the existing metal batch and stay over the sill, outside the passage.
