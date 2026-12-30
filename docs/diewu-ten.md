# 蝶舞十街 · four north-facing gardens

The four matching six-storey sections immediately east of 青怡路 have their stairs on the 十街 side and a long garden elevation facing north. This pass covers their buildings and garden rails. No street, parking or gate on the avenue changes.

## Street evidence

The May 2017 Baidu sequence below looks south across the same line of trees. The blank wall of the next development is behind the camera. The two projecting green window stacks bracket two stacks of open balconies. The relief below each balcony follows the curved slab edge. Trees hide much of the top floor. The four wings visible from one camera overlap, so the near bay, middle pier, porch and next gap were compared from adjacent positions.

| Game roof index | Baidu images, west to east | Visible distinctions |
| --- | --- | --- |
| 1104 | At (−294.17, 85.29), [garden door](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030957560459B&from=PC) and [striped blind](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030957560459B&from=PC) | Small arched shade and a blue-green and ochre striped screen with a dark lower panel. |
| 1103 | At (−277.23, 85.26), [glazing and frame](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030957538669B&from=PC) and [adjacent bay](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030957538669B&from=PC) | Light metal frames with green glazing beside amber panes. The second colour may be due to a curtain behind the glass. |
| 1101 | At (−254.83, 85.32), [balcony](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705030957508409B&from=PC) and [ground enclosure](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030957508409B&from=PC) | Pale linen over the iron rail, a brown enclosure under the balcony pair and a low projecting eave. The linen represents the day photographed. |
| 1102 | From [−235.96, 85.51](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030957477999B&from=PC) and [−221.83, 84.80](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030957453859B&from=PC) | Pale door frames in the easternmost garden. The visible glazing is set back behind the fence. |

The [Fang gallery study](diewu-evidence.md) supports the six levels and repeating window and balcony profiles. Exact projection depths, colours and divisions of the glazed enclosures are estimates, as are the stair positions on the opposite side. The indices in the table identify the building rings in the pinned export. No numbered address is inferred.

## Fit and riding

The largest added projection is 1.43 m. The garden rails stand 1.70 m from the back wall. Three additional roofs receive the compact stair, balcony and gate model alongside 1102, one of the [original corner sites](diewu-corners.md). Close views use the shared window fittings. The full model retains its own railings and curved balcony mouldings.

Run `node --test tests/diewu-*.test.mjs tests/compact-grounds.test.mjs`. The fixtures check all four outlines, stair openings, fence corners and garden geometry against the estate boundary and the game's combined zone 7. Browser checks replayed the five camera positions in both modes. Rides 65 cm right of centre covered both directions of 十街 and the final approach to each stair through its opening, retaining parked vehicles and suppressing moving traffic. These short stair probes start inside the parked row. They do not establish a straight route from the carriageway through the cars.

## Hydrant behind the parking row

[Face the post from the road](../index.html#survey/-241.68/93.2/180/-7/53/1.76) or [walk in from the east bay](../index.html#survey/-238.4/94.7/213/-6/58/1.66). The [south-facing Baidu view on 3 May 2017](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800011705030957508409B&from=PC) shows a red hydrant at the left edge of the frame, just east of a short white car. The [adjacent upper frame](https://mapsv0.bdimg.com/?qt=pdata&pos=3_6&z=5&sid=09004800011705030957508409B&from=PC) shows the tree forks and the projecting windows. Compare the [same car looking southwest](https://mapsv0.bdimg.com/?qt=pdata&pos=4_10&z=5&sid=09004800011705030957477999B&from=PC) and the [iron garden boundary and burgundy leaves](https://mapsv0.bdimg.com/?qt=pdata&pos=3_10&z=5&sid=09004800011705030957477999B&from=PC). The car hides the foot of the kerb from this angle.

The 2017 views establish the post independently of the supplied portrait Photo 2. The portrait supports a round road-facing outlet, a square nut and two heights of planting on this type of verge. Its precise location and date are uncertain. The outlet is capped in the game. There is no permanent leak. The [hydrant at the junction with 青怡路](qingyi-junction.md) is a separate installation over 65 m west.

The model puts this post at X −241.64, Z 100.07, by the eastern window stack of record 1101. The projection of the western camera is approximate. The alignment to a divider in the [existing 3.048 m parking layout](qingyi-south.md), the 69 × 52 cm mounting pad and the planted extent are estimates. The existing grey saloon and neighbouring open space remain in place. Car colours and occupancy vary between dates.

The [fixture](../tests/diewu-hydrant.test.mjs) checks parking, tree and kerb clearances, the outlet and the planting. All 63 蝶舞, compact grounds and south 青怡 tests passed. Compact WebKit at 360 × 780 and full Chromium at 1060 × 642 both completed two approaches from the carriageway, including the turn behind the post at Z 100.85 and the way back. The largest change in foot height per tick was 12.44 cm. WebGL reported no errors. At X −241.33, Z 98.52 facing south, the whole mobile view drew 814,152 triangles in 255 calls and the desktop view drew 6,610,830 in 788 calls. The placement and reusable cap together add about 660 bytes gzipped.

### The garden behind the hydrant

The car on the far side of the planting used to suppress the full-detail fence at 1101. Both profiles now use the same 1.7 m setback for this face. The supplied Photo 2 shows pale tiled piers with dark iron between them, a milky lower screen, a green awning and dark alternating folds. Compare the [2017 west view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800011705030957508409B&from=PC) with the [adjacent bed](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030957508409B&from=PC). The parked cars and shade obscure the lower façade there. The new treatment keeps the mapped window and brown porch positions, uses the existing mosaic and iron textures and estimates the pier spacing, awning width and screen opacity. The supplied view may show a neighbouring bay. The relation between the corner window and awning is reversed in this particular game view.

The [slightly offset view](../index.html#survey/-240.88/93.2/184/0/50/1.8) shows the folds above the rail. The fitted collision line stays behind both planting strips. The original south-facing stair remains clear.

### Under the green canopy at 1101

Look up from [the bay beside the hydrant](../index.html#survey/-240.88/93.2/184/0/50/1.8). In supplied Photo 2 the striped curtain bows outward halfway down. Narrow ribs run beneath the green canopy and a small pale box sits above a ledge on the opposite side. The eight strips now meet along the full length of each fold. The rib spacing, dimensions and function of the casing are uncertain. The neighbouring May 2017 views above establish the planting and hydrant setting. They do not resolve this equipment or establish that it was present in 2017.

The [garden test](../tests/diewu-ten.test.mjs) checks the pleats meet one another and remain behind the railing. In the linked view this adds 68 triangles and no draw calls in either profile. The full Chromium scene took 523 calls and compact WebKit took 429. Both reused the existing surface material and reported no WebGL errors.

The [walk from 绿怡南路](../tests/diewu-ten.cjs) enters the open bay, passes behind the hydrant and returns to the road. Both profiles completed 27.48 m with a maximum vertical step of 12.33 cm.
