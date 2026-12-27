# Main gate on 祈福大道

From the northern approach, look for the diagonal grid on the green roof. Ride under either inner span to see the stepped trim on the piers and the dark double doors below the tower emblem. Both the compact and full rides use the same [gate](../landmarks.js) and [tower](../gate-tower.js).

## What the photographs show

[The 29 December 2006 photograph of 祈福大道正門](https://commons.wikimedia.org/wiki/File:Maindoorofce.JPG) shows the four spans across the road. On the tower, a diamond-patterned pyramid sits above a broad projecting cornice, with short blocks under its corners. A narrow ledge sits above the diamond emblem. The tower has a dark opening at the bottom. The outer spans carry English lettering and the inner spans carry more widely spaced Chinese characters. The dark trusses meet horizontal bands on the white piers.

[A later news photograph](https://www.newsgd.com/node_99363c4f3b/34ed0f03c2.shtml) shows the Chinese and English lettering on adjacent spans, a diamond emblem and a dark base on the intervening pier. The lanterns, garlands and temporary arrangements in that view are excluded. Neither view establishes the current appearance or the reverse elevation.

## Modelling choices

The 2006 view suggests a roof rise of roughly half the width of the green roof and a tip about three tower widths above grade. These are approximate proportions from a perspective image. The model uses a 4.32 m wide roof rising 2.32 m, with its tip 15.68 m above the ground before the mast. The lattice count, mast, trim depths, bronze framing, glass doors and repeated reverse face are interpretations. The existing four sign spans and all five pier collision footprints stay in place. [Baidu street panoramas](gate-approach.md) supplied the later grille, flags, split piers and lane equipment.

The tower and four piers use 155 boxes, 44 roof beams, one pyramid and six tapered cylinders in the existing plaster and metal batches. The four emblem canvases are smaller than before. No source photographs ship with the game.

Run `node --test tests/gate-tower.test.mjs tests/gate-median.test.mjs` to check roof joints, antenna placement, sign orientation, clearance at rider height and the planted median.
