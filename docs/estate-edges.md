# Where the roads cross the estate boundary

[Look north on the approach beside the transport centre](../index.html#survey/758.43/-988.25/2/-5/64/2). Road 725 joins the service road alongside 市广路. A generated vehicle stood on the right of the centreline just before the junction, beside the street lamp. The [terminal model](../transport-site.js) now leaves this short stretch open. The lamp and the turn into the service road are unchanged.

On the estate side of roads 449 and 725, two mapped footpaths (435 and 561) overlap four stretches of raised paving. The walker used to drop 16.5 cm to the lower path for about two metres, even where the paving continued. Both profiles now support the walker on the upper surface. Compact mode draws just the affected strips between chainages 12.8 and 25.5 m, using the existing paving and kerb materials. The vehicle junction with road 191 retains its cut. The heights and overlaps come from the game geometry and remain estimates.

The [grade checks](../tests/entry-grade.test.mjs) cast rays against the paving in both profiles and verify the adjacent carriageways. Run [the four walks](../tests/entry-grade-walk.cjs) with Node, then repeat with `WEBKIT=1` for compact mobile.

The [estate index](estate-survey.md) puts a route in its inside list only when the estate polygon covers the entire line. This check covers the other **23** roads and paths whose lines intersect that polygon. Three lines cross the edge twice, giving **26 crossing points**. The polygon is a modelling boundary. It does not establish where gates or public rights of way exist.

## The northbound lane on 725

The parked vehicle at (761.1, −997.7) stood 2.62 m from the axis of the 7.6 m road. There is no mapped parking bay within five metres. The northbound car stopped at (759.82, −992.76) when following the lane 1.60 m from the centre. A second attempt 0.74 m from the centre also stopped. Only the centreline worked. After omitting this one generated car, both directions completed the full approach on their own side, 1.60 m from the centre.

The [March 2020 view](https://map.baidu.com/@12617364.11,2612426.88,19z#panoid=09004800122003231323063535A&panotype=street) and [two](https://map.baidu.com/@12617365.66,2612436.97,19z#panoid=09004800122101261417515075A&panotype=street) [angles](https://map.baidu.com/@12617358.83,2612449.94,19z#panoid=09004800122101261358459085A&panotype=street) from January 2021 show substantial work along 市广路. Esri Wayback edition 12718 shows the [road divider](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227750/427193) and the [narrow approach beside the hall](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227751/427193). The imagery does not resolve a marked parking place or current parking rules. The change follows the simulated lane clearance.

## Coverage

The figures are metres along each prepared game line, measured from its first point. Multiple values mark separate intersections on one line. W means walking only in the test. Other lines were also driven in every direction allowed by the game road record.

| Approach | Line and distance along it | What to look for |
| --- | --- | --- |
| 福怡路 | 224 at 1635.8, 649 at 86.9 | The two [approaches to the main road](https://map.baidu.com/@12616012.37,2612214.24,19z#panoid=09004800122212280858006486P&panotype=street). Move towards the middle on 224 beside parked vehicles. |
| Hospital | 318 at 241.3, 320 at 58.9, 321 at 22.5, 327 at 10.8, 801 W at 15.8 and 28.9 | The [red crossing](hospital-crossing.md) and island posts. The two ends of the footpath connect across the divided road. |
| 学院路 and 钟韵路 | 280 at 7.9, 286 at 71.4, 536 at 8.2, 726 at 103.9, 803 W at 13.6 and 23.3 | The [traffic island in December 2022](https://map.baidu.com/@12616759.3,2612397.58,19z#panoid=09004800122212280827527356P&panotype=street). On the return, footpath 803 bends around the island. The walker moved up to 0.66 m off the target line. |
| 市广路 frontage | 191 at 31.8, 450 at 35.3, 725 at 9.7, 838 W at 2.1 | [Service lanes](https://map.baidu.com/@12617042.67,2612504.07,19z#panoid=09004800122212280833048426P&panotype=street) and a short [pedestrian link](https://map.baidu.com/@12617112.41,2612520.11,19z#panoid=09004800122212281015273816P&panotype=street). Line 838 is only 4.1 m long. The check ends at its mapped end. |
| Metro east and 耀福街 | 449 at 9.1, 561 W at 286.8, 567 at 9.8 | [Exit C](shiguanglu.md#exit-c-from-the-footway) opens onto 561. Continue east towards the [junction by the works](https://map.baidu.com/@12617827.01,2612242.64,19z#panoid=09004800122101261351560695A&panotype=street). The 2021 hoarding may have moved. |
| 天湖居 | 687 at 365.6 and 367.1, 242 at 18.6 | A 1.55 m sliver of the [bend near D区](https://map.baidu.com/@12617889.65,2611383.83,19z#panoid=09004800121705021647408219B&panotype=street) runs outside. The 2017 camera uses the name 福祥路. Keep the game name 祈福天湖路. On [the opposite side](https://map.baidu.com/@12618045.46,2610863.92,19z#panoid=09004800121705021700157629B&panotype=street), road 242 continues beyond the edge. |
| 福华路 towards the lake | 230 at 81.0, 688 at 319.3 | The [yellow strip on the straight](https://map.baidu.com/@12617188.95,2611036.76,19z#panoid=09004800121705021548017449B&panotype=street) leads to a tighter bend. The nearest archived camera to the 688 crossing is 62 m away. The exact verge and parking on that bend remain unresolved. |

## Repeating the checks

1. Compare the prepared lines with the estate polygon. Select those intersecting it that the polygon does not cover. Project each intersection with the polygon boundary onto the line. Distances above are rounded to 0.1 m. The [Baidu coordinate fit](estate-northeast.md#coverage-and-decisions) is approximate. The road geometry supplies the test positions.
2. For the full-length check I used a temporary copy of [the local ride harness](../tools/estate-rides.cjs) with the 23 IDs above in place of the inside filter. Both desktop profiles completed 46 directions. Each needed one guided retry on the outer part of 561. A parked car at (1526.1, −687.1) lies beside that footpath, about 368 m beyond the boundary. Its location is outside this pass.
3. For the crossing check I started 18 m before the first intersection and finished 18 m after the last, clipping the intervals to the available line. In desktop Chromium and touch WebKit at 390 × 844, the normal walking simulation completed all 46 directions without retries. The 19 vehicle roads gave 27 permitted driving directions. All 27 passed using the game steering and collision model at about 3 m/s, with moving traffic disabled. The player car moved closer to the centre on 224, 230, 242 and 687. On the reverse bend of 688 it used the centreline. The test establishes physical clearance for one car. It cannot establish passing space for opposing traffic.
4. Run `node --test tests/transport-site.test.mjs tests/metro*.test.mjs tests/*drive*.test.mjs tests/*crossing*.test.mjs` for the lane fixture and nearby systems.

Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. No source imagery is included in the game.
