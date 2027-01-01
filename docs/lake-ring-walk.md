# The southwest brick entrance from 环湖西路

[Face the entrance from road 621](../index.html#survey/239.44/824.99/91/-15/70/1.77). Baidu's [close view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021605347539B&from=PC) from 2 May 2017 shows the paving changing direction at a darker strip across the ramp. The [adjoining tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021605347539B&from=PC) follows the strip to the opposite verge. The [camera farther north](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021605372109B&from=PC) shows the warm paving continuing around the planting.

The [model](../lake-ring-walk.js) turns the existing paving texture about 14° towards the first fork beyond the strip. The angle follows the local path direction. The dusty grey-brown colour, 32 cm strip width and brick spacing are estimates. The texture approximates the joints visible in the close view. See [the lake reconstruction](lake-recreation.md#edges-of-the-palm-walk) for the two palm positions and kerb fit.

Adjacent paving panels share their vertices up to each material or colour change. The [geometry check](../tests/lake-ring-walk.test.mjs) covers the border, course direction and ramp heights. All 220 triangles retained the same positions and diagonals in a comparison with the previous mesh. Vertex count fell from 440 to 315, saving 4,000 bytes of attributes before packing. Direct ground queries for the verge faces fell from 84 to 44. The standalone source adds 313 bytes gzipped.

Desktop Chromium and mobile WebKit completed the [90.43 m return walk](../tests/lake-ring-walk.cjs) in 364 steps each. The largest vertical step was 2.02 cm, with no measurable sideways drift.
