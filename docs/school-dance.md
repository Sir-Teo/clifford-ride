# Dance studio · 舞蹈室

[Face the mirror](https://teozeng.dev/clifford-ride/#school/dance) and open **Bilibili · 8:10** to compare the 2019 Clifford International School graduation film. Drag to look around the room. Choose **Walk** or press **F** to move the camera along the barre.

To see your character in the mirror, open the [Recreation Center](https://teozeng.dev/clifford-ride/#campus/sports). Walk up the steps and use the far door on the right, or press **E** and select **Rooms → Dance studio**. Walk into the open floor and turn back toward the green door. The windows should be on your left. Move sideways to see the reflection pass behind the seams of the mirror.

## Reading the film

| Game view | Film time | Visible clues |
| --- | --- | --- |
| [Mirror and green door](https://teozeng.dev/clifford-ride/#school/dance) | [08:10](https://www.bilibili.com/video/BV1w4411K7jb/?t=490) | Bright panels with three strips of light, a warm timber floor, a dark reflection opposite the mirror and a glazed green door with a lit sign. |
| [Opposite wall](https://teozeng.dev/clifford-ride/#school/dance/2) | [07:41](https://www.bilibili.com/video/BV1w4411K7jb/?t=461) and [07:58](https://www.bilibili.com/video/BV1w4411K7jb/?t=478) | The dark curtains run across the end of the room. The barres stand on metal feet. Short pale ties mark the joins in the fabric. |
| [Window barre](https://teozeng.dev/clifford-ride/#school/dance/3) | [07:54](https://www.bilibili.com/video/BV1w4411K7jb/?t=474) and [08:11](https://www.bilibili.com/video/BV1w4411K7jb/?t=491) | The blinds stop at different heights. Narrow piers separate the window bays. The second shot looks the other way. |
| [Mirror at close range](https://teozeng.dev/clifford-ride/#school/dance/4) | [07:34](https://www.bilibili.com/video/BV1w4411K7jb/?t=454) | The reflected curtain and windows sit behind the line of the barre. |
| [Door corner](https://teozeng.dev/clifford-ride/#school/dance/6) | [08:10](https://www.bilibili.com/video/BV1w4411K7jb/?t=490) | A dark chair, a two-level cart with bottles and a low wooden bench help locate the entrance. |

A [2018 school profile](https://gz.xdf.cn/study/lxzx/201803/8398570.html) lists a dance studio among the facilities, and the [International School’s own profile](https://cliffordschool.org/zh/2026/10/clifford-school-international-school-profile/) includes dance in the arts programme. Neither locates the room. The film gives no measured plan or floor number. The [model](../school-dance.js) estimates an 11.6 × 16.5 m floor, seven mirror panels and a doorway off the Recreation Center lobby. The right side of the room is partly obscured. The cream seating, [upright piano and stool](https://teozeng.dev/clifford-ride/#school/dance/5) are interpretations of that space. The window scenery, colours, small fittings and pages on the stand are original designs.

## How the reflection works

The camera behind the glass sits as far from the mirror as the viewer. It renders through the four edges of the glass so that the reflected floor meets the real floor as the viewer moves. The mirror skips the extra render when out of view. The [tests](../tests/school-dance.test.mjs) compare projected points with their expected positions on the glass, check recovery from a failed draw and verify that leaving the studio releases the reflection texture.
