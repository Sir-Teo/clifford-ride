# Main gate on 祈福大道

From the northern approach, look for the diagonal grid on the green roof. Ride under either inner span to see the stepped trim on the piers and the dark double doors below the tower emblem. Both the compact and full rides use the same [gate](../landmarks.js) and [tower](../gate-tower.js).

## What the photographs show

[The 29 December 2006 photograph of 祈福大道正門](https://commons.wikimedia.org/wiki/File:Maindoorofce.JPG) shows the four spans across the road. On the tower, a diamond-patterned pyramid sits above a broad projecting cornice, with short blocks under its corners. A narrow ledge sits above the diamond emblem. The tower has a dark opening at the bottom. The outer spans carry English lettering and the inner spans carry more widely spaced Chinese characters. The dark trusses meet horizontal bands on the white piers.

[A later news photograph](https://www.newsgd.com/node_99363c4f3b/34ed0f03c2.shtml) shows the Chinese and English lettering on adjacent spans, a diamond emblem and a dark base on the intervening pier. The lanterns, garlands and temporary arrangements in that view are excluded. Neither view establishes the current appearance or the reverse elevation.

## Modelling choices

The 2006 view suggests a roof rise of roughly half the width of the green roof and a tip about three tower widths above grade. These are approximate proportions from a perspective image. The model uses a 4.32 m wide roof rising 2.32 m, with its tip 15.68 m above the ground before the mast. The lattice count, mast, trim depths and bronze framing are interpretations. The existing four sign spans and all five pier collision footprints stay in place. [Baidu street panoramas](gate-approach.md) supplied the later grille, flags, split piers and lane equipment.

The November 2019 view shows a dark window above a sill at the front, another opening on the west side and a small yellow parking board. The May 2017 view shows a taller doorway on the reverse. Both show small raised diamonds on the tower shoulders. The two side windows share a design, and the four emblems use an original drawing of the light curved motif and the small points above it. The older, faded reverse emblem is easier to read than the sunlit face. The colours and details are approximate.

The tower and four piers use 160 boxes, 44 roof beams, one pyramid and six tapered cylinders in the gate plaster and metal batches. The window panels and thin reveals use 32 extra quads split between dark metal and the existing glazing material. The [booth fittings](../gate-controls.js) add a shallow burgundy hood over the western window and four louvred lights. The hood profile and bracket depths are visual estimates from the November 2019 side view. No source photographs ship with the game.

## After sunset

At [the main gate](https://teozeng.dev/clifford-ride/#maingate), switch from daylight to dusk and night. Warm pools of light fall from the projecting ledge on both sides of each sign. Look up under a span to see the recessed lights. The light fades towards the dark plinths. The lettering has a gold gradient and a shaded bronze edge to keep the gold legible in the bicycle headlamp.

The references above establish the daylight forms. The recessed lights, their positions and the intensity and colour of the evening lighting are estimates. Both profiles use [a single extra plaster material](../gate-lighting.js) with the existing weathering and textures. The light pattern follows the geometry without extra scene lights, canvases or changes to the collision walls.

Run `node --test tests/gate-*.test.mjs` to check roof joints, antenna placement, sign orientation, clearance at rider height, the planted median and the lighting material.
