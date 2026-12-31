# 天湖居 · Garage exit between 7座 and 8座

Follow the bend of 祈福天湖一街 from [the last southern entrance](horizon-south.md). The [white retaining walls and striped post](../index.html#survey/1390.38/450.31/24/-8/59/2.44) stand on the garden side of the road. A [brick pavement](../index.html#survey/1406.8/441.6/266/-13/66/2.39) curves around the apron and runs down to [the silver saloon and five posts](horizon-eight-path.md).

## Photographic evidence

These Baidu views were captured on **2 May 2017** inside the south checkpoint.

| View | What is visible |
| --- | --- |
| [Facing the ramp](https://map.baidu.com/@12618045.46,2610863.92,19z#panoid=09004800121705021700157629B&panotype=street&heading=23) and [the checkpoint behind the camera](https://map.baidu.com/@12618045.46,2610863.92,19z#panoid=09004800121705021700157629B&panotype=street&heading=185) | An open concrete apron, a black and yellow transverse strip, a black and yellow post on the left and a trench drain. A red no-entry disc and blue panel sit above the opening. The survey leaves the writing on the panel illegible. |
| [From the right](https://map.baidu.com/@12618054.81,2610866.25,19z#panoid=09004800121705021700182979B&panotype=street&heading=333) | A pale chain joins the left post to the kerb. The strip consists of paired pads. Yellow lines run along the feet of the two retaining walls. Low white parapets carry angled rails with horizontal wires farther down the ramp. |
| [Past the bend](https://map.baidu.com/@12618061.78,2610870.94,19z#panoid=09004800121705021700202989B&panotype=street&heading=296) and [along the pavement](https://map.baidu.com/@12618069.27,2610877.12,19z#panoid=09004800121705021700222499B&panotype=street&heading=284) | A raised brick pavement turns around a small cluster of trees. The top of the wall and rails can be followed through the planting. The same pavement continues to the parked silver car by 8座. |

## Dimensions and estimates

The [apron](../horizon-south-drive.js) follows three short segments at stations 369.06–377.54 m of road 241. The 1.16 m radius at the right corner brings the kerb back to the roadway at 380.93 m. The footway joins the brick strip by 8座 at 397.10 m on the complete road, or 397.25 m in the straight section used by that strip. The raised left return stops 0.52 m clear of the road 242 lane. The traffic lanes and the checkpoint stay in place.

The plan fits a 6.61 m lane, 21.60 m to the first lintel and a 3.87 m drop from the grate. These measurements, the height of the rubber pads, number of drain slats, positions of trees and colours are estimates. The photographed opening has a dark interior. The model ends there, with a physical stop and no routing connection. Both garages share the [wall and railing geometry](../horizon-garage.js). This exit has its own [post, plate, kerbs and apron](../horizon-south-ramp.js). The low strip lies completely within the apron.

## Checks

The full outlines of buildings 1152 and 1143, all fittings and the terrain opening are inside both 祈福新邨 and 天湖居. The hull around the work clears the two boundaries by 16.69 and 7.35 m. The terrain cut clears both by 23.91 and 10.23 m. Its nearest edge lies 3.21 m from 7座 and 11.74 m from 8座. The terrain samples and tower bases are unchanged.

[Tests](../tests/horizon-south-drive.test.mjs) check the terrain in both graphics modes, compare wheel height against the ramp mesh within 12 mm, test the terminal barrier and verify continuity to the footway at 8座. With moving traffic disabled, each graphics mode completed four lines on the ramp, three on the walk and twelve between the garden posts in both directions. The two road checks on 240 and 241 also passed in both directions without retries.

Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Photographs remain with Baidu.

## Trench drain and exit post

[Look down at the apron](../index.html#survey/1395/445/346/-28/65/1.58). In the May 2017 [front view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021700157629B&from=PC), dark openings run across the drain between the black and yellow post and the ramp. The [next tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021700157629B&from=PC) continues the line below the no-entry disc. The [oblique view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021700182979B&from=PC) separates the covers from the rubber strip. The model uses twelve covers with six dark slots per cover. Counts, colour, chain sag and dimensions are estimates. The slots are painted onto the surface and the tyre surface stays continuous.

The apron now shares each cross section with the next. The drain samples both ends of four rows, using the straight crossfall already defined under the grating. One black post carries two yellow bands. The no-entry disc uses a triangle fan and the triangular corner at the kerb no longer emits a redundant face. In the full fixture these changes remove 13 collapsed triangles, bring the garage from 2,786 to 2,707 triangles and reduce terrain lookups from 5,173 to 4,146.

The [walking check](../tests/horizon-south-ramp-walk.cjs) covers 50.30 m on the ramp and 31.91 m on the pavement around the bend. Desktop Chromium and compact WebKit stayed below 5.82 cm and 2.26 cm per step respectively on those two routes. The ramp route turns before the closed portal. The footway route starts past the hedge and follows the path to 8座.

Across five garage views per profile compared with 3336e113, draw calls stayed unchanged. All five compact WebKit views saved 9–205 rendered triangles. Four desktop Chromium views saved 135–235 triangles. Looking down at the apron from (1395, 445) increased the desktop count from 2,899,076 to 2,899,705. These measurements include the simultaneous southern entrance, parking board and handrail changes. The eleven JavaScript bundles grew by a combined 722 bytes after minification and gzip at level 9.
