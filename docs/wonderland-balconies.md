# The towers across 学院路

From the [balcony on 18街](https://teozeng.dev/clifford-ride/#garden), the apartment fronts belong to 祈福缤纷汇. The strongest clue in the supplied photograph is the depth of the shadows. At the same floor level the broad window groups reflect the sky, while the railings in front of the recessed rooms look almost charcoal. In the [first Fang exterior view](https://gz.esf.fang.com/loupan/2811172254/photo/) two separate projecting slabs meet a set-back white pier. A dark band continues across that pier at railing height. The [Panyu district panorama](https://www.panyu.gov.cn/img/1/1224/1224700/9801441.jpg) shows the vertically divided roof screens and the contrast between broad end windows and much narrower secondary openings. The panorama looks across the complex from a different direction.

## What the balcony sees

Projecting the [mapped footprints](../data/world.json) into the 4∶3 garden camera places these groups in order from left to right. Foliage, other buildings and the camera crop hide parts of the sequence.

| Towers | Visible details in the model |
| --- | --- |
| 9座, 10座, 19座, 20座 | Two pairs of stepped plans. The short south returns have single recessed balconies, the west walls have grouped windows and screened vents. |
| 12座, 13座 | A distant glimpse through the gap, using the existing apartment façades. |
| 21座, 22座, 23座 | Long façades with two pairs of balconies and a separate window stack in the middle. Only the exposed part of the west end of 23座 has projecting details beside 22座. |
| 24座 | Two staggered west walls with shallow projecting frames and contrasting sills. |

These identities follow the map and the model camera. No tower numbers are legible in the household photograph. The depth of the slabs, the openings on the less visible returns and the contents of each balcony are estimates. The [overall floor counts](wonderland-evidence.md), building corners, podium and lobby clearances remain unchanged.

## Checking the geometry

[The elevation model](../wonderland-skyline.js) supplies the glass, piers, room light seeds and roof screens. [The balcony model](../wonderland-balconies.js) uses the existing materials for the underside of each slab, tinted lower panels, open railings, drying poles and clothes. The clothing texture has four cells across and one row. Each garment uses the full silhouette in one cell and stops at the underside of its pole. A deterministic seed for each flat keeps its contents fixed as the rider moves.

Run `node --test tests/wonderland-skyline.test.mjs tests/wonderland-balconies.test.mjs`. The tests check the 18 detailed faces, the separation between the windows and plaster, the continuity of guards above the slab edges, clearances at the paired balconies and the alignment of the clothes with the rods. Compare the garden view with [the school field](https://teozeng.dev/clifford-ride/#schoolfield) to inspect the shadowed returns from a second direction.

## The balcony in Photo 7

The supplied portrait looks over the gate at a cluster of high-rises lit from the southwest. The daylight preset at this balcony estimates a solar azimuth of 225° and an elevation of 23°. Sky colour, sun angle and the height of the trees along 学院路 are artistic estimates. The clock and weather remain independent. One existing tree moved 1.8 m along the same verge so its higher crown clears the school entrance roof and the driveway. The camera position and surveyed building footprints stay fixed.

In the full model the broad enclosed windows have horizontal transoms and silver-grey blinds at different heights behind the mullions. The recessed centre retains the open guardrails. In the [compact model](../compact-wonderland.js), the same front widths locate the projecting balcony strips, paired roof screens and inset stair windows. The return walls use simpler window groups and the room lights share the town window sheet. The compact treatment uses 218 quads in place of 242 on the same 18 edges. Both views retain the existing roof height beneath the screens.

For a side-by-side check, use [full](../index.html?quality=full#garden) and [compact](../index.html?quality=compact#garden) at a 9∶16 aspect ratio. The left tower has one central screen above a pair of loggias. The wider tower behind the tree has two. Switch to night to see individual occupied rooms in both profiles.
