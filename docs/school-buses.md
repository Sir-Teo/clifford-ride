# The yellow buses beside 学院路

From the [west bus lanes](https://teozeng.dev/clifford-ride/#campus/coaches), look just above the front wheels. The yellow bonnet projects forward of the tall windscreen. Walk down the aisle to see the dark side windows, narrow belt stripe and rounded roof shoulders. The [flyover view](https://teozeng.dev/clifford-ride/#buses2022) shows the shallow roof housings.

## Reading the photographs

* In the [graduation pan at 02:03–02:04](https://www.bilibili.com/video/BV1w4411K7jb/?t=123), watch the gap beyond the hedge at the top right. The yellow side and low nose emerge on either side of the tree. The footage gives one partial view from 小广场.
* The [3 May 2017 street panorama](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030930447419B&from=PC) puts the windscreen behind the front wheel. The [adjacent panel](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705030930447419B&from=PC) and [next camera](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705030930467459B&from=PC) show the dark glazing, divided windows, broad yellow roof edge and low, rounded equipment cover. The black railing crosses the body in these views.
* Compare the [24 May 2022 aerial at 02:25](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=145). Five short noses sit beyond five dark windscreens. Four roofs follow the classroom frontage, with one bus offset toward 学院路. See the [west yard](academy-west.md#evidence-of-changing-uses) for the changing use of this space.

The two years share a representative model. The 11.2 m by 2.48 m parking footprint, 1.4 m bonnet projection, 3.30 m overall height, exact window count, roof fittings, wheel spacing, door, grille and lamps are estimates. No plate characters, operator markings or model names were legible.

From the [aisle beside the front wheel](../index.html#survey/264.1/-272.6/125/2/63/1.54), look along the top of the yellow window surround. The low equipment housing has a darker lower edge in the [next street view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705030930467459B&from=PC). Compare 02:24.50, 02:25.00 and 02:25.50 in the flight above for its position on the roof. The depth of the recess and shading inside the wheel arches are inferred.

## Divided side windows

[Look across the aisle](../index.html#survey/264.1/-272.6/125/7/63/1.54) at the dark band between the yellow rails. The two 2017 street positions above show narrow upper panes and dark divisions through the trees. The graduation pan at 02:03.12 and 02:03.84 confirms the colour bands. The 2022 frames at 02:24.70, 02:25 and 02:25.20 establish the roof arrangement. Neither film nor the [Upper Elementary event notes](wechat-sources.md#division-and-event-searches) resolve the individual sliding panes. Their alternating spacing, muted blue tint and 5 mm recess at the joints are estimates.

The lower pane now stops below the upper pane. A narrow gap between them exposes the dark frame, as does the gap between the two halves of a slider. Removing the extra layers saves 30 triangles per coach and 1,620 bytes in the shared mesh buffers. The source module grew by 38 gzip bytes. The mirror and wheel clearances are unchanged.

## Paint and glass up close

[The finish](../school-bus-finish.js) adds panel seams at the window posts, rivets, two pressed rails, road film along the sills and rain marks below the roof. Look into the side windows and you see two rows of seats against the windows opposite. No photograph shows the seats or the seams, so they are inferred. The paint is glossy and picks up the sky, so the sides no longer look flat at sunset. At night the ground under each coach stays dark.

It is one material with the shapes drawn from their position on the body. There are no extra triangles, draw calls or textures.

## Rendering cost

[The model](../school-buses.js) shares its body, wheel and soft ground shadow between years. A complete bus uses 900 triangles, down from 2,768. At full detail the five bays require 4,500 triangles across three instanced draws, previously 13,840. The painted faces and shadow falloff use vertex colours. No image files or texture maps are needed. [The geometry checks](../tests/school-bus-body.test.mjs) cover wheel contact, bonnet depth, high mirrors, window joints, shared geometry and triangle cost.

Adding the recessed seam costs 16 triangles per bus. A single shaded strip at each wheel opening saves 64. Together these changes reduce the five detailed bodies by 240 triangles and the shared geometry buffers by 2,592 bytes. Wheel contact and walking clearance stay the same.

On a normal approach, the distant view draws five simple bodies and roofs in one call, using 300 triangles in total. Within 151 m the detailed buses take over. They stay visible until the camera retreats past 174 m to avoid switching repeatedly near the threshold. The [fleet tests](../tests/school-yard-fleet.test.mjs) cover both years, overhead views and walking clearance.

Compared with `f2c703d`, the compressed Pages game module grew by 4,007 bytes, from 2,908,700 to 2,912,707 bytes using Node's default gzip settings. The two directory sheets together grew by 1,806 bytes. They load when the directory opens.

In six compact views starting from the bus walk, total triangles submitted fell from 13,659,251 to 13,505,565 and draw calls rose from 5,185 to 5,194. These totals include the surrounding estate and shadows. The test used Chromium at 1060 × 642, a fixed random seed and the draw suppression method from [render-submissions](../tests/render-submissions.cjs). It measures geometry submitted to the renderer. Frame rate depends on the device.

The poses in metres and degrees clockwise from north were (265, −282, 180°), (262, −255, 144°), (262, −225.1, 90°), (275.4, −221, 0°), (275.4, −242, 0°) and (263.98, −279.1, 162°). Each pose used the usual follow camera after nine 50 ms updates.
