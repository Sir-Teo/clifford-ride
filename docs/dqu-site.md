# D区 frontages and exposed end walls

The [source ledger](footprint-sources.md) places 300 unnamed four-storey apartment outlines in D区, zone 13. The export contains 299 rectangles and one clipped corner at building 1274. The four-storey height is a district estimate. May 2017 panoramas support three levels for [20 sections by 福临路](dqu-courts.md), [25 by the park](dqu-park.md), [eight across 福宁路](dqu-funing.md) and [22 near the nursery](dqu-nursery.md). The [photo review](dqu-evidence.md) describes evidence for the floor count and shared entrances.

## Matching entrances to the map

[The site planner](../dqu-site.js) keeps all 193 outlines north of 绿怡南路 separate. South of that road it pairs narrow outlines of the same width from west to east, provided both records contain the same full-depth wall with opposite winding. The new footprint keeps the four outside corners. The paired outlines share a roof. Most have one central portal. Six longer sections near the nursery have two visible stairs and two entrance assemblies each. The three existing double-width rectangles and two 9.8–9.9 m end units stay separate. The resulting 249 roof sections and [16 estimated additions](dqu-south.md) give 265 modelled sections with 271 portals. Real estate portals disagree on the building count.

The planner checks a perpendicular sightline from the middle of each east–west wall to the first parallel street within 23 m, stopping at other buildings. The export has no individual garden records or building numbers here. The street names below identify the facing road in the game. They do not establish postal addresses.

| Road | Roof sections |
| --- | ---: |
| 福华十六街 | 20 |
| 福华十七街 | 63 |
| 福华十八街 | 66 |
| 绿怡南路 | 54 |
| 福华二十街 | 38 |
| 福华二十一街 | 8 |
| 祈福天湖路 | 14 |
| No facing street | 2 |

The two southernmost pairs face open ground beyond 福华二十一街. Their street and road index are null. A photograph includes 第十九街 signage, but the connection to 绿怡南路 is tentative.

## Clearance and construction

- A centred entrance divides each frontage into three or five bays. The six double frontages use two sets of three. Each wall is checked against neighbouring footprints and the road surface. A clipped corner at 1274 limits the last front projection and the first end-wall hood.
- The ground floor sits 25 cm above the highest perimeter sample taken at intervals up to 2 m. Each 1.23–1.37 m approach has one to three steps. Thresholds can sit below the main floor on slopes. The model assumes any remaining rise occurs inside.
- The garden setbacks account for lamp posts, parking bays and parked cars. Of 271 entrance assemblies, 257 fit a fence. The scenery filter clears conflicting vegetation from the doors, fences and returns. This check follows the parking adjustments on 十七街 and 十八街 and leaves lamp posts in place.
- [End-wall details](../dqu-side.js) follow [Jiwu’s Sixteenth Street photograph](https://img13.jiwu.com/xqablum/20/201910/039/394882_m.jpg). The rendering repeats the thin horizontal joints, offset service pipe, concrete condenser ledges and runoff stains on the exposed ends where the photographs support them. Exact window locations and air conditioner placements are inferred. The other 400 full-height shared edges and the short clipped corner have no end-wall fittings.

Run `node --test tests/dqu-site.test.mjs tests/dqu-doors.test.mjs` to check source coverage, paired outlines, entrance positions, garden clearances, scene objects and gable geometry.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Photographs remain with their publishers.

## Garden paths in the ride

[The path renderer](../dqu-walks.js) continues 238 entrance pads to the edge of the facing sidewalk or service-road kerb. These include all 54 approaches on 绿怡南路. 17 paths turn at an angle within the width of the frontage to avoid obstructions or preserve planting. The paving follows the terrain 55 mm above the ground and meets the outer face of the raised street edge. The paths are visual estimates and add no navigation links.

At 1292 the original pad already reaches the sidewalk. At 28 more entrances no tested alignment cleared parked cars and marked bays, so the pads end inside the garden area. The four doors on the two southernmost roofs have no mapped road to connect to. The [geometry tests](../tests/dqu-walks.test.mjs) trace the joins to the actual doorway mesh, check each extension against nearby footprints, props and parking rectangles, and verify that the blocked entrances would connect if parking were absent. The standalone study uses its own plinth and omits these paths.
