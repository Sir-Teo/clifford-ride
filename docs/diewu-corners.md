# 蝶舞七街 to 蝶舞十街

This pass stays inside 祈福新邨. The test samples each street at 501 positions against the first estate polygon. It also checks the corners of the ten selected footprints, the parked vehicle envelopes, all moved planting and the new garden railings. Coordinates below are game metres, with east along positive X and south along positive Z. Building and road numbers are zero-based export indices.

## Street evidence

The following May 2017 Baidu panoramas look back from the avenue. The linked lower tiles show the particular street-level details used here. Camera registration and line-of-sight to the existing lane ends give approximate positions only.

| Street | Road | View | What is visible |
| --- | --- | --- | --- |
| 蝶舞七街 | 487 | [Near −155.02, 404.68](https://map.baidu.com/@12616365.49,2610917.54,19z#panoid=09004800011705030949322399B&panotype=street&heading=270&pitch=2) | [Diagonal white bay dividers, trees and shaded path](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800011705030949322399B&from=PC) |
| 蝶舞八街 | 485 | [Near −155.84, 309.69](https://map.baidu.com/@12616364.6,2611020.22,19z#panoid=09004800011705030949172489B&panotype=street&heading=270&pitch=2) | [Yellow crossed box, pale posts, dark gate and garden fence](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800011705030949172489B&from=PC) |
| 蝶舞九街 | 483 | [Near −155.85, 228.88](https://map.baidu.com/@12616364.59,2611107.58,19z#panoid=09004800011705030949022719B&panotype=street&heading=270&pitch=2) | [Two teal benches facing the avenue, hard paving, clipped hedge and iron fence](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800011705030949022719B&from=PC) |
| 蝶舞十街 | 481 | [Near −161.4, 146.8](https://map.baidu.com/@12616358.56,2611196.31,19z#panoid=09004800011705030948477419B&panotype=street&heading=270&pitch=2) | [Angled cars at the shaded edge of the concrete pavement](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800011705030948477419B&from=PC) |

## Model choices

**At 八街** the panorama shows a closed gate and a small moveable obstruction at the box. To retain the existing rideable connection to 祈福大道, the gate leaves fold back against the fence and the box stays clear. The model places the gate at X −162.63 with an opening slightly wider than the 5.5 m lane. The yellow box measures about 2.5 by 2.7 m. At 九街 the pair of 2.12 m benches sit on a short paved strip outside the railings, clear of the mapped lane end. These dimensions, the intercom fittings and the extents of the railings are estimates.

**Along all four streets** the export placed the centres of diagonal bays about 3 m off the road centreline. The inboard ends of large vehicles projected deep into the travel lane. On the straight sections the overlay moves each matched car and apron 2.7 m north and 1.5 m east along the parking direction, limiting the eastward shift to 0.3 m for the two spaces nearest the gate. All 130 spaces and cars remain, with 30 on 七街, 39 on 八街, 32 on 九街 and 29 on 十街. The original kerb cuts remain and 98 generated plants move at most 3 m to clear the new envelopes. The photos support the parking style. Individual locations and occupancy remain estimates.

**At the bend on 十街** the last two bays turn towards the roundabout. Their original centres at (−189.2, 132.2) and (−186.7, 131.0) put both bumpers across the westbound line. The new centres at (−189.6, 129.2) and (−185.9, 127.3) leave the two 3.5 m aprons separate between existing trees. The entire 5.2 by 2.4 m envelope of each car clears the carriageway.

**At the eastern ends** compact mode now uses the same six-storey profiles and entrance planner as full mode on roofs 1042, 1051, 1055, 1056, 1073, 1092, 1099, 1100 and 1102. [Roof 1063](diewu-ends.md) has separate louvres and a low canopy. Several walk-ups face an intervening lane while their rear balconies overlook a named street. The [Fang gallery comparison](diewu-evidence.md) supports the green bay windows, dark rails, butterfly motifs, pediments and shallow tiled copings. The [entrance study](diewu-doors.md) explains the gate surrounds and lanterns. Roof 1042 uses the [康怡居 row](kangyi-upper.md) on the south side of 七街. A short stack of windows and service shelves fills its eastern recess. No photographed building is assigned a house number. The exact door positions, window divisions and butterfly colours remain inferred.

## Checks

Run `node --test tests/diewu-*.test.mjs tests/parking-setback.test.mjs tests/compact-grounds.test.mjs`. Browser comparisons in both quality modes used a west-facing camera at (−154.7, 314.1) for the gate and a southwest view at (−161.85, 226.43) for the benches, followed by street-height views along all four lanes.

On road 481 the test ride followed a line 65 cm to the right of centre from station 289 m to 257 m and back. The peak westbound deviation near station 272 m dropped from 54 cm to under 1 cm. Both quality modes completed both directions with traffic enabled and disabled.
