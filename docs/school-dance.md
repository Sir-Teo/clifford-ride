# Dance studio · 舞蹈室

[Face the mirror](https://teozeng.dev/clifford-ride/#school/dance/1) and open **Bilibili · 8:10** to compare the 2019 Clifford International School graduation film. Drag to look around the room. Press **P** or close the camera to walk along the barre.

To see your character in the mirror, open the [Recreation Center](https://teozeng.dev/clifford-ride/#campus/sports). Walk up the steps and use the far door on the right, or press **E** and select **Rooms → Dance studio**. Walk into the open floor and turn back toward the green door. The windows should be on your left. Move sideways to see the reflection pass behind the seams of the mirror.

Follow the tiles from [the street entrance](school-sports-foyer.md), past the lime seats and through the open door. The trolley is on the left as you enter. From the studio, turn back to face the foyer. The chair is between the door and the mirror. Look across the hall for the badminton hall sign.

## Reading the film

| Game view | Film time | Visible clues |
| --- | --- | --- |
| [Mirror and green door](https://teozeng.dev/clifford-ride/#school/dance/1) | [08:10](https://www.bilibili.com/video/BV1w4411K7jb/?t=490) | Bright panels with three strips of light, a warm timber floor, a dark reflection opposite the mirror and a glazed green door with a lit sign. |
| [Opposite wall](https://teozeng.dev/clifford-ride/#school/dance/2) | [07:41](https://www.bilibili.com/video/BV1w4411K7jb/?t=461) and [07:58](https://www.bilibili.com/video/BV1w4411K7jb/?t=478) | The dark curtains run across the end of the room. The barres stand on metal feet. Short pale ties mark the joins in the fabric. |
| [Window barre](https://teozeng.dev/clifford-ride/#school/dance/3) | [07:54](https://www.bilibili.com/video/BV1w4411K7jb/?t=474) and [08:11](https://www.bilibili.com/video/BV1w4411K7jb/?t=491) | The blinds stop at different heights. Narrow piers separate the window bays. The second shot looks the other way. |
| [Mirror at close range](https://teozeng.dev/clifford-ride/#school/dance/4) | [07:34](https://www.bilibili.com/video/BV1w4411K7jb/?t=454) | The reflected curtain and windows sit behind the line of the barre. |
| [Door corner](https://teozeng.dev/clifford-ride/#school/dance/6) | [08:10](https://www.bilibili.com/video/BV1w4411K7jb/?t=490) | A dark chair, a two-level cart with bottles and a low wooden bench help locate the entrance. |

In the [08:08–08:10 sequence](https://www.bilibili.com/video/BV1w4411K7jb/?t=488), the green door is closed. Two unequal leaves, a pink rectangle on the glazed panel, a dark shape on the chair and a low black case with a yellow strip help identify this corner. The game opens both leaves and shifts the chair beside the mirror to keep the route passable. The cover on its back and the details of the control plates are estimates.

A [2018 school profile](https://gz.xdf.cn/study/lxzx/201803/8398570.html) lists a dance studio among the facilities, and the [International School’s own profile](https://cliffordschool.org/zh/2026/10/clifford-school-international-school-profile/) includes dance in the arts programme. Neither locates the room. The film gives no measured plan or floor number. The [model](../school-dance.js) estimates an 11.6 × 16.5 m floor, seven mirror panels and a doorway off the Recreation Center lobby. The right side of the room is partly obscured. The cream seating, [upright piano and stool](https://teozeng.dev/clifford-ride/#school/dance/5) are interpretations of that space. The window scenery, colours, small fittings and pages on the stand are original designs.

## Along the curtain

Walk to the barre in front of the dark curtains and look just above it. In the [07:57.5–07:59 sequence](https://www.bilibili.com/video/BV1w4411K7jb/?t=477), several short pale strips cross one vertical join. The highest strip is more widely separated from the others. The game interprets these as ties, folding each side back against a pleat. Their construction and the repetition of five ties across the other joins are estimates. The [programme and event references](wechat-sources.md#division-and-event-searches) do not establish a permanent layout for the studio.

Each curtain now uses three vertical spans between the rail and the flared hem. The ties use two faces each. The studio alone uses 12,322 triangles in seven batches, saving 572 triangles and 1,144 vertices per full draw, including when seen in the mirror. No extra textures are needed.

## How the reflection works

The camera behind the glass sits as far from the mirror as the viewer. It renders through the four edges of the glass so that the reflected floor meets the real floor as the viewer moves. The mirror skips the extra render when out of view or when the camera is still in the foyer behind the glass. The [tests](../tests/school-dance.test.mjs) compare projected points with their expected positions on the glass, check recovery from a failed draw and verify that walking back down the steps releases the reflection texture.
