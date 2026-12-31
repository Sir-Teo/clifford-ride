# Walking pace at the north bend of 祈福天湖路

The [inner footway](tianhu.md#inner-footway-at-福华十八街) follows the inside of road 687. At the tight north turn, the middle 5.16 m road segment corresponds to just 2.28 m of pavement in the game. Tying every change of direction to the matching road vertex made a pedestrian drop to 44% of their usual pace there.

Between survey vertices 11 and 16 (stations 199.86 and 322.90 m), the pavement covers 114.31 m against 123.04 m on the road. The [route](../tianhu-footway.js) now divides that time by pavement distance. Pedestrians maintain about 93% of their road pace across all five segments, with the original arrival times at both ends. This is an animation estimate from the game geometry. The path coordinates, estate boundary and apartment clearance turn at 166.4 m are unchanged.

The route stores 28 segment lengths once, saving one square root calculation per Tianhu pedestrian update. The change adds no rendered geometry. Both desktop Chromium and compact mobile WebKit cleared the [720.20 m walk](../tests/tianhu-footway.cjs) and the road 687 portion of the [pedestrian sweep](../tests/luyi-east-people.cjs) with 38,406 samples each.
