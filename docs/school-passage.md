# Lower Elementary reading passage · 低年级阅读长廊

[Start on the lawn](https://teozeng.dev/clifford-ride/#walkschool) and follow the two open classroom doors toward the yard. The first opening on the right leads to the [clinic](school-clinic.md). Cross back to the book table. Just past it on the left is the [library](school-library.md). The last open door on the right leads to the [music room](school-music.md). Return to the hall and take two steps down into the play yard.

The three rooms share the walker's position, lighting and camera with the classroom and yard. The gym, garden and upper galleries still use separate interiors behind the closed doors.

## How the references fit together

| Reference | What to look for |
| --- | --- |
| [CA film at 01:48–01:50](https://www.bilibili.com/video/BV1ft411Q7r5/?t=108) | The camera drops to grass level. Behind the ball the white 小学 entrance faces the lawn, with covered paths extending to either side. |
| [CA film at 00:17–00:22](https://www.bilibili.com/video/BV1ft411Q7r5/?t=17) | The background changes from a tiled passage with shallow piers to two teal doors with metal kick plates. The close shot shows chipped dark red paint around the opening. The game borrows these finishes for the folded leaves and jambs. |
| [Bilingual elementary school gallery](https://www.cliffordelementarybilingual.com/facilities/) | The two library photographs show opposite sides of the hopscotch rug. Separate photographs show the music room and the clinic. Their dimensions, the three open doorways and the room order are estimates for the walk. |
| [April 2026 reading report](https://static.nfnews.com/content/202604/12/c12329001.html?enterColumnId=12738) | Seven [blue number cards](https://media.nfnews.com/media-nfh/image/202604/11/7b2867486b8042e4b0031d5d87940a1e.jpeg) carry the total of 1,350,687 minutes. The [book fair background](https://media.nfnews.com/media-nfh/image/202604/11/09f7fc88911f45c688522ab897bab28e.jpeg) shows a folding table, framed certificates, trophies and the red curve of the cabinet. The game places these event details together in the passage. The covers and poster art are original. |

## Rendering and movement

The [passage model](../school-passage.js) packs covers into the existing poster texture. The [walking controller](../school-passage-walk.js) loads rooms on approach or when a doorway comes into view. Looking through the exterior doors limits the outdoor scenery to the visible opening. Leaving the building releases the three rooms.

Compared with revision `b26850b`, the three rooms and furnished passage together dropped from 70,980 to 67,120 triangles in compact quality and from 73,620 to 69,008 in full quality. Both versions still use 35 material batches across the four spaces before visibility checks. The [doorway tests](../tests/school-passage.test.mjs) exercise collision, visibility, re-entry and release. The [campus walk](../tests/campus-walk.cjs) follows the route in both desktop and touch browsers.
