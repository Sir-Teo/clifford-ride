# 山泉居 · Three walks on the western slope

From the internal spines, turn west towards the hanging ovals on [二街](../index.html#survey/-1190/13.5/270/4/80/1.73), [八街](../index.html#survey/-1191/264/270/4/80/1.73) and [九街](../index.html#survey/-1191.5/357/270/4/80/1.73). Each sign uses two white uprights, a bowed hanger, green lettering and a narrow green rim. The Chinese street numbers were read independently from the May 2017 Baidu sequence. The smaller English lettering follows the clearer [七街 photograph](https://imgwcs2.soufunimg.com/viewimage/house/2020_01/13/bf1d0a22-5b32-4c00-a5d0-e225d7c0b371/1400x1050.jpg?t=1).

## Reading the views

| Street | Camera evidence | Fit to the game |
| --- | --- | --- |
| 二街 | [Looking southwest](https://map.baidu.com/@12615230.2,2611352.92,19z#panoid=09004800011705031029172939B&panotype=street&heading=235&pitch=0) the white plate reads 二街 above dark and blue bins. Slender posts span the path and palms stand to the left. | The plate and bins stand on the south side of the westbound walk. |
| 八街 | [Approach from the north](https://map.baidu.com/@12615232.0,2611096.33,19z#panoid=09004800011705031034252789B&panotype=street&heading=254&pitch=0) and [look back at the plate](https://map.baidu.com/@12615232.88,2611081.99,19z#panoid=09004800011705031034279529B&panotype=street&heading=274&pitch=0). The grey border fans out over brown pavers. Slender metal posts cross the entrance. Dark red shrubs stand beside the blue and black bins. A [side view](https://map.baidu.com/@12615231.14,2611106.14,19z#panoid=09004800011705031034232959B&panotype=street&heading=275&pitch=0) shows the recessed windows and service cabinet. | Walk at z 264 between records 5455 and 5461. The sign is on the south side of the path. |
| 九街 | [The end of the straight](https://map.baidu.com/@12615232.05,2610988.56,19z#panoid=09004800011705031034468229B&panotype=street&heading=261&pitch=0) has four bins beside 九街, a dense tree canopy and posts. [A second view](https://map.baidu.com/@12615231.19,2610996.65,19z#panoid=09004800011705031034449109B&panotype=street&heading=273&pitch=0) shows the diamond lattice, open canopy frame, lamps and garden wall on the right. | Walk at z 357 between records 5465 and 5469. The white trellis belongs on the north side, against 5465. |

The [二街 camera](https://mapsv0.bdimg.com/?qt=sdata&sid=09004800011705031029172939B&from=PC) reports a heading of 6.48°. The [next panorama](https://mapsv0.bdimg.com/?qt=sdata&sid=09004800011705031029152819B&from=PC) reports 10.69°. Using the 177° bearing between cameras instead would put the [三街 plate](https://map.baidu.com/@12615228.5,2611345.25,19z#panoid=09004800011705031029152819B&panotype=street&heading=160&pitch=0) on the wrong side of the spine. Matching the parked vehicles in the overlapping views confirms which wall faces west.

The [existing roof tracing](shanquan-evidence.md#following-the-rows) fixes the gaps between the apartment pairs. The sequence of views, perpendicular parking, windowed ends, planting and the road bend identify these walks more reliably than the camera coordinates alone. A position discrepancy of several metres remains. These record numbers identify building footprints in the source data. They do not establish apartment addresses.

## What was estimated

The [street model](../shan-west.js) draws both sides of each oval from one small texture and reuses the woven paving from 七街. The grey margins turn outwards at each kerb. The model keeps the existing pair of trees near the 九街 approach and narrows the flare there. Four posts with a larger central gap allow two riding lines at all three walks. Camera angle, shadow and parked cars make exact post counts, heights, tree species, planting, lighting positions and the spacing of the six walls uncertain.

The [six end walls](../shan-west-homes.js) share the tiled plinth, pipe, vented service cabinet and short garden return in both modes. Compact mode also picks out the blank side panels, projecting blade, grilles and condensers between them. The service layout repeats features from the clearer northern end walls. Glazing and the utility arrangement hidden higher up are approximate.

The paving follows the existing elevation grid. The steepest part of the southern path, far uphill from the sign, measures roughly 22% in the game. The available imagery does not establish that grade. The three paths and six links to the apartments were ridden in both directions in each graphics mode, keeping 0.65 m to the right. Road grades, parking, numbered building records and the other gardens are unchanged.

Run `node --test tests/shan*.test.mjs tests/compact-towers.test.mjs tests/compact-grounds.test.mjs` to check the gates, signage, west-side estate limits, driveway clearance and hillside contact.
