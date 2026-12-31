# 青怡居 · behind the patio on 六街

[Look past the lamp](../index.html#survey/-208.68/-287.68/105.1/-13/51/1.55) · [See the roots and the slide](../index.html#survey/-207.61/-287.87/105/-5/39/1.6) · [See the rail from the lawn](../index.html#survey/-198/-287/166/-8/67/1.75)

## Matching the view

The [garden photograph](https://pic1.ajkimg.com/m/c4734d64769747bca6d68def6274c431/1200x900.jpg) in the [青怡居 gallery](https://mfang.58.com/gz/xinfang/xq100452926/huxingtu/) shows the yellow stair rail to the right of the red supports, a blue slide to the left, a green bed and one black ribbed garden light. A tree with a flared base partly obscures the chute. A white pier and low iron fence run towards the camera on the right. The corner of an irregular stone pad is visible at the lower left. [Another view in the same gallery](https://pic1.ajkimg.com/m/02ff567df36da9e29ec6b45b3c97f17f/1200x900.jpg) shows the pattern of stone paving used in the gardens.

The [Baidu views from the avenue](qingyi-play.md) give the model a position for the play tower. The rear wall of 六街2栋 is the other anchor. Both features match a view east along the lawn between 六街 and 七街. The new detail sits within X −211 to −192 m, Z −291 to −281 m, more than 335 m inside the estate and 21 m inside the 青怡居 boundary.

## What was inferred

I fitted a camera to the 675 × 900 gallery image using the locations of the tower leg, runout, foot of the steps and the garden pier. The sight line consistent with the lawn and rear rail starts near (−208.7, −287.7), facing roughly 105° at an eye height of 1.55 m. With a focal length near 700 pixels, the base of the trunk near (78, 338) in the photograph falls around (−199, −288.6) in the model and the lamp near (404, 463) falls around (−204.7, −286.2). The landscape view in the game uses a shallower downward angle to keep both the lamp and playground in frame.

These placements depend on the existing play tower dimensions, the assumed corner pier and the obscured ground plane. A different fit to the visible supports moved the tree by about three metres. The photo has no reliable capture date or precise address. The length of the stones, four spans of ironwork, lamp size, plant species and colours are estimates. Only the visible stretch of paving is modelled. It adds no connection to the route graph.

## Checks

[The model](../qingyi-garden-bed.js) samples the terrain separately under each group of stones so the grout stays below the surface. Both modes share the same rear fence. In full detail it replaces one strip of generic fence. The [tests](../tests/qingyi-garden-bed.test.mjs) check the roof and road clearances, lamp ribs, locations of all mesh vertices, stone slope, support for the wheels and the fence span. Ride checks cross the stones in both directions and pass either side of the lamp.

## Walking from the lawn view

[The original photograph](https://pic1.ajkimg.com/m/c4734d64769747bca6d68def6274c431/1200x900.jpg) shows small reddish planters partly hidden behind the bottom of the black railing. The three pots here approximate their count, dimensions and position. The selected lens at (−198, −287) sits over the mound. **Walk** now starts four metres northwest at (−200.78, −289.88) on the grass. The [return walk](../tests/lawn-walk.cjs) goes to the stone pad and back over 17.27 m.

The leaf tips now end in a single triangle. The compact renderer also uses fewer shoots and keeps the same stone pad, lamp and rail. Comparing the lamp camera before and after the garden changes, full Chromium submitted 872 fewer triangles at 1,114 draws and compact WebKit submitted 3,472 fewer at 475 draws. These are single frames with the camera held still.

## Ironwork at 六街2栋

[Face the railing](../index.html#survey/-201.9/-285.7/161/-6/62/1.52). The garden photograph shows dark vertical bars and a narrow patterned band near the top. The spacing, collars and diamond shapes remain estimates. Two intersecting strips now form each upright and collar. The existing double-sided metal material shows each diamond from both the lawn and patio with one face. The four spans retain 60 bars, 56 collars and 28 diamonds. The stone base, railing collision and walk are unchanged.

At this camera, submitted triangles dropped from 4,554,695 to 4,551,697 in full Chromium and from 467,562 to 466,564 in compact WebKit. Draw calls held at 923 and 293 respectively. These are single-frame counts including shadow passes.

## Lamp collar and bedding joints

[Look down at the light](../index.html#survey/-206.35/-286.95/115/-28/39/1.45). The [garden photograph](https://pic1.ajkimg.com/m/c4734d64769747bca6d68def6274c431/1200x900.jpg) shows a narrow projecting collar above the dark ribs and a smooth domed cap. The collar's 224 mm diameter and 23 mm height are estimates. The [other gallery view](https://pic1.ajkimg.com/m/02ff567df36da9e29ec6b45b3c97f17f/1200x900.jpg) shows irregular flags with visible joints. The joint texture now continues across the pad. Sharing the bedding corners reduces that layer from 240 vertices to 78 without changing the slope or walking height.

The cap and collar use 182 triangles, down from 396 for the previous sphere. The minified, gzipped module grew by 131 bytes. Both browsers completed the 17.27 m walk to the pad and back and the 75.72 m play tower route with no WebGL errors. The maximum steps were 2.85 cm and 6.01 cm respectively.

At the close view, keeping the neighbouring playground build fixed, Chromium drew 62,320 triangles in 59 calls and mobile WebKit drew 46,182 in 39 calls. Each saved 214 triangles with unchanged draw counts.
