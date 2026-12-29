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
