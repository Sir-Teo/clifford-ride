# E区 · Garden railings

[Look south across 翠湖二十二路](../index.html#survey/179/223/180/-9/68/1.55), then [look east along the rail](../index.html#survey/179/223/96/-1/68/1.65).

In the [lane photograph](https://image1.ljcdn.com/hdic-resblock/c1080456-c06d-4fd4-bf84-a7a41054fb9a.jpg) linked in the [E区 evidence](equ-evidence.md), look left of the white SUV, below the globe lamp. A band of small rings sits right on the white coping. Slender uprights rise to spear tips above a top rail. The photo establishes the pattern but doesn't identify each house. Applying it to the unglazed terraces is an estimate. The game reuses the C区 design, where the bars pass through the rings. The photograph shows the rings between bars.

The [fence builder](../equ-gardens.js) fits whole pairs of uprights between the posts, scaling the bottom band separately to keep the rings round. A solid rail remains for views along the street. The [geometry test](../tests/equ-iron.test.mjs) checks the fit, top rail and collision spans across 234 bays. Glazed panels and compact railings keep their existing construction.

Full detail previously used 4,736 crossed pickets with 8 triangles each and two boxed rails per bay. Two textured strips and one rail per bay save 39,760 source triangles. The ironwork uses the same canvas, material and texture as C区. Transparent strips can add draw calls in some views.

With the lanterns and paths held fixed, five 1060 × 642 Chromium views at (179, 223) facing south and east, (181, 224.5), (191, 132) and (258, 181) submitted 3,420, 27,142, 23,424, 2,752 and 4,788 fewer triangles respectively. The corresponding changes in draw calls were +1, 0, 0, +1 and +1. These counters do not measure frame time.
