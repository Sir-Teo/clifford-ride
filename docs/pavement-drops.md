# Where the raised pavement stops

Walk south along the west side of [福华路 at 二十二街](../index.html#survey/594.7/209.5/120/-4/60/1.2), or stand at the mouth of [湖景十八街](../index.html#survey/-119.6/349.6/63/-4/60/1.2). The raised slabs end a short way before the side street and a low apron carries on to the kerb. Walkers used to cross that apron, and every driveway and parking bay along a pavement, 19.5 cm above the ground. The slabs and kerbstones also ended in open, hollow edges.

[The road builder](../world.js) now records each opening as it draws the slabs. [Walking height](../navigation.js) reads the [same list](../pavement-drops.js), so it follows the drawn paving in both graphics modes. In full detail the change of level is a vertical step. In compact the slabs slope down over the last few metres, as they are drawn. At the last point of a street the slabs stop square, and so does the walking height. One plain quad closes each exposed slab and kerbstone in full detail.

Two related errors came from the same mismatch.

- On the west bank of 祈福湖 a mapped footpath lies under the outer 75 cm of the 环湖西路 pavement between about Z 836 and 849. Feet sank 17 cm to the hidden path. Only vehicle roads cut a pavement, so a footpath below it no longer lowers the walker.
- At the zebra on the avenue near 湖景一街 a strip of yellow warning tiles hung 20 cm above a parking bay. Warning tiles now need unbroken slabs along their full 3 m.

## Checks

In the full game we compared walking height with the highest drawn surface at three points across every pavement, every 80 cm along the road. Of 371,094 samples, those more than 15 cm above the paving fell from 27,657 to 1,148. About 20,000 of the corrected samples are on outer roads with no raised slabs. Samples more than 6 cm below a drawn surface went from 2,766 to 2,828. Many of the new ones touch the 17 cm kerbstone of another road that crosses an opening. In compact the samples more than 15 cm above the paving fell from 14,771 to about 1,500. What remains has not been checked place by place.

Run `node --test tests/pavement-drops.test.mjs`. It draws 福华路 with its side streets in both modes and checks the height at 50, 110 and 190 cm from the lane, the closed ends, the west bank and the zebra.

The position of each opening follows the mapped roads and bays. The abrupt step and the plain concrete ends are how the game already models these corners. We have no street-level source for the individual kerbs.

The drawn slabs end square. Walking height eases over the first 20 cm past each edge so that the feet step down instead of falling within one tick. The length of the step is a movement choice, not a measurement.
