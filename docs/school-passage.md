# Lower Elementary reading passage · 低年级阅读长廊

[Start on the lawn](https://teozeng.dev/clifford-ride/#walkschool) and follow the two open classroom doors toward the yard. The first opening on the right leads to the [clinic](school-clinic.md). Cross back to the book table. Just past it on the left is the [library](school-library.md). The last open door on the right leads to the [music room](school-music.md). Return to the hall and take two steps down into the play yard.

- **Garden**. Before the steps, take the last opening on the left. Walk past the divided windows, then turn right at the teal door. A white column frames the [tiled seats and planted beds](school-garden.md).
- **Upper galleries**. At the bottom of the steps, turn right and look back toward the northwest corner. Follow 楼梯 up the two flights to the [second floor](https://teozeng.dev/clifford-ride/#school/atrium/1). Repeat for the [third](https://teozeng.dev/clifford-ride/#school/atrium/4).
- **Gym**. Continue across the painted squares. The 体育馆 sign under the curved windows marks the opening. The two football posters face each other on the way to the [centre line](lower-gym.md).

The entire walk uses the outdoor camera and a single player position. Turn around on the court to see back through the doors to the [yard](school-atrium.md).

## How the references fit together

| Reference | What to look for |
| --- | --- |
| [CA film at 01:48–01:50](https://www.bilibili.com/video/BV1ft411Q7r5/?t=108) | The camera drops to grass level. Behind the ball the white 小学 entrance faces the lawn, with covered paths extending to either side. |
| [CA film at 00:17–00:22](https://www.bilibili.com/video/BV1ft411Q7r5/?t=17) | The background changes from a tiled passage with shallow piers to two teal doors with metal kick plates. The close shot shows chipped dark red paint around the opening. The game borrows these finishes for the folded leaves and jambs. |
| [Bilingual elementary school gallery](https://www.cliffordelementarybilingual.com/facilities/) | The two library photographs show opposite sides of the hopscotch rug. Separate photographs show the music room and the clinic. Their dimensions, the three open doorways and the room order are estimates for the walk. |
| [April 2026 reading report](https://static.nfnews.com/content/202604/12/c12329001.html?enterColumnId=12738) | Seven [blue number cards](https://media.nfnews.com/media-nfh/image/202604/11/7b2867486b8042e4b0031d5d87940a1e.jpeg) carry the total of 1,350,687 minutes. The [book fair background](https://media.nfnews.com/media-nfh/image/202604/11/09f7fc88911f45c688522ab897bab28e.jpeg) shows a folding table, framed certificates, trophies and the red curve of the cabinet. The game places these event details together in the passage. The covers and poster art are original. |

The [CA film at 01:23](https://www.bilibili.com/video/BV1ft411Q7r5/?t=83) supplied the round fittings, high window divisions and narrow pane at the end of the garden hall. A [September 2026 school opening report](https://www.eol.cn/guangdong/gdjc/202609/t20260901_2769798.shtml) describes a carpet from the gate to a courtyard. The report does not identify this particular yard. The [facilities photographs](https://www.cliffordelementarybilingual.com/facilities/) provide details inside each space. The exact connections, including the garden turn and 6.45 m passage to the gym, are inferred.

## Rendering and movement

The [passage model](../school-passage.js) packs covers into the existing poster texture. The [walking controller](../school-passage-walk.js) loads rooms on approach or when a doorway comes into view. Looking through the exterior doors limits the outdoor scenery to the visible opening. The [courtyard controller](../school-yard-walk.js) checks sight lines through the doors before showing the gym or garden. A separate return path for each gallery level follows the player's floor clearance around the piers and planters. It uses one byte per grid cell, allocated on demand and released with the room.

In revision `49e7171` the atrium, gym, garden and reading passage together used 74,538 triangles. Including the two new links, the same group now uses 65,758 in both quality modes. The combined material batches before visibility checks rose from 35 to 42. Canvas textures across this group grew from 3,395,841 to 3,416,129 pixels in compact mode and from 6,439,169 to 6,631,489 in full quality. The signs and illustrations are drawn locally.

The [doorway tests](../tests/school-passage.test.mjs) and [yard tests](../tests/school-yard-walk.test.mjs) exercise collision, visibility, re-entry and release. The [campus walk](../tests/campus-walk.cjs) follows the route and returns to the lawn in both desktop and touch browsers.
