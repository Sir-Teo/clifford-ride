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

## 二街 from the road 13 bays

The 3 May 2017 [north approach](https://map.baidu.com/@12615230.19,2611364.05,19z#panoid=09004800011705031029202849B&panotype=street&heading=175&pitch=-17) and [broadside view](https://map.baidu.com/@12615230.2,2611352.92,19z#panoid=09004800011705031029172939B&panotype=street&heading=270&pitch=-10) place a red crossover beside the western opening. On the [left of the entrance](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705031029172939B&from=PC) a grey band curves out around the brick apron. On the [right](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705031029172939B&from=PC) it runs straight along open blocks, with [blue rain tops](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705031029172939B&from=PC) beyond the metal posts. The concrete lamp base is beside the bins.

[Look west from the drive](../index.html#survey/-1189.8/13.5/270/-5/80/2.37). The game keeps the surveyed 3.2 m path and opens it to about 8.1 m at the kerb. The fan under the bins tapers sooner than the scooter strip. Distances, lamp fittings, scooter count and positions are estimates. The car uses an existing model in a fitted bay. Parking occupancy is illustrative. The two scooters and open blocks reuse existing assets.

[The browser check](../tests/shan-second-drive.cjs) walks out between the posts, turns north and enters the car by the opposite opening at (−1195.59, −9.95). It steers out onto 13 and stops with the car centre 1.29 m inside the road. Run `RIDE_URL=http://127.0.0.1:8794/ node tests/shan-second-drive.cjs` against a local source server. Chromium and touch WebKit were also checked separately with the driving physics at all 88 parked cars nearest this road. Each cleared the bay and turned onto the lane with moving traffic paused.

## Underfoot at 八街 and 九街

The hillside changes gradient at the [tiled circle](shan-eighth.md) and [west end of 九街](shan-ninth.md). The visible paving used to deviate from walking height by up to 4.9 cm near x −1283.6 on 八街. Narrower strips now follow the two rows of the 1.5 m terrain grid through the brick centres there and on western 九街. At [eastern 九街](shan-east.md), a joint crosses the walk at x −1174. These are corrections to the model surface. The photographed cross bands and inferred path alignments stay in place.

The [height check](../tests/shan-walk-height.test.mjs) samples 153 points on each top triangle across all eight walks. The largest sampled difference is under 1.6 cm. The paving uses 3,730 triangles, down from 3,856. In desktop Chromium and touch WebKit, a 626.26 m return walk from the western end of 八街 crossed the circle, followed the spine to both 九街 walks and returned with no WebGL errors. Maximum height change in a 50 ms tick was 5.31 cm.

## The garden hose beside 二街

[Look past the entrance posts](../index.html#survey/-1196.35/13.3/312/-15/72/1.58). Baidu’s 3 May 2017 [view along the grid](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705031029172939B&from=PC) shows dark sacks by the post and a pale line looping across the grass blocks towards the parked scooters. From the next camera [the bins frame the same loops](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800011705031029152819B&from=PC). The [adjacent panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_10&z=5&sid=09004800011705031029152819B&from=PC) shows three sacks between the posts and planting. These are temporary details of the 2017 scene. The line is modelled as a garden hose. Its material, route, height at the crossing and the dimensions of the sacks are estimates.

The [clearance test](../tests/shan-west.test.mjs) checks the grass blocks and three short obstacles outside the brick path. The return walk at Z 13.5 from X −1194 to −1231 covered 74 m with a maximum step of 2.03 cm in desktop Chromium and touch WebKit.

The linked view gained 280 triangles in both modes. Full Chromium retained 357 calls and compact WebKit changed from 187 to 188. Both use the existing white material and vertex colours.
